// Le note: la sezione «Note casuali» con i suoi filtri, l'elenco di note
// (lo usa anche il modale dei blocchi) e la singola nota richiudibile.
//
// Qui lo stato è LOCALE (useState nel componente), perché non interessa a
// nessun altro: i filtri delle note casuali e «questa nota è aperta o chiusa».

import { useId, useLayoutEffect, useRef, useState } from "react";
import { useDiario } from "./useDiario.js";
import { Icona } from "../../components/riusabili/Icona.jsx";
import { etichettaData, noteCasuali } from "../../logic/diario.js";

/* --- «Note casuali»: le note fuori dai blocchi, con ordine e periodo -------- */

const ORDINI = [
  ["recenti", "Più recente"],
  ["vecchie", "Meno recente"],
];
const PERIODI = [
  ["tutto", "All time"],
  ["anno", "Solo ultimo anno"],
  ["mese", "Solo ultimo mese"],
];

export function NoteCasuali() {
  const { note } = useDiario();
  const [filtri, setFiltri] = useState({ ordine: "recenti", periodo: "tutto" });
  // filtra e ordina: in = tutte le note + i due filtri + la data di oggi;
  // out = solo le note casuali, nell'ordine scelto.
  // l'elenco NON è stato: si calcola a ogni render da note e filtri
  const elenco = noteCasuali(note, filtri, new Date());
  const cambia = (campo) => (valore) => setFiltri({ ...filtri, [campo]: valore });

  return (
    <section className="diary__section diary__section--spaced" id="note-casuali" aria-labelledby="casuali-titolo">
      <h2 className="diary__heading" id="casuali-titolo">
        Note casuali
      </h2>
      <div className="filters">
        <FiltroSelect etichetta="Ordina per" voci={ORDINI} valore={filtri.ordine} onCambia={cambia("ordine")} />
        <FiltroSelect etichetta="Periodo" voci={PERIODI} valore={filtri.periodo} onCambia={cambia("periodo")} />
      </div>
      <ElencoNote note={elenco} vuoto="Nessuna nota in questo periodo." />
    </section>
  );
}

// Un filtro: etichetta e <select> controllata (value dallo stato, onChange lo cambia).
function FiltroSelect({ etichetta, voci, valore, onCambia }) {
  return (
    <label className="filter">
      <span className="filter__label">{etichetta}</span>
      <span className="filter__field">
        <select className="filter__select" value={valore} onChange={(e) => onCambia(e.target.value)}>
          {voci.map(([v, testo]) => (
            <option key={v} value={v}>
              {testo}
            </option>
          ))}
        </select>
        <Icona nome="giu" misura={16} className="filter__chev" />
      </span>
    </label>
  );
}

/* --- un elenco di note: nella pagina e nel modale dei blocchi --------------- */

export function ElencoNote({ note, vuoto, classeVuoto = "notes__empty" }) {
  if (!note.length) return <p className={classeVuoto}>{vuoto}</p>;
  return (
    <ul className="notes">
      {note.map((n) => (
        <Nota key={n.id} nota={n} />
      ))}
    </ul>
  );
}

/* --- una nota: se è più alta di tre righe parte chiusa, con la freccetta ---- */

function Nota({ nota }) {
  const idTesto = useId();
  const { ref, ripiegabile, chiusa, alterna } = useRipiegabile(nota.testo);
  const classe = `note${ripiegabile ? " is-foldable" : ""}${ripiegabile && chiusa ? " is-folded" : ""}`;

  return (
    <li className={classe}>
      <p className="note__date">
        <time dateTime={nota.data}>{etichettaData(nota.data)}</time>
      </p>
      <p className="note__text" id={idTesto} ref={ref}>
        {nota.testo}
      </p>
      {ripiegabile && (
        <button
          className="note__fold"
          type="button"
          aria-controls={idTesto}
          aria-expanded={!chiusa}
          aria-label={chiusa ? "Mostra tutta la nota" : "Riduci la nota"}
          onClick={alterna}
        >
          <Icona nome="giu" misura={18} className="note__chev" />
        </button>
      )}
    </li>
  );
}

// «Più alta di tre righe» non si sa dall'HTML: dipende dai caratteri e dalla
// larghezza. Si misura il testo già disegnato: scrollHeight (l'altezza del
// testo intero, anche se il CSS lo ritaglia) contro tre altezze di riga.
// Si rimisura al ridimensionamento e quando arrivano i font.
// useLayoutEffect misura prima che il browser dipinga, così la nota non
// «salta». Fonte: react.dev.
const RIGHE = 3;

function useRipiegabile(testo) {
  const ref = useRef(null);
  const [ripiegabile, setRipiegabile] = useState(false);
  const [chiusa, setChiusa] = useState(true);

  useLayoutEffect(() => {
    const nodo = ref.current;
    if (!nodo) return undefined;
    function misura() {
      const stile = getComputedStyle(nodo);
      const riga = parseFloat(stile.lineHeight) || parseFloat(stile.fontSize) * 1.5;
      setRipiegabile(nodo.scrollHeight > riga * RIGHE + 2);
    }
    misura();
    document.fonts?.ready.then(misura);
    window.addEventListener("resize", misura);
    return () => window.removeEventListener("resize", misura);
  }, [testo]);

  return { ref, ripiegabile, chiusa, alterna: () => setChiusa(!chiusa) };
}
