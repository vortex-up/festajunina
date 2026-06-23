"use client";
import { useState } from "react";
import { useItens, useMembros, adicionarItem, reservarItem, liberarItem, removerItem } from "@/lib/hooks";

const CATEGORIAS = ["Comida", "Bebida", "Decoração", "Utensílios", "Equipamento", "Outros"];

// Visão completa para admin — mostra quem reservou cada item

export default function Itens() {
  const itens = useItens();
  const membros = useMembros();
  const [nome, setNome] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [categoria, setCategoria] = useState("Comida");
  const [membroSelecionado, setMembroSelecionado] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todos");

  async function handleAdicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    await adicionarItem({ nome: nome.trim(), quantidade: quantidade.trim(), categoria });
    setNome("");
    setQuantidade("");
  }

  const categoriasFiltro = ["Todos", ...CATEGORIAS];
  const itensFiltrados = filtroCategoria === "Todos"
    ? itens
    : itens.filter((i) => i.categoria === filtroCategoria);

  const livres = itens.filter((i) => !i.reservadoPor).length;
  const reservados = itens.filter((i) => i.reservadoPor).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-amber-800">🎁 Lista de Itens</h2>
        <div className="flex gap-2 text-xs">
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">{livres} livre{livres !== 1 ? "s" : ""}</span>
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{reservados} reservado{reservados !== 1 ? "s" : ""}</span>
        </div>
      </div>

      <form onSubmit={handleAdicionar} className="flex gap-2 mb-4 flex-wrap">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome do item"
          className="flex-1 min-w-[160px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <input
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          placeholder="Qtd (ex: 2kg)"
          className="w-28 border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        >
          {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button
          type="submit"
          className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + Adicionar
        </button>
      </form>

      <div className="flex gap-2 mb-4 flex-wrap">
        {categoriasFiltro.map((c) => (
          <button
            key={c}
            onClick={() => setFiltroCategoria(c)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filtroCategoria === c
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white text-gray-600 border-gray-200 hover:border-amber-300"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {itensFiltrados.map((item) => (
          <div
            key={item.id}
            className={`flex items-center justify-between p-3 rounded-xl border ${
              item.reservadoPor
                ? "bg-blue-50 border-blue-100"
                : "bg-white border-amber-100"
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${item.reservadoPor ? "bg-blue-400" : "bg-green-400"}`} />
                <p className="font-medium text-gray-800 text-sm">{item.nome}</p>
                {item.quantidade && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{item.quantidade}</span>
                )}
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded border">{item.categoria}</span>
              </div>
              {item.reservadoPor && (
                <p className="text-xs text-blue-600 mt-0.5 ml-4">
                  ✓ Reservado por <strong>{item.reservadoPorNome}</strong>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!item.reservadoPor ? (
                <div className="flex items-center gap-1">
                  <select
                    value={membroSelecionado}
                    onChange={(e) => setMembroSelecionado(e.target.value)}
                    className="border border-gray-200 rounded px-2 py-1 text-xs"
                  >
                    <option value="">Selecionar membro</option>
                    {membros.map((m) => (
                      <option key={m.id} value={m.id}>{m.nome}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      if (!membroSelecionado) return;
                      const m = membros.find((m) => m.id === membroSelecionado);
                      if (m) reservarItem(item.id, m.id, m.nome);
                    }}
                    disabled={!membroSelecionado}
                    className="bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-xs px-2 py-1 rounded transition-colors"
                  >
                    Reservar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => liberarItem(item.id)}
                  className="text-xs text-gray-500 hover:text-orange-600 px-2 py-1 rounded hover:bg-orange-50 transition-colors"
                >
                  Liberar
                </button>
              )}
              <button
                onClick={() => removerItem(item.id)}
                className="text-red-400 hover:text-red-600 text-xs px-1.5 py-1 rounded hover:bg-red-50 transition-colors"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        {itensFiltrados.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-6">Nenhum item encontrado.</p>
        )}
      </div>
    </div>
  );
}
