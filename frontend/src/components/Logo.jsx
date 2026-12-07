function Logo({ collapsed = false }) {
  return (
    <div className="logo" aria-label="Mushaf">
      <div className="logo-symbol">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="mushaf-logo-gradient"
              x1="8"
              y1="8"
              x2="56"
              y2="56"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#67E8F9" />
              <stop offset="0.5" stopColor="#818CF8" />
              <stop offset="1" stopColor="#C084FC" />
            </linearGradient>

            <radialGradient
              id="mushaf-logo-core"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(32 32) rotate(90) scale(10)"
            >
              <stop stopColor="#FFFFFF" />
              <stop offset="0.4" stopColor="#A5F3FC" />
              <stop offset="1" stopColor="#818CF8" stopOpacity="0" />
            </radialGradient>

            <filter
              id="mushaf-logo-glow"
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M11 18L20 46L32 27L44 46L53 18"
            stroke="url(#mushaf-logo-gradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#mushaf-logo-glow)"
          />

          <path
            d="M20 46L32 52L44 46"
            stroke="url(#mushaf-logo-gradient)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />

          <path
            d="M11 18L32 11L53 18"
            stroke="url(#mushaf-logo-gradient)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
          />

          <circle
            cx="32"
            cy="27"
            r="9"
            fill="url(#mushaf-logo-core)"
            filter="url(#mushaf-logo-glow)"
          />

          <circle
            cx="32"
            cy="27"
            r="4"
            fill="#F8FAFC"
          />

          <circle
            cx="11"
            cy="18"
            r="3"
            fill="#67E8F9"
          />

          <circle
            cx="20"
            cy="46"
            r="3"
            fill="#818CF8"
          />

          <circle
            cx="32"
            cy="52"
            r="2.5"
            fill="#A78BFA"
          />

          <circle
            cx="44"
            cy="46"
            r="3"
            fill="#C084FC"
          />

          <circle
            cx="53"
            cy="18"
            r="3"
            fill="#818CF8"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="logo-text">
          <strong>Mushaf</strong>
          <span>AUTONOMOUS AI OS</span>
        </div>
      )}
    </div>
  );
}

export default Logo;