"use client";
import { useState } from "react";
import { loginAdmin } from "@/lib/admin";

interface Props {
  onLogin: () => void;
  onCancelar: () => void;
}

export default function LoginAdmin({ onLogin, onCancelar }: Props) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(false);
  const [tentativas, setTentativas] = useState(0);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loginAdmin(senha)) {
      onLogin();
    } else {
      setErro(true);
      setTentativas((t) => t + 1);
      setSenha("");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden">
        <div className="bg-gradient-to-r from-amber-700 to-amber-600 px-6 py-5 text-center">
          <div className="text-4xl mb-2">🤠</div>
          <h2 className="text-white font-black text-xl">Área do Administrador</h2>
          <p className="text-amber-200 text-xs mt-1">Acesso restrito ao organizador</p>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Senha de acesso</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => { setSenha(e.target.value); setErro(false); }}
              placeholder="Digite a senha"
              autoFocus
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-colors ${
                erro ? "border-red-400 focus:ring-red-300 bg-red-50" : "border-amber-200 focus:ring-amber-400"
              }`}
            />
            {erro && (
              <p className="text-red-500 text-xs mt-1.5">
                Senha incorreta{tentativas >= 3 ? " — verifique com o organizador" : ""}. Tente novamente.
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={onCancelar}
              className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={!senha}
              className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white py-2.5 rounded-xl text-sm font-bold transition-colors">
              Entrar
            </button>
          </div>
        </form>

        <p className="text-center text-xs text-gray-400 pb-4">
          🛡️ Acesso protegido — LGPD
        </p>
      </div>
    </div>
  );
}
