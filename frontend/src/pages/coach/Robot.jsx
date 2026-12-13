// Il robot del poster, dal mockup «Poster · logo su fondo» (coach.html
// dell'app originale), con gli attributi SVG riscritti in camelCase per JSX.
export function Robot() {
  return (
    <svg viewBox="0 0 600 500" role="img" aria-label="Robot forgiatore che punta il dito verso di te">
      <defs>
        <linearGradient id="rb-mDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2e9c66" />
          <stop offset="0.5" stopColor="#176446" />
          <stop offset="1" stopColor="#0b2417" />
        </linearGradient>
        <linearGradient id="rb-mMid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4fc98a" />
          <stop offset="0.45" stopColor="#2e9c66" />
          <stop offset="1" stopColor="#0e3325" />
        </linearGradient>
        <linearGradient id="rb-mLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7be8af" />
          <stop offset="0.4" stopColor="#4fc98a" />
          <stop offset="1" stopColor="#176446" />
        </linearGradient>
        <linearGradient id="rb-mSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e3325" />
          <stop offset="1" stopColor="#05120c" />
        </linearGradient>
        <radialGradient id="rb-halo">
          <stop offset="0" stopColor="#2e9c66" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#176446" stopOpacity="0.14" />
          <stop offset="1" stopColor="#05120c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rb-disco" cx="45%" cy="38%" r="68%">
          <stop offset="0" stopColor="#8cefb8" />
          <stop offset="0.42" stopColor="#4fc98a" />
          <stop offset="1" stopColor="#176446" />
        </radialGradient>
        <radialGradient id="rb-eye">
          <stop offset="0" stopColor="#ecfbf2" />
          <stop offset="0.4" stopColor="#bff5d8" />
          <stop offset="1" stopColor="#4fc98a" />
        </radialGradient>
        <filter id="rb-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="rb-soft" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="rb-drop" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="10"
            dy="16"
            stdDeviation="12"
            floodColor="#030a07"
            floodOpacity="0.75"
           />
        </filter>
      </defs>
    
      <ellipse cx="300" cy="250" rx="270" ry="210" fill="url(#rb-halo)" />
      <circle cx="300" cy="250" r="150" fill="none" stroke="#7be8af" strokeOpacity="0.16" />
      <circle cx="300" cy="250" r="205" fill="none" stroke="#7be8af" strokeOpacity="0.1" />
      <circle cx="300" cy="250" r="262" fill="none" stroke="#7be8af" strokeOpacity="0.05" />
      <ellipse
        cx="300"
        cy="482"
        rx="190"
        ry="12"
        fill="#030a07"
        opacity="0.7"
        filter="url(#rb-soft)"
       />
    
      <g filter="url(#rb-drop)">
        <path
          d="M120,262 H166 L174,270 V294 L166,302 H120 L112,294 V270 Z"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.35"
         />
        <rect
          x="122"
          y="300"
          width="44"
          height="150"
          fill="url(#rb-mSide)"
          stroke="#7be8af"
          strokeOpacity="0.2"
         />
        <path
          d="M122,448 H166 L174,456 V484 L166,492 H122 L114,484 V456 Z"
          fill="url(#rb-mMid)"
          stroke="#7be8af"
          strokeOpacity="0.35"
         />
    
        <path d="M184,266 H432 L446,280 V452 L432,466 H184 L170,452 V280 Z" fill="url(#rb-mSide)" />
        <path
          d="M184,252 H416 L430,266 V438 L416,452 H184 L170,438 V266 Z"
          fill="url(#rb-mMid)"
          stroke="#7be8af"
          strokeOpacity="0.5"
         />
        <path
          d="M210,272 H350 L360,282 V382 L350,392 H210 L200,382 V282 Z"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.25"
         />
        <line x1="200" y1="300" x2="360" y2="300" stroke="#7be8af" strokeOpacity="0.12" />
        <line
          x1="384"
          y1="280"
          x2="384"
          y2="430"
          stroke="#7be8af"
          strokeOpacity="0.18"
          strokeWidth="2"
         />
        <line
          x1="400"
          y1="280"
          x2="400"
          y2="430"
          stroke="#7be8af"
          strokeOpacity="0.1"
          strokeWidth="2"
         />
    
        <circle cx="280" cy="332" r="56" fill="none" stroke="#7be8af" strokeOpacity="0.12" />
        <circle cx="280" cy="332" r="46" fill="none" stroke="#7be8af" strokeOpacity="0.22" />
        <circle cx="280" cy="332" r="34" fill="url(#rb-disco)" />
        <g transform="translate(280 332) scale(0.24) translate(-100 -100)" fill="#06120c">
          <polygon points="94,25 174,25 174,65 94,65 84,54 84,36" />
          <rect x="100" y="25" width="28" height="150" />
          <rect x="26" y="43" width="28" height="132" />
          <rect x="26" y="91" width="130" height="28" />
        </g>
    
        <rect
          x="272"
          y="220"
          width="56"
          height="34"
          fill="url(#rb-mSide)"
          stroke="#7be8af"
          strokeOpacity="0.25"
         />
        <line x1="272" y1="232" x2="328" y2="232" stroke="#7be8af" strokeOpacity="0.2" />
        <line x1="272" y1="244" x2="328" y2="244" stroke="#7be8af" strokeOpacity="0.2" />
    
        <path d="M238,84 H390 L404,98 V220 L390,234 H238 L224,220 V98 Z" fill="url(#rb-mSide)" />
        <path
          d="M224,70 H376 L390,84 V206 L376,220 H224 L210,206 V84 Z"
          fill="url(#rb-mMid)"
          stroke="#7be8af"
          strokeOpacity="0.5"
         />
        <rect
          x="196"
          y="120"
          width="14"
          height="40"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.3"
         />
        <rect
          x="390"
          y="120"
          width="14"
          height="40"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.3"
         />
        <rect
          x="232"
          y="104"
          width="136"
          height="58"
          fill="#06120c"
          stroke="#7be8af"
          strokeOpacity="0.3"
         />
        <rect x="250" y="120" width="38" height="24" fill="url(#rb-eye)" filter="url(#rb-glow)" />
        <rect x="312" y="120" width="38" height="24" fill="url(#rb-eye)" filter="url(#rb-glow)" />
        <line
          x1="270"
          y1="178"
          x2="270"
          y2="200"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeWidth="3"
         />
        <line
          x1="285"
          y1="178"
          x2="285"
          y2="200"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeWidth="3"
         />
        <line
          x1="300"
          y1="178"
          x2="300"
          y2="200"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeWidth="3"
         />
        <line
          x1="315"
          y1="178"
          x2="315"
          y2="200"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeWidth="3"
         />
        <line
          x1="330"
          y1="178"
          x2="330"
          y2="200"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeWidth="3"
         />
        <line x1="300" y1="70" x2="300" y2="42" stroke="#4fc98a" strokeWidth="3" />
        <circle cx="300" cy="36" r="7" fill="#7be8af" filter="url(#rb-glow)" />
    
        <path
          d="M434,262 H480 L488,270 V294 L480,302 H434 L426,294 V270 Z"
          fill="url(#rb-mLight)"
          stroke="#7be8af"
          strokeOpacity="0.45"
         />
        <polygon
          points="432,296 484,296 478,372 404,366"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.25"
         />
        <ellipse
          cx="386"
          cy="436"
          rx="100"
          ry="74"
          fill="url(#rb-mDark)"
          stroke="#7be8af"
          strokeOpacity="0.4"
         />
        <ellipse
          cx="386"
          cy="436"
          rx="86"
          ry="62"
          fill="url(#rb-mSide)"
          stroke="#7be8af"
          strokeOpacity="0.15"
         />
        <path
          d="M334,376 H438 L456,394 V472 L438,490 H334 L316,472 V394 Z"
          fill="url(#rb-mMid)"
          stroke="#7be8af"
          strokeOpacity="0.55"
         />
        <path
          d="M332,410 H440 L446,416 V426 L440,432 H332 L326,426 V416 Z"
          fill="url(#rb-mLight)"
          stroke="#06120c"
          strokeOpacity="0.6"
         />
        <path
          d="M332,436 H440 L446,442 V452 L440,458 H332 L326,452 V442 Z"
          fill="url(#rb-mLight)"
          stroke="#06120c"
          strokeOpacity="0.6"
         />
        <path
          d="M332,462 H440 L446,468 V478 L440,484 H332 L326,478 V468 Z"
          fill="url(#rb-mLight)"
          stroke="#06120c"
          strokeOpacity="0.6"
         />
        <ellipse cx="344" cy="421" rx="7" ry="5" fill="#bff5d8" opacity="0.45" />
        <ellipse cx="344" cy="447" rx="7" ry="5" fill="#bff5d8" opacity="0.45" />
        <ellipse cx="344" cy="473" rx="7" ry="5" fill="#bff5d8" opacity="0.45" />
        <path
          d="M396,362 H452 L466,376 V392 L452,404 H396 L388,392 V376 Z"
          fill="url(#rb-mLight)"
          stroke="#7be8af"
          strokeOpacity="0.5"
         />
        <polygon points="354,395 320,440 298,422 338,381" fill="url(#rb-mLight)" />
        <path
          d="M338,381 L298,422 L320,440 L354,395"
          fill="none"
          stroke="#7be8af"
          strokeOpacity="0.55"
          strokeLinejoin="round"
         />
        <line
          x1="325"
          y1="400"
          x2="337"
          y2="410"
          stroke="#06120c"
          strokeOpacity="0.45"
          strokeWidth="2"
         />
        <line
          x1="314"
          y1="413"
          x2="326"
          y2="423"
          stroke="#06120c"
          strokeOpacity="0.45"
          strokeWidth="2"
         />
        <circle
          cx="309"
          cy="431"
          r="15"
          fill="url(#rb-mLight)"
          stroke="#7be8af"
          strokeOpacity="0.55"
         />
        <circle cx="309" cy="431" r="10" fill="none" stroke="#7be8af" strokeOpacity="0.35" />
        <ellipse cx="305" cy="426" rx="5" ry="4" fill="#bff5d8" opacity="0.5" />
      </g>
    </svg>
  );
}
