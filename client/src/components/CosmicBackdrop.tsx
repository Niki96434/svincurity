export function CosmicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Ambient nebula washes matching the dusky rose-violet + slate-blue aesthetic */}
      <div
        className="absolute -top-28 left-[10%] h-[520px] w-[520px] rounded-full blur-[110px] transition-opacity duration-500"
        style={{ background: 'var(--orb-rose)' }}
      />
      <div
        className="absolute top-[12%] right-[6%] h-[560px] w-[560px] rounded-full blur-[125px] transition-opacity duration-500"
        style={{ background: 'var(--orb-blue)' }}
      />
      <div
        className="absolute top-[55%] -left-24 h-[460px] w-[460px] rounded-full blur-[120px] transition-opacity duration-500"
        style={{ background: 'var(--orb-lavender)' }}
      />

      {/* Delicate pearl orbs & tiny four-point stars echoing the reference artwork */}
      <svg
        className="absolute top-0 left-1/2 hidden h-[900px] w-[1440px] -translate-x-1/2 md:block"
        viewBox="0 0 1440 900"
        fill="none"
      >
        <defs>
          <radialGradient id="pearlOrbA" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#fff7ff" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#b8d0f8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#c995ec" stopOpacity="0.35" />
          </radialGradient>
          <radialGradient id="pearlOrbB" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#f5c0ec" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#94a8ee" stopOpacity="0.32" />
          </radialGradient>
          <linearGradient id="starWarm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe8b0" />
            <stop offset="100%" stopColor="#f0a8de" />
          </linearGradient>
        </defs>

        {/* Right floating pearls */}
        <g className="animate-float-soft">
          <circle cx="1324" cy="245" r="14" fill="url(#pearlOrbA)" opacity="0.78" />
          <circle cx="1319" cy="239" r="3.5" fill="#ffffff" opacity="0.85" />
        </g>

        <g className="animate-float-slow">
          <circle cx="1296" cy="542" r="17" fill="url(#pearlOrbB)" opacity="0.72" />
          <circle cx="1290" cy="535" r="4.2" fill="#ffffff" opacity="0.82" />
        </g>

        {/* Left subtle pearls */}
        <g className="animate-float-slow" style={{ animationDelay: '-2.5s' }}>
          <circle cx="118" cy="596" r="11" fill="url(#pearlOrbA)" opacity="0.58" />
          <circle cx="114" cy="592" r="2.8" fill="#ffffff" opacity="0.78" />
        </g>

        <g className="animate-float-soft" style={{ animationDelay: '-4s' }}>
          <circle cx="182" cy="462" r="5" fill="#f3a8e2" opacity="0.68" />
        </g>

        {/* Soft four-point stars */}
        <g className="animate-twinkle" style={{ transformOrigin: '1382px 92px' }}>
          <path
            d="M1382 78 L1386 88 L1396 92 L1386 96 L1382 106 L1378 96 L1368 92 L1378 88 Z"
            fill="url(#starWarm)"
            opacity="0.78"
          />
        </g>

        <g className="animate-twinkle" style={{ animationDelay: '-1.6s', transformOrigin: '1220px 142px' }}>
          <path
            d="M1220 135 L1222 140 L1227 142 L1222 144 L1220 149 L1218 144 L1213 142 L1218 140 Z"
            fill="#e8d4f8"
            opacity="0.52"
          />
        </g>

        <g className="animate-twinkle" style={{ animationDelay: '-2.8s', transformOrigin: '78px 186px' }}>
          <path
            d="M78 179 L80 184 L85 186 L80 188 L78 193 L76 188 L71 186 L76 184 Z"
            fill="#e8d4f8"
            opacity="0.45"
          />
        </g>

        <g className="animate-twinkle" style={{ animationDelay: '-0.8s', transformOrigin: '1156px 708px' }}>
          <path
            d="M1156 701 L1158 706 L1163 708 L1158 710 L1156 715 L1154 710 L1149 708 L1154 706 Z"
            fill="#c9d7fa"
            opacity="0.52"
          />
        </g>

        {/* Quiet stardust specks */}
        <circle cx="964" cy="182" r="2" fill="#e6cbf6" opacity="0.45" />
        <circle cx="628" cy="128" r="1.8" fill="#c9dcf9" opacity="0.42" />
        <circle cx="1090" cy="436" r="2.2" fill="#f3bde9" opacity="0.38" />
        <circle cx="384" cy="692" r="2" fill="#d9cef6" opacity="0.42" />
        <circle cx="888" cy="634" r="1.6" fill="#e6cbf6" opacity="0.36" />
      </svg>
    </div>
  );
}
