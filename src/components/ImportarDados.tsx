"use client";
import { useState, useRef } from "react";
import { db } from "@/lib/firebase";
import { collection, writeBatch, doc } from "firebase/firestore";

// ---- Tipos das linhas parseadas ----
interface LinhaM { nome: string; telefone: string }
interface LinhaI { nome: string; quantidade: string; categoria: string }

// ---- Parse CSV simples (vírgula, ponto-e-vírgula ou tab) ----
function parseCSV(texto: string): string[][] {
  return texto
    .split(/\r?\n/)
    .map((linha) => linha.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, "")))
    .filter((l) => l.some((c) => c.length > 0));
}

// ---- Detecta se linha é cabeçalho ----
function isHeader(linha: string[]): boolean {
  const lower = linha.map((c) => c.toLowerCase());
  return lower.some((c) => ["nome", "name", "item", "telefone", "phone", "quantidade", "qty"].includes(c));
}

// ---- Normaliza categoria ----
function normalizarCategoria(raw: string): string {
  const r = raw.toLowerCase();
  if (r.includes("comida") || r.includes("alimento") || r.includes("food")) return "Comida";
  if (r.includes("bebida") || r.includes("drink")) return "Bebida";
  if (r.includes("decor")) return "Decoração";
  if (r.includes("utensi") || r.includes("utensil")) return "Utensílios";
  if (r.includes("equip")) return "Equipamento";
  return "Outros";
}

// ---- Parseia membros das linhas ----
function parsearMembros(linhas: string[][]): LinhaM[] {
  const [primeira, ...resto] = linhas;
  const dados = isHeader(primeira) ? resto : linhas;
  return dados
    .filter((l) => l[0]?.trim())
    .map((l) => ({ nome: l[0].trim(), telefone: l[1]?.trim() ?? "" }));
}

// ---- Parseia itens das linhas ----
function parsearItens(linhas: string[][]): LinhaI[] {
  const [primeira, ...resto] = linhas;
  const dados = isHeader(primeira) ? resto : linhas;
  return dados
    .filter((l) => l[0]?.trim())
    .map((l) => ({
      nome: l[0].trim(),
      quantidade: l[1]?.trim() ?? "",
      categoria: l[2]?.trim() ? normalizarCategoria(l[2]) : "Outros",
    }));
}

// ---- Lê Excel via xlsx ----
async function lerExcel(file: File): Promise<string[][]> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 }) as string[][];
  return data.filter((l) => l.some((c) => String(c ?? "").trim()));
}

// ---- Lê qualquer arquivo de texto ----
async function lerTexto(file: File): Promise<string[][]> {
  const texto = await file.text();
  return parseCSV(texto);
}

// ---- Importa em lotes de 500 (limite do Firestore batch) ----
async function importarEmLote(
  colecao: string,
  documentos: object[]
): Promise<void> {
  const TAMANHO_LOTE = 400;
  for (let i = 0; i < documentos.length; i += TAMANHO_LOTE) {
    const lote = writeBatch(db);
    const fatia = documentos.slice(i, i + TAMANHO_LOTE);
    for (const dado of fatia) {
      lote.set(doc(collection(db, colecao)), dado);
    }
    await lote.commit();
  }
}

