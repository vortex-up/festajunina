"use client";
import { useState } from "react";
import { useItens, useMembros, reservarItem, liberarItem } from "@/lib/hooks";

const CATEGORIAS = ["Comida", "Bebida", "Decoração", "Utensílios", "Equipamento", "Outros"];

export default function ItensPublico() {
  const itens = useItens();
  const membros = useMembros();
  const [filtro, setFiltro] = useState("Todos");
  const [membroSelecionado, setMembroSelecionado] = useState("");
  const [reservandoId, setReservandoId] = useState<string | null>(null);

  const itensFiltrados = filtro === "Todos" ? itens : itens.filter((i) => i.categoria === filtro);
  const livres = itens.filter((i) => !i.reservadoPor).length;
  const reservados = itens.filter((i) => i.reservadoPor).length;

  async function handleReservar(itemId: string) {
    if (!membroSelecionado) return;
    const m = membros.find((m) => m.id === membroSelecionado);
    if (m) {
      await reservarItem(itemId, m.id, m.nome);
      setReservandoId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-amber-800">🎁 O que levar</h2>
        <div className="flex gap-2 text-xs">
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">{livres} livre{livres !== 1 ? "s" : ""}</span>
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{reservados} reservado{reservados !== 1 ? "s" : ""}</span>
        </div>
      </div>

      <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-4">
        💡 Selecione seu nome e clique em <strong>Pegar</strong> para se comprometer com um item. Itens já reservados estão bloqueados.
      </p>

      {/* Seletor de membro */}
      <div className="mb-4">
        <select value={membroSelecionado} onChange={(e) => setMembroSelecionado(e.target.value)}
          className="w-full border border-amber-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-amber-50">
          <option value="">— Selecione seu nome para reservar itens —</option>
          {membros.map((m) => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </select>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {["Todos", ...CATEGORIAS].map((c) => (
          <button key={c} onClick={() => setFiltro(c)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filtro === c ? "bg-amber-500 text-white border-amber-500" : "bg-white text-gray-600 border-gray-200 hover:border-amber-300"
            }`}>
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {itensFiltrados.map((item) => (
          <div key={item.id}
            className={`flex items-center justify-between p-3 rounded-xl border ${
              item.reservadoPor ? "bg-gray-50 border-gray-200 opacity-80" : "bg-white border-amber-100"
            }`}>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.reservadoPor ? "bg-gray-400" : "bg-green-400"}`} />
                <p className={`font-medium text-sm ${item.reservadoPor ? "text-gray-500 line-through" : "text-gray-800"}`}>
                  {item.nome}
                </p>
                {item.quantidade && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{item.quantidade}</span>
                )}
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded border">{item.categoria}</span>
              </div>
              {item.reservadoPor && (
                <p className="text-xs text-gray-400 mt-0.5 ml-5">✓ Já reservado</p>
              )}
              {/* Mostra "você reservou" se for o usuário selecionado */}
              {item.reservadoPor === membroSelecionado && (
                <p className="text-xs text-blue-600 font-medium mt-0.5 ml-5">✓ Você está levando este item</p>
              )}
            </div>

            {!item.reservadoPor ? (
              reservandoId === item.id ? (
                <div className="flex gap-1">
                  <button onClick={() => handleReservar(item.id)} disabled={!membroSelecionado}
                    className="bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-xs px-3 py-1.5 rounded-lg font-bold transition-colors">
                    Confirmar
                  </button>
                  <button onClick={() => setReservandoId(null)}
                    className="bg-gray-100 text-gray-600 text-xs px-2 py-1.5 rounded-lg">
                    ×
                  </button>
                </div>
              ) : (
                <button onClick={() => setReservandoId(item.id)} disabled={!membroSelecionado}
                  className="bg-amber-400 hover:bg-amber-500 disabled:opacity-30 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors">
                  Pegar
                </button>
              )
            ) : item.reservadoPor === membroSelecionado ? (
              <button onClick={() => liberarItem(item.id)}
                className="text-xs text-gray-400 hover:text-orange-600 px-2 py-1 rounded hover:bg-orange-50 transition-colors">
                Devolver
              </button>
            ) : (
              <span className="text-xs text-gray-400 px-2">🔒</span>
            )}
          </div>
        ))}
        {itensFiltrados.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-6">Nenhum item ainda.</p>
        )}
      </div>
    </div>
  );
}
