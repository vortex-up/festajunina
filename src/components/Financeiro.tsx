"use client";
import { useState } from "react";
import { useTransacoes, adicionarTransacao, removerTransacao } from "@/lib/hooks";

const CATEGORIAS_ENTRADA = ["Ingresso", "Patrocínio", "Doação", "Venda", "Outros"];
const CATEGORIAS_SAIDA = ["Decoração", "Comida", "Bebida", "Equipamento", "Divulgação", "Outros"];

export default function Financeiro() {
  const transacoes = useTransacoes();
  const [tipo, setTipo] = useState<"entrada" | "saida">("entrada");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("Ingresso");
  const [data, setData] = useState(new Date().toISOString().split("T")[0]);

  const totalEntradas = transacoes.filter((t) => t.tipo === "entrada").reduce((a, t) => a + t.valor, 0);
  const totalSaidas = transacoes.filter((t) => t.tipo === "saida").reduce((a, t) => a + t.valor, 0);
  const saldo = totalEntradas - totalSaidas;

  async function handleAdicionar(e: React.FormEvent) {
    e.preventDefault();
    const v = parseFloat(valor.replace(",", "."));
    if (!descricao.trim() || isNaN(v) || v <= 0) return;
    await adicionarTransacao({ tipo, descricao: descricao.trim(), valor: v, categoria, data });
    setDescricao("");
    setValor("");
  }

  function fmt(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  const categorias = tipo === "entrada" ? CATEGORIAS_ENTRADA : CATEGORIAS_SAIDA;

  return (
    <div>
      <h2 className="text-xl font-bold text-amber-800 mb-4">💰 Controle Financeiro</h2>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-center">
          <p className="text-xs text-green-600 font-medium">Entradas</p>
          <p className="text-lg font-bold text-green-700">{fmt(totalEntradas)}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-center">
          <p className="text-xs text-red-600 font-medium">Saídas</p>
          <p className="text-lg font-bold text-red-700">{fmt(totalSaidas)}</p>
        </div>
        <div className={`${saldo >= 0 ? "bg-blue-50 border-blue-100" : "bg-orange-50 border-orange-100"} border rounded-xl p-3 text-center`}>
          <p className={`text-xs font-medium ${saldo >= 0 ? "text-blue-600" : "text-orange-600"}`}>Saldo</p>
          <p className={`text-lg font-bold ${saldo >= 0 ? "text-blue-700" : "text-orange-700"}`}>{fmt(saldo)}</p>
        </div>
      </div>

      <form onSubmit={handleAdicionar} className="bg-amber-50 rounded-xl p-4 mb-6 space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setTipo("entrada"); setCategoria("Ingresso"); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tipo === "entrada" ? "bg-green-500 text-white" : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            + Entrada
          </button>
          <button
            type="button"
            onClick={() => { setTipo("saida"); setCategoria("Decoração"); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tipo === "saida" ? "bg-red-500 text-white" : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            − Saída
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição"
            className="flex-1 min-w-[160px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
          <input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="Valor (R$)"
            className="w-28 border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="flex-1 border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          >
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="flex-1 border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={!descricao.trim() || !valor}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-semibold py-2 rounded-lg text-sm transition-colors"
        >
          Registrar
        </button>
      </form>

      <div className="space-y-2">
        {transacoes.map((t) => (
          <div
            key={t.id}
            className={`flex items-center justify-between p-3 rounded-xl border ${
              t.tipo === "entrada" ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100"
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${t.tipo === "entrada" ? "text-green-700" : "text-red-700"}`}>
                  {t.tipo === "entrada" ? "+" : "−"}{fmt(t.valor)}
                </span>
                <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded border">{t.categoria}</span>
              </div>
              <p className="text-sm text-gray-700">{t.descricao}</p>
              <p className="text-xs text-gray-400">{new Date(t.data + "T12:00:00").toLocaleDateString("pt-BR")}</p>
            </div>
            <button
              onClick={() => removerTransacao(t.id)}
              className="text-gray-400 hover:text-red-500 text-lg px-2 transition-colors"
            >
              ×
            </button>
          </div>
        ))}
        {transacoes.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-6">Nenhuma transação registrada ainda.</p>
        )}
      </div>
    </div>
  );
}
