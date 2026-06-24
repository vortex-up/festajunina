"use client";
import { useState, useEffect } from "react";
import MembrosPublico from "@/components/MembrosPublico";
import ItensPublico from "@/components/ItensPublico";
import PainelAdmin from "@/components/PainelAdmin";
import LoginAdmin from "@/components/LoginAdmin";
import BannerLGPD from "@/components/BannerLGPD";
import { Bandeirinhas, Fogueira, Caipira } from "@/components/FundoFestaJunina";
import { isAdmin } from "@/lib/admin";

const TABS_PUBLICO = [
  { id: "inscricao", label: "Inscrição", icon: "🎪" },
  { id: "itens", label: "O que levar", icon: "🎁" },
];

export default function Home() {
  const [aba, setAba] = useState("inscricao");
  const [admin, setAdmin] = useState(false);
  const [mostrarLogin, setMostrarLogin] = useState(false);

  useEffect(() => {
    setAdmin(isAdmin());
  }, []);

  return (
    <>
      <main className="min-h-screen" style={{
        background: "linear-gradient(180deg, #78350f 0%, #92400e 8%, #b45309 18%, #d97706 30%, #fef3c7 55%, #fef9ee 100%)"
      }}>
        {/* Header */}
        <div className="relative overflow-hidden" style={{ background: "linear-gradient(180deg, #1c0a00 0%, #7c2d12 40%, #b45309 100%)" }}>
          <div className="absolute inset-0 pointer-events-none">
            {[[8,6],[18,3],[30,8],[45,4],[60,7],[72,3],[85,8],[92,5],[12,14],[38,12],[55,16],[78,11],[95,14]].map(([x,y],i) => (
              <div key={i} className="absolute rounded-full bg-yellow-100 animate-pulse"
                style={{ left: `${x}%`, top: `${y}%`, width: i%3===0?3:2, height: i%3===0?3:2, animationDelay: `${i*0.3}s` }} />
            ))}
          </div>
          <div className="absolute top-3 right-8 w-10 h-10 rounded-full bg-yellow-200"
               style={{ boxShadow: "0 0 20px 6px rgba(254,240,138,0.4)" }} />
          <div className="relative z-10 pt-2"><Bandeirinhas /></div>
          <div className="relative z-10 px-4 pb-4 pt-1">
            <div className="flex items-end justify-center gap-4">
              <Caipira lado="esquerdo" />
              <div className="text-center flex-1">
                <h1 className="text-3xl font-black text-yellow-300 drop-shadow-lg"
                    style={{ textShadow: "0 2px 8px rgba(0,0,0,0.7), 0 0 20px rgba(251,191,36,0.5)" }}>
                  🌽 Festa Junina
                </h1>
                <p className="text-yellow-400 text-lg font-bold">2026 🎆</p>
                <p className="text-amber-300 text-xs mt-1 opacity-80">Coordenação em tempo real</p>
                <div className="flex justify-center mt-2"><Fogueira /></div>
              </div>
              <Caipira lado="direito" />
            </div>
          </div>
          <div className="relative z-10"><Bandeirinhas /></div>
        </div>

        {/* Tabs públicas (ocultas no modo admin) */}
        {!admin && (
          <div className="sticky top-0 z-20 border-b border-amber-300 shadow-md"
               style={{ background: "linear-gradient(180deg, #b45309, #d97706)" }}>
            <div className="flex">
              {TABS_PUBLICO.map((tab) => (
                <button key={tab.id} onClick={() => setAba(tab.id)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-3 px-2 text-xs font-bold transition-all border-b-2 ${
                    aba === tab.id
                      ? "border-yellow-300 text-yellow-200 bg-white/20"
                      : "border-transparent text-amber-200 hover:text-yellow-100 hover:bg-white/10"
                  }`}>
                  <span className="text-lg">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Conteúdo */}
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="bg-white/90 backdrop-blur rounded-2xl shadow-xl border-2 border-amber-200 p-4"
               style={{ boxShadow: "0 4px 24px rgba(120,53,15,0.15)" }}>
            {admin ? (
              <PainelAdmin onLogout={() => setAdmin(false)} />
            ) : (
              <>
                {aba === "inscricao" && <MembrosPublico />}
                {aba === "itens" && <ItensPublico />}
              </>
            )}
          </div>

          {/* Acesso admin — discreto, no rodapé */}
          {!admin && (
            <div className="mt-4 text-center">
              <button onClick={() => setMostrarLogin(true)}
                className="text-xs text-amber-700/50 hover:text-amber-700 transition-colors py-1 px-3">
                🔑 Área do organizador
              </button>
            </div>
          )}
        </div>

        <div className="pb-24 text-center">
          <p className="text-amber-700 text-xs opacity-60">🌽 Arraiá 2026 — feito com muito forró 🎶</p>
        </div>
      </main>

      {mostrarLogin && (
        <LoginAdmin
          onLogin={() => { setAdmin(true); setMostrarLogin(false); }}
          onCancelar={() => setMostrarLogin(false)}
        />
      )}
      <BannerLGPD />
    </>
  );
}
