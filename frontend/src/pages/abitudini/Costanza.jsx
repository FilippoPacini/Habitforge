import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useData } from "../../hooks/useData.js";
import { chiave } from "../../logic/date.js";
import { dettaglio, griglia } from "../../logic/griglia.js";
import { Icona } from "../../components/riusabili/Icona.jsx";
import { MonetaInVolo } from "../../animations/Moneta.jsx";
import { classeOro, useMoneta } from "../../animations/useMoneta.js";
import { OroLuccichio } from "../../animations/OroLuccichio.jsx";

// La sezione «Costanza»: la griglia di sei mesi, la sua legenda e la riga di
// dettaglio sotto. La griglia vera (quali caselle, di che livello) la calcola
// logic/griglia.js: qui c'è solo il disegno.

const GIORNI_LABEL = ["Lun", "", "Mer", "", "Ven", "", ""];

// Una casella. Quelle d'oro sono SEMPRE <button>: ognuna, cliccata, fa
// saltare e girare la moneta (nell'app originale non partiva su tutte).
function Casella({ giorno, lancio, onLancia, onGuarda }) {
  if (giorno.fuori) return <span className="hm-cell lv-out" />;
  const guarda = () => onGuarda(giorno);

  if (!giorno.oro) {
    return <span className={`hm-cell lv-${giorno.livello}`} onMouseEnter={guarda} />;
  }
  return (
    <button
      type="button"
      className={classeOro(giorno, lancio)}
      aria-label={`${dettaglio(giorno)}. Rivedi il colpo`}
      onMouseEnter={guarda}
      onFocus={guarda}
      onClick={() => onLancia(giorno)}
    >
      <OroLuccichio />
    </button>
  );
}

function Legenda() {
  return (
    <ul className="legenda">
      <li className="legenda__voce">
        Meno
        {["0", "1", "2", "3", "4"].map((lv) => (
          <span key={lv} className={`hm-cell lv-${lv} legenda__swatch`} aria-hidden="true" />
        ))}
        Più
      </li>
      <li className="legenda__voce">
        <span className="hm-cell lv-none legenda__swatch" aria-hidden="true" />
        Riposo
      </li>
      <li className="legenda__voce">
        <span className="legenda__swatch legenda__oro" aria-hidden="true" />
        Obiettivo raggiunto
      </li>
    </ul>
  );
}

function Heatmap({ griglia: g, suDettaglio }) {
  const { appenaCompletato } = useData();
  const { lancio, lancia } = useMoneta();
  const contenitore = useRef(null);
  const giorni = g.settimane.flatMap((s) => s.giorni).filter((x) => !x.fuori);
  const ultimo = giorni[giorni.length - 1];
  const oggiOro = giorni.find((x) => x.data === chiave(new Date()) && x.oro);

  // a riposo, la riga sotto la griglia parla dell'ultimo giorno visibile
  const aRiposo = () => suDettaglio(ultimo ? dettaglio(ultimo) : "");
  useEffect(aRiposo, [g]); // eslint-disable-line react-hooks/exhaustive-deps

  // in fondo a destra c'è il presente: lo si fa vedere subito anche quando
  // la griglia scorre (schermi stretti)
  useLayoutEffect(() => {
    contenitore.current.scrollLeft = contenitore.current.scrollWidth;
  }, [g.inizio]);

  // un obiettivo completato oggi: la moneta ci cade sopra da sola, sia
  // all'apertura della pagina sia appena lo completi
  const idOggi = oggiOro?.data;
  useEffect(() => {
    if (!idOggi) return undefined;
    const t = setTimeout(() => lancia(oggiOro), 900);
    return () => clearTimeout(t);
  }, [idOggi, appenaCompletato?.quando]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="heatmap" ref={contenitore} onMouseLeave={aRiposo} onBlur={aRiposo}>
      <div className="heatmap__wrap">
        <div className="heatmap__days" aria-hidden="true">
          {GIORNI_LABEL.map((l, i) => (
            <span key={i} className="heatmap__day">
              {l}
            </span>
          ))}
        </div>
        <div className="heatmap__body">
          <div className="heatmap__months" aria-hidden="true">
            {g.settimane.map((s, i) => (
              <span key={i} className="heatmap__month">
                {s.mese}
              </span>
            ))}
          </div>
          <div className="heatmap__grid">
            {g.settimane.map((s, i) => (
              <div key={i} className="heatmap__week">
                {s.giorni.map((x) => (
                  <Casella key={x.data} giorno={x} lancio={lancio} onLancia={lancia} onGuarda={(y) => suDettaglio(dettaglio(y))} />
                ))}
              </div>
            ))}
            <MonetaInVolo lancio={lancio} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Sei mesi per volta, con i due bottoni per andare indietro e tornare avanti.
export function Costanza() {
  const { abitudini, completamenti, obiettivi } = useData();
  const [offset, setOffset] = useState(0);
  const [dettaglioGiorno, setDettaglioGiorno] = useState("");

  const g = useMemo(() => griglia(new Date(), offset, { abitudini, completamenti, obiettivi }), [offset, abitudini, completamenti, obiettivi]);

  return (
    <section className="costanza" id="costanza" aria-label="Costanza">
      <div className="costanza__head">
        <div className="costanza__periodo">
          <p className="costanza__label">Periodo</p>
          <p className="costanza__date">{g.etichetta}</p>
        </div>
        <div className="costanza__nav">
          <button className="hf-period" type="button" onClick={() => setOffset(offset + 1)}>
            <Icona nome="sinistra" misura={16} />6 mesi prima
          </button>
          <button className="hf-period" type="button" disabled={offset === 0} onClick={() => setOffset(offset - 1)}>
            6 mesi dopo
            <Icona nome="destra" misura={16} />
          </button>
        </div>
      </div>
      <figure className="costanza__figure">
        <Heatmap griglia={g} suDettaglio={setDettaglioGiorno} />
        <figcaption className="costanza__caption">
          <p className="costanza__detail" aria-live="polite">
            {dettaglioGiorno}
          </p>
          <Legenda />
        </figcaption>
      </figure>
    </section>
  );
}
