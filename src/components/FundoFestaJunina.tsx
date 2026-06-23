"use client";

export function Bandeirinhas() {
  const cores = [
    "#ef4444", "#f97316", "#eab308", "#22c55e",
    "#3b82f6", "#a855f7", "#ec4899", "#ef4444",
    "#f97316", "#eab308", "#22c55e", "#3b82f6",
    "#a855f7", "#ec4899", "#ef4444", "#f97316",
  ];

  return (
    <div className="relative w-full overflow-hidden" style={{ height: 52 }}>
      <svg
        viewBox="0 0 800 52"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Cordão */}
        <path
          d="M0 12 Q100 28 200 12 Q300 -4 400 12 Q500 28 600 12 Q700 -4 800 12"
          fill="none"
          stroke="#92400e"
          strokeWidth="1.5"
        />
        {/* Bandeirinhas */}
        {cores.map((cor, i) => {
          const x = (i / (cores.length - 1)) * 780 + 10;
          const yTopo = i % 2 === 0 ? 10 : 18;
          return (
            <g key={i} style={{ transformOrigin: `${x}px ${yTopo}px` }}
               className={i % 2 === 0 ? "animate-sway-a" : "animate-sway-b"}>
              <polygon
                points={`${x - 7},${yTopo} ${x + 7},${yTopo} ${x},${yTopo + 20}`}
                fill={cor}
                opacity={0.9}
              />
              <circle cx={x} cy={yTopo} r={2} fill="#92400e" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Fogueira({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none ${className}`}>
      <svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">
        {/* Lenhas */}
        <line x1="15" y1="70" x2="45" y2="50" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" />
        <line x1="65" y1="70" x2="35" y2="50" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        <line x1="20" y1="72" x2="60" y2="72" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
        {/* Brasa */}
        <ellipse cx="40" cy="65" rx="14" ry="5" fill="#dc2626" opacity="0.7" className="animate-pulse" />
        {/* Chamas externas */}
        <path d="M28 60 Q22 40 32 28 Q28 38 36 42 Q30 32 40 18 Q34 30 42 36 Q40 24 50 18 Q44 32 50 38 Q56 30 52 42 Q58 34 52 48 Q48 38 44 52 Q40 40 34 50 Z"
          fill="#f97316" className="animate-flame" />
        {/* Chama central */}
        <path d="M34 58 Q30 44 38 34 Q34 44 40 46 Q36 36 44 26 Q40 38 46 42 Q44 30 50 32 Q46 44 48 54 Z"
          fill="#fbbf24" className="animate-flame-inner" />
        {/* Ponta branca */}
        <path d="M37 52 Q36 44 40 38 Q44 44 43 52 Z"
          fill="#fef3c7" opacity="0.8" className="animate-flame-inner" />
        {/* Faíscas */}
        <circle cx="30" cy="22" r="1.5" fill="#fbbf24" className="animate-spark-1" />
        <circle cx="50" cy="18" r="1" fill="#fb923c" className="animate-spark-2" />
        <circle cx="40" cy="14" r="1.5" fill="#fef3c7" className="animate-spark-3" />
      </svg>
    </div>
  );
}

export function Caipira({ lado = "esquerdo" }: { lado?: "esquerdo" | "direito" }) {
  const flip = lado === "direito" ? "scale(-1,1)" : undefined;
  return (
    <div className="select-none" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
      <svg viewBox="0 0 60 100" width="60" height="100" xmlns="http://www.w3.org/2000/svg">
        {/* Chapéu de palha */}
        <ellipse cx="30" cy="24" rx="20" ry="4" fill="#d97706" />
        <path d="M16 24 Q14 16 30 14 Q46 16 44 24 Z" fill="#fbbf24" />
        <rect x="18" y="13" width="24" height="3" rx="1.5" fill="#92400e" />
        {/* Cabeça */}
        <ellipse cx="30" cy="32" rx="12" ry="13" fill="#fcd9a0" />
        {/* Olhos */}
        <ellipse cx="25" cy="30" rx="2" ry="2.5" fill="white" />
        <ellipse cx="35" cy="30" rx="2" ry="2.5" fill="white" />
        <circle cx="25" cy="31" r="1.2" fill="#1c1917" />
        <circle cx="35" cy="31" r="1.2" fill="#1c1917" />
        {/* Nariz */}
        <ellipse cx="30" cy="34" rx="2" ry="1.5" fill="#f5b77c" />
        {/* Boca sorrindo */}
        <path d="M24 38 Q30 43 36 38" fill="none" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
        {/* Bigodinho */}
        <path d="M26 36 Q28 35 30 36 Q32 35 34 36" fill="none" stroke="#92400e" strokeWidth="1" />
        {/* Corpo - camisa xadrez */}
        <rect x="18" y="44" width="24" height="26" rx="4" fill="#dc2626" />
        {/* Listras camisa */}
        <rect x="18" y="44" width="3" height="26" rx="1" fill="#991b1b" opacity="0.5" />
        <rect x="23" y="44" width="3" height="26" rx="1" fill="#991b1b" opacity="0.5" />
        <rect x="28" y="44" width="3" height="26" rx="1" fill="#991b1b" opacity="0.5" />
        <rect x="33" y="44" width="3" height="26" rx="1" fill="#991b1b" opacity="0.5" />
        <rect x="38" y="44" width="3" height="26" rx="1" fill="#991b1b" opacity="0.5" />
        {/* Calça */}
        <rect x="18" y="68" width="10" height="22" rx="3" fill="#1d4ed8" />
        <rect x="32" y="68" width="10" height="22" rx="3" fill="#1d4ed8" />
        {/* Sapatos */}
        <ellipse cx="23" cy="90" rx="7" ry="4" fill="#1c1917" />
        <ellipse cx="37" cy="90" rx="7" ry="4" fill="#1c1917" />
        {/* Braços */}
        <path d="M18 50 Q8 56 10 64" fill="none" stroke="#fcd9a0" strokeWidth="6" strokeLinecap="round" />
        <path d="M42 50 Q52 56 50 64" fill="none" stroke="#fcd9a0" strokeWidth="6" strokeLinecap="round" />
        {/* Mãos */}
        <circle cx="10" cy="64" r="4" fill="#fcd9a0" />
        <circle cx="50" cy="64" r="4" fill="#fcd9a0" />
      </svg>
    </div>
  );
}
