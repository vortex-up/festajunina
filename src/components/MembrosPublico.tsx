"use client";
import { useState } from "react";
import { useMembros, adicionarMembro, adicionarConvidado, removerConvidado, solicitarRemocaoLGPD } from "@/lib/hooks";
import type { Membro } from "@/types";
import ModalPrivacidade from "./ModalPrivacidade";

export default function MembrosPublico() {
  const membros = useMembros();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [mostrarPrivacidade, setMostrarPrivacidade] = useState(false);
  const [meuId, setMeuId] = useState<string | null>(null);
  const [novoConvidado, setNovoConvidado] = useState("");
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false);
  const [cadastrado, setCadastrado] = useState(false);

  const totalMembros = membros.length;
  const totalPessoas = membros.reduce((acc, m) => acc + 1 + m.convidados.length, 0);
  const meu = membros.find((m) => m.id === meuId);

  async function handleCadastrar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !consentimento) return;
    const ref = await adicionarMembroComRetorno(nome.trim(), telefone.trim());
    if (ref) {
      setMeuId(ref);
      setCadastrado(true);
      setNome("");
      setTelefone("");
      setConsentimento(false);
    }
  }

  async function adicionarMembroComRetorno(nome: string, telefone: string): Promise<string | null> {
    const { addDoc, collection } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    const doc = await addDoc(collection(db, "membros"), {
      nome, telefone, convidados: [],
      criadoEm: new Date().toISOString(),
      lgpdConsentimento: true,
      lgpdConsentidoEm: new Date().toISOString(),
      solicitacaoRemocao: false,
      solicitacaoRemocaoEm: null,
    });
    return doc.id;
  }

  async function handleConvidado(e: React.FormEvent) {
    e.preventDefault();
    if (!meu || !novoConvidado.trim()) return;
    await adicionarConvidado(meu.id, meu.convidados, novoConvidado.trim());
    setNovoConvidado("");
  }

  async function handleRemoverConvidado(convidadoId: string) {
    if (!meu) return;
    await removerConvidado(meu.id, meu.convidados, convidadoId);
  }

  async function handleSolicitarRemocao() {
    if (!meuId) return;
    await solicitarRemocaoLGPD(meuId);
    setConfirmandoRemocao(false);
    setMeuId(null);
    setCadastrado(false);
  }

  return (
    <div>
      {mostrarPrivacidade && <ModalPrivacidade onFechar={() => setMostrarPrivacidade(false)} />}

      {/* Contador público */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-black text-amber-700">{totalMembros}</p>
          <p className="text-xs text-amber-600 font-medium mt-0.5">
            membro{totalMembros !== 1 ? "s" : ""} inscrito{totalMembros !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-black text-orange-700">{totalPessoas}</p>
          <p className="text-xs text-orange-600 font-medium mt-0.5">
            pessoa{totalPessoas !== 1 ? "s" : ""} confirmada{totalPessoas !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Área do membro cadastrado */}
      {cadastrado && meu ? (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🎉</span>
              <div>
                <p className="font-bold text-green-800">Olá, {meu.nome}!</p>
                <p className="text-xs text-green-600">Você está confirmado(a) na festa</p>
              </div>
            </div>

            {/* Convidados */}
            <div className="mt-3">
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Seus convidados ({meu.convidados.length})
              </p>
              <div className="space-y-1 mb-2">
                {meu.convidados.map((c) => (
                  <div key={c.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-1.5 border border-green-100">
                    <span className="text-sm text-gray-700">🎊 {c.nome}</span>
                    <button onClick={() => handleRemoverConvidado(c.id)}
                      className="text-red-400 hover:text-red-600 text-xs">×</button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleConvidado} className="flex gap-2">
                <input value={novoConvidado} onChange={(e) => setNovoConvidado(e.target.value)}
                  placeholder="Nome do convidado"
                  className="flex-1 border border-green-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                <button type="submit" disabled={!novoConvidado.trim()}
                  className="bg-green-500 hover:bg-green-600 disabled:opacity-40 text-white px-3 py-1.5 rounded-lg text-sm transition-colors">
                  + Convidado
                </button>
              </form>
            </div>
          </div>

          {/* LGPD */}
          <div className="border border-gray-100 rounded-xl p-3">
            {!confirmandoRemocao ? (
              <button onClick={() => setConfirmandoRemocao(true)}
                className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors">
                🗑️ Solicitar remoção dos meus dados (LGPD)
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs text-red-700 font-medium mb-2">
                  Confirma a solicitação de exclusão dos seus dados? O organizador processará a remoção.
                </p>
                <div className="flex gap-2">
                  <button onClick={handleSolicitarRemocao}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-1.5 rounded-lg">
                    Confirmar
                  </button>
                  <button onClick={() => setConfirmandoRemocao(false)}
                    className="flex-1 bg-gray-100 text-gray-700 text-xs py-1.5 rounded-lg">
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>

          <button onClick={() => { setMeuId(null); setCadastrado(false); }}
            className="w-full text-xs text-gray-400 hover:text-gray-600 py-1 transition-colors">
            Sair da minha área
          </button>
        </div>
      ) : (
        /* Formulário de inscrição */
        <div>
          <h3 className="text-base font-bold text-amber-800 mb-3">
            {meuId ? "Já inscrito! Entre novamente:" : "Inscreva-se na festa"}
          </h3>
          <form onSubmit={handleCadastrar} className="bg-amber-50 rounded-xl p-4 space-y-3 border border-amber-100">
            <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome"
              className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />
            <input value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="Seu telefone (opcional)"
              className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />

            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={consentimento} onChange={(e) => setConsentimento(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-500 flex-shrink-0" />
              <span className="text-xs text-gray-600 leading-relaxed">
                Concordo com o tratamento dos meus dados para organização da festa, conforme a{" "}
                <button type="button" onClick={() => setMostrarPrivacidade(true)}
                  className="text-amber-600 underline font-medium">
                  Política de Privacidade (LGPD)
                </button>.
              </span>
            </label>

            <button type="submit" disabled={!nome.trim() || !consentimento}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">
              🎪 Confirmar presença
            </button>
          </form>

          <button onClick={() => setMostrarPrivacidade(true)}
            className="mt-4 w-full text-xs text-gray-400 hover:text-amber-600 py-1 flex items-center justify-center gap-1 transition-colors">
            🛡️ Ver Política de Privacidade (LGPD)
          </button>
        </div>
      )}
    </div>
  );
}
