"use client";
import { useState } from "react";
import {
  useMembros,
  adicionarMembro,
  adicionarConvidado,
  removerConvidado,
  removerMembro,
  solicitarRemocaoLGPD,
} from "@/lib/hooks";
import type { Membro } from "@/types";
import ModalPrivacidade from "./ModalPrivacidade";

export default function Membros() {
  const membros = useMembros();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [novoConvidado, setNovoConvidado] = useState<Record<string, string>>({});
  const [expandido, setExpandido] = useState<string | null>(null);
  const [mostrarPrivacidade, setMostrarPrivacidade] = useState(false);
  const [confirmandoRemocao, setConfirmandoRemocao] = useState<string | null>(null);

  async function handleAdicionarMembro(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !consentimento) return;
    await adicionarMembro(nome.trim(), telefone.trim(), true);
    setNome("");
    setTelefone("");
    setConsentimento(false);
  }

  async function handleConvidado(membro: Membro) {
    const n = novoConvidado[membro.id]?.trim();
    if (!n) return;
    await adicionarConvidado(membro.id, membro.convidados, n);
    setNovoConvidado((prev) => ({ ...prev, [membro.id]: "" }));
  }

  async function handleSolicitarRemocao(membroId: string) {
    await solicitarRemocaoLGPD(membroId);
    setConfirmandoRemocao(null);
  }

  const totalPessoas = membros.reduce((acc, m) => acc + 1 + m.convidados.length, 0);

  return (
    <div>
      {mostrarPrivacidade && <ModalPrivacidade onFechar={() => setMostrarPrivacidade(false)} />}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-amber-800">👥 Membros & Convidados</h2>
        <span className="bg-amber-100 text-amber-800 text-sm font-medium px-3 py-1 rounded-full">
          {totalPessoas} pessoa{totalPessoas !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Formulário de cadastro */}
      <form onSubmit={handleAdicionarMembro} className="bg-amber-50 rounded-xl p-4 mb-6 space-y-3 border border-amber-100">
        <div className="flex gap-2 flex-wrap">
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome do membro"
            className="flex-1 min-w-[180px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
          <input
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="Telefone (opcional)"
            className="flex-1 min-w-[140px] border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>

        {/* Consentimento LGPD */}
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={consentimento}
            onChange={(e) => setConsentimento(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-amber-300 text-amber-600 accent-amber-500 flex-shrink-0"
          />
          <span className="text-xs text-gray-600 leading-relaxed">
            Concordo com o tratamento dos meus dados pessoais para organização da festa, conforme a{" "}
            <button
              type="button"
              onClick={() => setMostrarPrivacidade(true)}
              className="text-amber-600 underline hover:text-amber-800 font-medium"
            >
              Política de Privacidade (LGPD)
            </button>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={!nome.trim() || !consentimento}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + Adicionar membro
        </button>
      </form>

      {/* Lista de membros */}
      <div className="space-y-3">
        {membros.map((membro) => (
          <div key={membro.id} className={`border rounded-xl bg-white shadow-sm ${
            membro.solicitacaoRemocao ? "border-red-200 opacity-70" : "border-amber-100"
          }`}>
            <div
              className="flex items-center justify-between p-3 cursor-pointer hover:bg-amber-50 rounded-xl transition-colors"
              onClick={() => setExpandido(expandido === membro.id ? null : membro.id)}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-gray-800">{membro.nome}</p>
                  {membro.solicitacaoRemocao && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                      ⏳ Remoção solicitada
                    </span>
                  )}
                  {membro.lgpdConsentimento && !membro.solicitacaoRemocao && (
                    <span className="text-xs text-green-600" title="Consentimento LGPD registrado">🛡️</span>
                  )}
                </div>
                {membro.telefone && <p className="text-xs text-gray-500">{membro.telefone}</p>}
                <p className="text-xs text-amber-600 mt-0.5">
                  {membro.convidados.length} convidado{membro.convidados.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-gray-400 text-sm">{expandido === membro.id ? "▲" : "▼"}</span>
              </div>
            </div>

            {expandido === membro.id && (
              <div className="px-3 pb-3 border-t border-amber-50 space-y-2">
                {/* Convidados */}
                <div className="mt-2 space-y-1">
                  {membro.convidados.map((c) => (
                    <div key={c.id} className="flex items-center justify-between bg-amber-50 rounded-lg px-3 py-1.5">
                      <span className="text-sm text-gray-700">🎉 {c.nome}</span>
                      <button
                        onClick={() => removerConvidado(membro.id, membro.convidados, c.id)}
                        className="text-red-400 hover:text-red-600 text-xs"
                      >×</button>
                    </div>
                  ))}
                </div>

                {!membro.solicitacaoRemocao && (
                  <div className="flex gap-2">
                    <input
                      value={novoConvidado[membro.id] || ""}
                      onChange={(e) => setNovoConvidado((prev) => ({ ...prev, [membro.id]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") handleConvidado(membro); }}
                      placeholder="Nome do convidado"
                      className="flex-1 border border-amber-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      onClick={() => handleConvidado(membro)}
                      className="bg-amber-400 hover:bg-amber-500 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
                    >
                      + Convidado
                    </button>
                  </div>
                )}

                {/* Ações LGPD */}
                <div className="flex gap-2 pt-1 border-t border-gray-100 mt-2">
                  {!membro.solicitacaoRemocao ? (
                    confirmandoRemocao === membro.id ? (
                      <div className="flex-1 bg-red-50 border border-red-200 rounded-xl p-3">
                        <p className="text-xs text-red-700 font-medium mb-2">
                          Confirma a solicitação de exclusão dos dados de <strong>{membro.nome}</strong>?
                          O organizador será notificado para processar a remoção.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSolicitarRemocao(membro.id)}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-1.5 rounded-lg transition-colors"
                          >
                            Confirmar remoção
                          </button>
                          <button
                            onClick={() => setConfirmandoRemocao(null)}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs py-1.5 rounded-lg transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmandoRemocao(membro.id); }}
                        className="text-xs text-red-500 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        🗑️ Solicitar remoção (LGPD)
                      </button>
                    )
                  ) : (
                    <div className="flex-1 flex items-center justify-between">
                      <p className="text-xs text-red-500">
                        Remoção solicitada em {membro.solicitacaoRemocaoEm
                          ? new Date(membro.solicitacaoRemocaoEm).toLocaleDateString("pt-BR")
                          : "—"}
                      </p>
                      <button
                        onClick={(e) => { e.stopPropagation(); removerMembro(membro.id); }}
                        className="text-xs text-red-700 font-bold border border-red-300 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg"
                      >
                        Excluir definitivamente
                      </button>
                    </div>
                  )}
                </div>

                {membro.lgpdConsentidoEm && (
                  <p className="text-xs text-gray-400">
                    🛡️ Consentimento LGPD registrado em {new Date(membro.lgpdConsentidoEm).toLocaleDateString("pt-BR")}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
        {membros.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-6">Nenhum membro cadastrado ainda.</p>
        )}
      </div>

      <button
        onClick={() => setMostrarPrivacidade(true)}
        className="mt-6 w-full text-xs text-gray-400 hover:text-amber-600 py-2 flex items-center justify-center gap-1 transition-colors"
      >
        🛡️ Ver Política de Privacidade completa (LGPD)
      </button>
    </div>
  );
}
