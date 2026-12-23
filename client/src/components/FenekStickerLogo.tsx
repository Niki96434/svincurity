export function FenekMiniMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fenekMiniGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff7ff" />
          <stop offset="55%" stopColor="#f2c4f6" />
          <stop offset="100%" stopColor="#b8cefb" />
        </linearGradient>
      </defs>
      {/* Cute stylized fennec fox head with large ears */}
      <path
        d="M8.5 6.5 C12.5 7 16 11.2 17.5 14.5 C19.2 14 21.8 14 23.5 14.5 C25 11.2 28.5 7 32.5 6.5 C34.5 12 33.8 18.8 30.8 22.8 C31.4 27 28 32 20.5 32.5 C13 32 9.6 27 10.2 22.8 C7.2 18.8 6.5 12 8.5 6.5 Z"
        fill="url(#fenekMiniGrad)"
        stroke="#8d5ca8"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner ears */}
      <path d="M11.2 10.2 C13.2 10.8 15 13 15.8 15.2 C13.5 15.8 11.6 15.4 10.7 13.8 C10.4 12.6 10.6 11.2 11.2 10.2 Z" fill="#f6a8d8" opacity="0.82" />
      <path d="M29.8 10.2 C27.8 10.8 26 13 25.2 15.2 C27.5 15.8 29.4 15.4 30.3 13.8 C30.6 12.6 30.4 11.2 29.8 10.2 Z" fill="#f6a8d8" opacity="0.82" />
      {/* Happy closed eyes & tiny nose */}
      <path d="M14.2 22.2 C15 20.8 16.8 20.8 17.6 22.2" stroke="#5f3b78" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M23.4 22.2 C24.2 20.8 26 20.8 26.8 22.2" stroke="#5f3b78" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="20.5" cy="25.2" rx="1.9" ry="1.3" fill="#6f4389" />
      <path d="M18.4 27.6 C19.4 28.8 21.6 28.8 22.6 27.6" stroke="#6f4389" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function FenekStickerLogo({ className = 'w-[280px] sm:w-[320px]' }: { className?: string }) {
  return (
    <div className={`relative inline-block select-none ${className}`}>
      <svg
        viewBox="0 0 360 156"
        fill="none"
        className="h-auto w-full drop-shadow-[0_14px_34px_rgba(220,148,236,0.28)]"
        role="img"
        aria-label="Фенёк"
      >
        <defs>
          <linearGradient id="stickerWordFill" x1="25" y1="68" x2="325" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde6fa" />
            <stop offset="45%" stopColor="#f2aef0" />
            <stop offset="100%" stopColor="#a9bfff" />
          </linearGradient>
          <linearGradient id="stickerOuterRim" x1="0" y1="0" x2="360" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7a4c8d" />
            <stop offset="50%" stopColor="#945ba6" />
            <stop offset="100%" stopColor="#6573b4" />
          </linearGradient>
          <linearGradient id="foxFurGrad" x1="120" y1="8" x2="238" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#f7e3f9" />
            <stop offset="100%" stopColor="#dce3fb" />
          </linearGradient>
          <linearGradient id="goldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff4b8" />
            <stop offset="100%" stopColor="#f7b9e3" />
          </linearGradient>
        </defs>

        {/* Soft puffy cloud aura behind the sticker */}
        <path
          d="M36 122 C24 116 20 96 34 86 C36 68 58 60 76 68 C88 54 112 52 126 64 C132 42 150 28 164 14 C172 24 176 34 178 44 C188 41 200 41 210 44 C216 26 232 10 246 8 C252 24 252 44 244 60 C264 58 282 68 292 84 C312 80 330 92 330 110 C338 124 328 144 308 146 L56 146 C38 146 28 134 36 122 Z"
          fill="url(#stickerOuterRim)"
          opacity="0.65"
        />

        {/* Celestial sleeping/smiling fennec perched atop the letters */}
        <g>
          {/* Tail sweeping right */}
          <path
            d="M236 72 C264 72 280 56 284 42 C268 46 254 54 242 62 Z"
            fill="url(#foxFurGrad)"
            stroke="#8a56a2"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Left big ear */}
          <path
            d="M148 54 C140 34 139 16 149 12 C164 18 176 34 181 48 Z"
            fill="url(#foxFurGrad)"
            stroke="#8a56a2"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M151 22 C158 26 167 36 171 46 C162 47 156 44 152 38 C150 32 149 26 151 22 Z"
            fill="#f7a8db"
          />
          {/* Right big ear */}
          <path
            d="M226 48 C231 32 244 16 258 10 C266 16 266 36 254 56 Z"
            fill="url(#foxFurGrad)"
            stroke="#8a56a2"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M254 20 C246 26 239 36 236 46 C244 47 251 44 254 38 C257 32 257 25 254 20 Z"
            fill="#f7a8db"
          />
          {/* Head & fluffy cheeks */}
          <path
            d="M145 78 C134 62 148 44 182 42 C214 40 242 50 246 68 C250 82 228 96 196 96 C166 96 151 89 145 78 Z"
            fill="url(#foxFurGrad)"
            stroke="#8a56a2"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Fluffy cheek tuft */}
          <path d="M150 74 C138 72 135 66 144 62" stroke="#8a56a2" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Rosy blush */}
          <ellipse cx="176" cy="74" rx="8" ry="4.5" fill="#f7a5da" opacity="0.58" />
          <ellipse cx="222" cy="71" rx="7.5" ry="4" fill="#f7a5da" opacity="0.58" />
          {/* Happy smiling eyes */}
          <path d="M172 64 C177 57 187 57 191 64" stroke="#5e3a76" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M210 62 C215 55 224 55 229 62" stroke="#5e3a76" strokeWidth="3.2" strokeLinecap="round" />
          {/* Little nose & happy smile */}
          <ellipse cx="201" cy="71" rx="4.2" ry="2.8" fill="#6f4389" />
          <path d="M193 77 C197 82 205 82 209 77" stroke="#6f4389" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>

        {/* Puffy sticker wordmark: Фенёк */}
        <text
          x="180"
          y="130"
          textAnchor="middle"
          fontFamily="Manrope, system-ui, sans-serif"
          fontWeight="800"
          fontSize="68"
          letterSpacing="-1.5"
          stroke="#724387"
          strokeWidth="13"
          strokeLinejoin="round"
          paintOrder="stroke"
          fill="#724387"
        >
          Фенёк
        </text>
        <text
          x="180"
          y="130"
          textAnchor="middle"
          fontFamily="Manrope, system-ui, sans-serif"
          fontWeight="800"
          fontSize="68"
          letterSpacing="-1.5"
          stroke="#fff6ff"
          strokeWidth="5.5"
          strokeLinejoin="round"
          paintOrder="stroke"
          fill="url(#stickerWordFill)"
        >
          Фенёк
        </text>

        {/* Cute golden stars around the sticker */}
        <g transform="translate(88 46)">
          <path d="M10 0 L13 7 L20 10 L13 13 L10 20 L7 13 L0 10 L7 7 Z" fill="url(#goldStar)" stroke="#8a56a2" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        <g transform="translate(268 74)">
          <path d="M8 0 L10.5 5.5 L16 8 L10.5 10.5 L8 16 L5.5 10.5 L0 8 L5.5 5.5 Z" fill="url(#goldStar)" stroke="#8a56a2" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        <g transform="translate(26 98)">
          <circle cx="8" cy="8" r="6" fill="#c7ddff" stroke="#7d5394" strokeWidth="1.6" />
          <circle cx="6" cy="6" r="1.8" fill="#ffffff" />
        </g>
        <g transform="translate(314 114)">
          <path
            d="M10 17 C10 17 2 12 2 6.8 C2 3.8 4.4 2 6.8 2 C8.3 2 9.4 2.8 10 3.9 C10.6 2.8 11.7 2 13.2 2 C15.6 2 18 3.8 18 6.8 C18 12 10 17 10 17 Z"
            fill="#f7a4da"
            stroke="#7d5394"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
