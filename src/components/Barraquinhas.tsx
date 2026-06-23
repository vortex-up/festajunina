"use client";
import { useState } from "react";
import { useBarraquinhas, useMembros, adicionarBarraquinha, removerBarraquinha } from "@/lib/hooks";

const TIPOS = ["Comida", "Bebida", "Jogos", "Artesanato", "Decoração", "Outros"];

const EMOJIS: Record<string, string> = {
  Comida: "🍢",
  Bebida: "🍹",
  Jogos: "🎯",
  Artesanato: "🪆",
  "Decoração": "🎪",
  Outros: "🎠",
};

export default function Barraquinhas() {
  const barraquinhas = useBarraquinhas();
  const membros = useMembros();
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState("Comida");
  const [responsavelId, setResponsavelId] = useState("");
  const [descricao, setDescricao] = useState("");

  async function handleAdicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !responsavelId) return;
    const membro = membros.find((m) => m.id === responsavelId);
    if (!membro) return;
    await adicionarBarraquinha({
      nome: nome.trim(),
      tipo,
      responsavel: membro.nome,
      responsavelId,
      descricao: descricao.trim(),
    });
    setNome("");
    setDescricao("");
    setResponsavelId("");
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-amber-800 mb-4">🎪 Barraquinhas</h2>

      <form onSubmit={handleAdicionar} className="bg-amber-50 rounded-xl p-4 mb-6 space-y-3">
        <div className="flex gap-2 flex-wrap">
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome da barraquinha"
            className="flex-1 min-w-[160px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          >
            {TIPOS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={responsavelId}
            onChange={(e) => setResponsavelId(e.target.value)}
            className="flex-1 min-w-[160px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          >
            <option value="">Selecionar responsável</option>
            {membros.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição (opcional)"
            className="flex-1 min-w-[160px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={!nome.trim() || !responsavelId}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-semibold py-2 rounded-lg text-sm transition-colors"
        >
          + Adicionar Barraquinha
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {barraquinhas.map((b) => (
          <div key={b.id} className="bg-white border border-amber-100 rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{EMOJIS[b.tipo] || "🎠"}</span>
                  <div>
                    <p className="font-bold text-gray-800">{b.nome}</p>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{b.tipo}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  <span className="text-gray-400">Responsável:</span> <strong>{b.responsavel}</strong>
                </p>
                {b.descricao && (
                  <p className="text-xs text-gray-500 mt-1">{b.descricao}</p>
                )}
              </div>
              <button
                onClick={() => removerBarraquinha(b.id)}
                className="text-red-400 hover:text-red-600 text-sm px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        {barraquinhas.length === 0 && (
          <p className="col-span-2 text-center text-gray-400 text-sm py-6">Nenhuma barraquinha cadastrada ainda.</p>
        )}
      </div>
    </div>
  );
}
