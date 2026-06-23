"use client";
import { useEffect, useState } from "react";

export default function BannerLGPD() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const aceito = localStorage.getItem("lgpd_aceito");
    if (!aceito) setVisivel(true);
  }, []);

  function aceitar() {
    localStorage.setItem("lgpd_aceito", new Date().toISOString());
    setVisivel(false);
  }

  if (!visivel) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <div className="max-w-2xl mx-auto bg-yellow-900/95 backdrop-blur text-yellow-50 rounded-2xl shadow-2xl border border-yellow-700 p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">🛡️</span>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-yellow-200 text-sm">Privacidade & LGPD</p>
            <p className="text-xs text-yellow-300 mt-1 leading-relaxed">
              Este app coleta <strong>nome e telefone</strong> dos participantes para coordenar a festa junina.
              Os dados são usados exclusivamente para organização do evento, compartilhados apenas entre os
              organizadores e excluídos após o encerramento. Você pode solicitar a exclusão dos seus dados
              a qualquer momento. Lei Geral de Proteção de Dados — Lei nº 13.709/2018.
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-3 justify-end">
          <button
            onClick={aceitar}
            className="bg-yellow-500 hover:bg-yellow-400 text-yellow-900 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
          >
            Entendi e aceito
          </button>
        </div>
      </div>
    </div>
  );
}
