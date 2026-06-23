"use client";
import { useState } from "react";
import Membros from "./Membros";
import Itens from "./Itens";
import Barraquinhas from "./Barraquinhas";
import Financeiro from "./Financeiro";
import ImportarDados from "./ImportarDados";
import { useMembros, removerMembro } from "@/lib/hooks";
import { logoutAdmin } from "@/lib/admin";

const TABS_ADMIN = [
  { id: "membros", label: "Membros", icon: "👥" },
  { id: "lgpd", label: "LGPD", icon: "🛡️" },
  { id: "itens", label: "Itens", icon: "🎁" },
  { id: "barraquinhas", label: "Barracas", icon: "🎪" },
  { id: "financeiro", label: "Financeiro", icon: "💰" },
  { id: "importar", label: "Importar", icon: "📥" },
];

function PainelLGPD() {
  const membros = useMembros();
  const solicitacoes = membros.filter((m) => m.solicitacaoRemocao);
  const comConsentimento = membros.filter((m) => m.lgpdConsentimento && !m.solicitacaoRemocao);

  return (
    <div>
      <h2 className="text-xl font-bold text-amber-800 mb-4">🛡️ Gestão LGPD</h2>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-black text-green-700">{comConsentimento.length}</p>
          <p className="text-xs text-green-600">com consentimento</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-black text-red-700">{solicitacoes.length}</p>
          <p className="text-xs text-red-600">solicitações de remoção</p>
        </div>
      </div>

      {solicitacoes.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold text-red-700 text-sm mb-2">⚠️ Pendentes de exclusão</h3>
          <div className="space-y-2">
            {solicitacoes.map((m) => (
              <div key={m.id} className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{m.nome}</p>
                  {m.telefone && <p className="text-xs text-gray-500">{m.telefone}</p>}
                  <p className="text-xs text-red-500 mt-0.5">
                    Solicitado em {m.solicitacaoRemocaoEm
                      ? new Date(m.solicitacaoRemocaoEm).toLocaleDateString("pt-BR") : "—"}
                  </p>
                </div>
                <button onClick={() => removerMembro(m.id)}
                  className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors">
                  Excluir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-bold text-gray-700 text-sm mb-2">Registro de consentimentos</h3>
        <div className="space-y-1">
          {comConsentimento.map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
              <div>
                <p className="text-sm font-medium text-gray-800">{m.nome}</p>
                <p className="text-xs text-gray-400">
                  Consentiu em {m.lgpdConsentidoEm ? new Date(m.lgpdConsentidoEm).toLocaleDateString("pt-BR") : "—"}
                </p>
              </div>
              <span className="text-green-500 text-xs">✓ LGPD</span>
            </div>
          ))}
          {comConsentimento.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">Nenhum consentimento registrado.</p>
          )}
        </div>
      </div>
    </div>
  );
}

interface Props {
  onLogout: () => void;
}

export default function PainelAdmin({ onLogout }: Props) {
  const [aba, setAba] = useState("membros");

  function handleLogout() {
    logoutAdmin();
    onLogout();
  }

  return (
    <div>
      {/* Barra admin */}
      <div className="flex items-center justify-between mb-4 bg-amber-800 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-lg">🤠</span>
          <p className="text-white font-bold text-sm">Modo Administrador</p>
        </div>
        <button onClick={handleLogout}
          className="text-amber-200 hover:text-white text-xs border border-amber-600 hover:border-amber-400 px-3 py-1.5 rounded-lg transition-colors">
          Sair
        </button>
      </div>

      {/* Tabs admin */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {TABS_ADMIN.map((tab) => (
          <button key={tab.id} onClick={() => setAba(tab.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              aba === tab.id ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
            }`}>
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {aba === "membros" && <Membros />}
      {aba === "lgpd" && <PainelLGPD />}
      {aba === "itens" && <Itens />}
      {aba === "barraquinhas" && <Barraquinhas />}
      {aba === "financeiro" && <Financeiro />}
      {aba === "importar" && <ImportarDados />}
    </div>
  );
}
