import { useEffect, useRef, useState } from "react";
import { useMenoMovimento } from "../hooks/useMenoMovimento.js";
import { MarchioHF } from "../components/riusabili/Icona.jsx";

const ANELLI = [
  [262, 0.34],
  [310, 0.26],
  [368, 0.19],
  [436, 0.13],
  [516, 0.08],
  [590, 0.05],
];
const SCINTILLE = [
  [862, 396, 5, 0.7],
  [938, 712, 4, 0.45],
  [372, 906, 5, 0.38],
  [236, 316, 3.5, 0.5],
  [568, 338, 4, 0.75],
  [286, 648, 4, 0.55],
  [722, 972, 3.5, 0.4],
  [1024, 520, 4, 0.3],
];

// Il marchio della home con i cerchi concentrici. Un clic = un colpo di
// martello: la classe is-striking fa partire le onde (galassia.css). Per
// rifare l'animazione anche con due clic di fila la classe si toglie e si
// rimette al frame dopo. Un colpo di benvenuto parte da solo dopo 900ms.
export function Galassia() {
  const [colpo, setColpo] = useState(false);
  const menoMovimento = useMenoMovimento();
  const timer = useRef(null);

  function colpisci() {
    if (menoMovimento) return;
    setColpo(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setColpo(true)));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setColpo(false), 2000);
  }

  useEffect(() => {
    const benvenuto = setTimeout(colpisci, 900);
    return () => {
      clearTimeout(benvenuto);
      clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <svg
      className={`hero__mark${colpo ? " is-striking" : ""}`}
      viewBox="0 0 1200 1200"
      role="img"
      aria-label="Marchio HabitForge al centro di cerchi concentrici verdi, come l'onda di un colpo di martello"
      onClick={colpisci}
    >
      <defs>
        <radialGradient id="disco" cx="45%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#8CEFB8" />
          <stop offset="42%" stopColor="#4FC98A" />
          <stop offset="100%" stopColor="#176446" />
        </radialGradient>
        <radialGradient id="alone" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2E9C66" stopOpacity="0.5" />
          <stop offset="58%" stopColor="#1A6344" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#05120C" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle className="galaxy__halo" cx="600" cy="600" r="600" fill="url(#alone)" />
      <g className="galaxy__rings" fill="none" stroke="#4FD08C">
        {ANELLI.map(([r, o]) => (
          <circle key={r} cx="600" cy="600" r={r} strokeOpacity={o} strokeWidth="2" />
        ))}
      </g>
      <circle className="galaxy__ticks" cx="600" cy="600" r="212" fill="none" stroke="#49C98A" strokeOpacity="0.5" strokeWidth="13" strokeDasharray="5 18.78" />
      <circle
        className="galaxy__streak"
        cx="600"
        cy="600"
        r="238"
        fill="none"
        stroke="#7BE8AF"
        strokeOpacity="0.85"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1016 480"
        transform="rotate(-90 600 600)"
      />
      <g className="galaxy__sparks" fill="#8CEFB8">
        {SCINTILLE.map(([cx, cy, r, o]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fillOpacity={o} />
        ))}
      </g>
      {/* onde d'urto, inattive finché non batti */}
      <g className="galaxy__shocks" fill="none" stroke="#9BF0C3" strokeWidth="3">
        {[0, 1, 2].map((i) => (
          <circle key={i} className="shock" cx="600" cy="600" r="190" vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <circle className="galaxy__disc" cx="600" cy="600" r="180" fill="url(#disco)" />
      <g className="galaxy__mark" transform="translate(600 600) scale(1.5) translate(-100 -100)" fill="#06120C">
        <MarchioHF />
      </g>
    </svg>
  );
}
