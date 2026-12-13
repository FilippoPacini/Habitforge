import { CELLA, MONETA, PASSO } from "../logic/griglia.js";
import { MarchioHF } from "../components/riusabili/Icona.jsx";

// La sequenza del lancio la decide useMoneta.js; qui solo il disegno.
// La moneta e le onde, posizionate dentro .heatmap__grid (position: relative).
export function MonetaInVolo({ lancio }) {
  if (!lancio) return null;
  const x = lancio.colonna * PASSO;
  const y = lancio.riga * PASSO;

  return (
    <>
      {lancio.fase !== "onde" && (
        <div key={lancio.run} className="coin" aria-hidden="true" style={{ left: x + CELLA / 2 - MONETA / 2, top: y + CELLA - MONETA }}>
          <div className="coin__fly">
            <div className="coin__spin">
              <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
                <defs>
                  <radialGradient id="hm-coin-oro" cx="42%" cy="36%" r="70%">
                    <stop className="coin__stop1" offset="0%" />
                    <stop className="coin__stop2" offset="45%" />
                    <stop className="coin__stop3" offset="100%" />
                  </radialGradient>
                </defs>
                <circle className="coin__disc" cx="100" cy="100" r="98" fill="url(#hm-coin-oro)" strokeWidth="2" />
                <circle className="coin__rim" cx="100" cy="100" r="86" fill="none" strokeWidth="5" strokeDasharray="2 8" />
                <g className="coin__mark" transform="translate(100 100) scale(0.8) translate(-100 -100)">
                  <MarchioHF />
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}
      {lancio.fase !== "volo" &&
        [0, 1].map((i) => (
          <span key={`${lancio.run}-${i}`} className={`shock-sq${i ? " shock-sq--2" : ""}`} aria-hidden="true" style={{ left: x, top: y }} />
        ))}
    </>
  );
}