// ======== Componente ========
export default function ImportarDados() {
  const [tipo, setTipo] = useState<"membros" | "itens">("membros");
  const [modo, setModo] = useState<"arquivo" | "texto">("arquivo");
  const [texto, setTexto] = useState("");
  const [preview, setPreview] = useState<LinhaM[] | LinhaI[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "erro">("idle");
  const [msg, setMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function resetar() {
    setPreview(null);
    setStatus("idle");
    setMsg("");
    setTexto("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function processarArquivo(file: File) {
    setStatus("loading");
    setMsg("Lendo arquivo…");
    try {
      let linhas: string[][];
      const nome = file.name.toLowerCase();
      if (nome.endsWith(".xlsx") || nome.endsWith(".xls")) {
        linhas = await lerExcel(file);
      } else {
        // CSV, TXT, ou qualquer texto
        linhas = await lerTexto(file);
      }
      gerarPreview(linhas);
    } catch (e) {
      setStatus("erro");
      setMsg("Erro ao ler o arquivo. Verifique o formato.");
    }
  }

  function processarTexto() {
    if (!texto.trim()) return;
    // Suporta nomes simples (um por linha, sem separador)
    const linhas = parseCSV(texto);
    gerarPreview(linhas);
  }

  function gerarPreview(linhas: string[][]) {
    const parsed = tipo === "membros" ? parsearMembros(linhas) : parsearItens(linhas);
    if (parsed.length === 0) {
      setStatus("erro");
      setMsg("Nenhuma linha válida encontrada. Verifique o formato.");
      return;
    }
    setPreview(parsed as any);
    setStatus("idle");
    setMsg("");
  }

  async function importar() {
    if (!preview || preview.length === 0) return;
    setStatus("loading");
    setMsg(`Importando ${preview.length} registros…`);

    try {
      if (tipo === "membros") {
        const docs = (preview as LinhaM[]).map((m) => ({
          nome: m.nome,
          telefone: m.telefone,
          convidados: [],
          criadoEm: new Date().toISOString(),
          lgpdConsentimento: false,
          lgpdConsentidoEm: null,
          solicitacaoRemocao: false,
          solicitacaoRemocaoEm: null,
          importado: true,
        }));
        await importarEmLote("membros", docs);
      } else {
        const docs = (preview as LinhaI[]).map((i) => ({
          nome: i.nome,
          quantidade: i.quantidade,
          categoria: i.categoria,
          reservadoPor: null,
          reservadoPorNome: null,
          reservadoEm: null,
        }));
        await importarEmLote("itens", docs);
      }

      setStatus("ok");
      setMsg(`✓ ${preview.length} ${tipo === "membros" ? "membros" : "itens"} importados com sucesso!`);
      setPreview(null);
      setTexto("");
      if (inputRef.current) inputRef.current.value = "";
    } catch (e) {
      setStatus("erro");
      setMsg("Erro ao salvar. Verifique sua conexão com o Firebase.");
    }
  }

  const exemploMembro = `João Silva\nMaria Santos\nPedro Lima\n\nou com telefone:\nJoão Silva, 11999990001`;
  const exemploItem = `Bolo de milho, 2 unidades, Comida\nRefrigerante, 10L, Bebida\nBandeirinha, —, Decoração`;

  return (
    <div>
      <h2 className="text-xl font-bold text-amber-800 mb-4">📥 Importar Dados</h2>

      {/* Tipo */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => { setTipo("membros"); resetar(); }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            tipo === "membros" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}>
          👥 Membros
        </button>
        <button onClick={() => { setTipo("itens"); resetar(); }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            tipo === "itens" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}>
          🎁 Itens
        </button>
      </div>

      {/* Formato esperado */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-4 text-xs text-gray-600">
        <p className="font-semibold text-amber-800 mb-1">
          {tipo === "membros" ? "Formato para Membros:" : "Formato para Itens:"}
        </p>
        <pre className="text-gray-500 whitespace-pre-wrap font-mono text-[11px] leading-relaxed">
          {tipo === "membros" ? exemploMembro : exemploItem}
        </pre>
        <p className="mt-1 text-gray-400">
          Aceita CSV, Excel (.xlsx), TXT ou texto colado. Separador: vírgula, ponto-e-vírgula ou tab.
          {tipo === "membros" && " Para nomes simples, um por linha é suficiente."}
          {tipo === "itens" && " Categoria e Quantidade são opcionais."}
        </p>
      </div>

      {/* Modo */}
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-xl p-1">
        <button onClick={() => { setModo("arquivo"); resetar(); }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            modo === "arquivo" ? "bg-white text-amber-700 shadow-sm" : "text-gray-500"
          }`}>
          📁 Upload de arquivo
        </button>
        <button onClick={() => { setModo("texto"); resetar(); }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            modo === "texto" ? "bg-white text-amber-700 shadow-sm" : "text-gray-500"
          }`}>
          📋 Colar texto
        </button>
      </div>

      {/* Upload */}
      {modo === "arquivo" && (
        <div
          className="border-2 border-dashed border-amber-300 rounded-xl p-6 text-center cursor-pointer hover:border-amber-500 hover:bg-amber-50 transition-colors"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) processarArquivo(file);
          }}
        >
          <p className="text-3xl mb-2">📂</p>
          <p className="text-sm font-semibold text-gray-700">Clique ou arraste o arquivo aqui</p>
          <p className="text-xs text-gray-400 mt-1">CSV, TXT ou Excel (.xlsx, .xls)</p>
          <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls,.txt,text/plain,text/csv" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) processarArquivo(f); }} />
        </div>
      )}

      {/* Texto */}
      {modo === "texto" && (
        <div className="space-y-2">
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={tipo === "membros"
              ? "João Silva\nMaria Santos\nPedro Lima"
              : "Bolo de milho, 2 unidades, Comida\nRefrigerante, 10L, Bebida"}
            rows={8}
            className="w-full border border-amber-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
          />
          <button onClick={processarTexto} disabled={!texto.trim()}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold py-2 rounded-xl text-sm transition-colors">
            Pré-visualizar
          </button>
        </div>
      )}

      {/* Status */}
      {status === "loading" && (
        <div className="mt-4 flex items-center gap-2 text-amber-700 text-sm">
          <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          {msg}
        </div>
      )}
      {status === "ok" && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm font-semibold">
          {msg}
        </div>
      )}
      {status === "erro" && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
          {msg}
        </div>
      )}

      {/* Preview */}
      {preview && preview.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-gray-700">
              {preview.length} {tipo === "membros" ? "membros" : "itens"} encontrados:
            </p>
            <button onClick={resetar} className="text-xs text-gray-400 hover:text-gray-600">
              Cancelar
            </button>
          </div>

          <div className="border border-amber-100 rounded-xl overflow-hidden mb-3 max-h-64 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-amber-50 sticky top-0">
                <tr>
                  {tipo === "membros" ? (
                    <>
                      <th className="text-left px-3 py-2 font-semibold text-amber-800">Nome</th>
                      <th className="text-left px-3 py-2 font-semibold text-amber-800">Telefone</th>
                    </>
                  ) : (
                    <>
                      <th className="text-left px-3 py-2 font-semibold text-amber-800">Item</th>
                      <th className="text-left px-3 py-2 font-semibold text-amber-800">Qtd</th>
                      <th className="text-left px-3 py-2 font-semibold text-amber-800">Categoria</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {tipo === "membros"
                  ? (preview as LinhaM[]).map((m, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-1.5 text-gray-800">{m.nome}</td>
                      <td className="px-3 py-1.5 text-gray-500">{m.telefone || "—"}</td>
                    </tr>
                  ))
                  : (preview as LinhaI[]).map((item, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-1.5 text-gray-800">{item.nome}</td>
                      <td className="px-3 py-1.5 text-gray-500">{item.quantidade || "—"}</td>
                      <td className="px-3 py-1.5">
                        <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{item.categoria}</span>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

          {tipo === "membros" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 mb-3 text-xs text-yellow-700">
              ⚠️ Membros importados ficam marcados como <strong>sem consentimento LGPD</strong>. Eles precisarão confirmar seus dados pelo app.
            </div>
          )}

          <button onClick={importar}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 rounded-xl text-sm transition-colors">
            ✓ Importar {preview.length} {tipo === "membros" ? "membros" : "itens"}
          </button>
        </div>
      )}
    </div>
  );
}
