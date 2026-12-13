import { useState } from "react";
import { useData } from "../../hooks/useData.js";
import { STATO_LABEL, etichettaGiorni, filtra, statoAbitudine } from "../../logic/abitudini.js";
import { dataBreve, daChiave, oggiChiave } from "../../logic/date.js";
import { collegamentiDi } from "../../logic/obiettivi.js";
import { Filtri } from "../../components/riusabili/Filtri.jsx";

// «Le mie abitudini»: i quattro filtri e l'elenco delle schede.

const FILTRI = [
  ["attive", "Attive"],
  ["in-pausa", "In pausa"],
  ["future", "Future"],
  ["tutte", "Tutte"],
];
const FILTRO_DI_STATO = { attiva: "attive", "in-pausa": "in-pausa", futura: "future" };

// Una scheda. Le abitudini non si modificano: si mettono in pausa, si
// riprendono, si eliminano.
function SchedaAbitudine({ abitudine: a, conStato }) {
  const { obiettivi, pausaAbitudine, eliminaAbitudine } = useData();
  const stato = statoAbitudine(a, oggiChiave());
  const collegamenti = collegamentiDi(obiettivi, a.id);

  function elimina() {
    const avviso = collegamenti.length
      ? "\n\nGli obiettivi collegati tengono il conto fatto finora, ma non avanzeranno più da soli."
      : "";
    if (window.confirm(`Eliminare «${a.nome}»? Non è reversibile.${avviso}`)) eliminaAbitudine(a.id);
  }

  return (
    <li className="abitudine">
      {conStato && <p className="abitudine__stato">{STATO_LABEL[stato]}</p>}
      <h3 className="abitudine__nome">{a.nome}</h3>
      <p className="abitudine__giorni">{etichettaGiorni(a.giorni)}</p>
      {stato === "futura" && (
        <p className="abitudine__inizio">
          Comincia il <time dateTime={a.inizio}>{dataBreve(daChiave(a.inizio))}</time>
        </p>
      )}
      {collegamenti.map((c) => (
        <p className="abitudine__sotto" key={`${c.obiettivo}-${c.sotto}`}>
          <span aria-hidden="true">→ </span>
          <span className="visually-hidden">Conta per </span>
          {c.sotto} · {c.obiettivo}
        </p>
      ))}
      <div className="abitudine__azioni">
        <button className="abitudine__azione" type="button" onClick={() => pausaAbitudine(a.id, !a.inPausa)}>
          {a.inPausa ? "Riprendi" : "Metti in pausa"}
        </button>
        <button className="abitudine__azione" type="button" onClick={elimina}>
          Elimina
        </button>
      </div>
    </li>
  );
}

export function MieAbitudini({ appenaCreata }) {
  const { abitudini } = useData();
  const [scelto, setScelto] = useState("attive");
  const [ultimaVista, setUltimaVista] = useState(null);
  const oggiK = oggiChiave();

  // l'abitudine appena creata si deve vedere: se il filtro scelto non la fa
  // passare, si passa al filtro del suo stato (aggiornare lo stato durante il
  // render quando cambia una prop: pattern di react.dev, «You Might Not Need
  // an Effect»)
  if (appenaCreata && appenaCreata !== ultimaVista) {
    setUltimaVista(appenaCreata);
    if (!filtra([appenaCreata], scelto, oggiK).length) setScelto(FILTRO_DI_STATO[statoAbitudine(appenaCreata, oggiK)]);
  }

  const elenco = [...filtra(abitudini, scelto, oggiK)].sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <section className="mie-abitudini" id="mie-abitudini" aria-labelledby="mie-abitudini-titolo">
      <h2 className="diary__heading" id="mie-abitudini-titolo">
        Le mie abitudini
      </h2>
      <Filtri voci={FILTRI} scelto={scelto} onScegli={setScelto} etichetta="Filtra le abitudini" />
      {elenco.length ? (
        <ul className="mie-abitudini__lista">
          {elenco.map((a) => (
            <SchedaAbitudine key={a.id} abitudine={a} conStato={scelto === "tutte"} />
          ))}
        </ul>
      ) : (
        <p className="notes__empty">Nessuna abitudine qui.</p>
      )}
    </section>
  );
}
