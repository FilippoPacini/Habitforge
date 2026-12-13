import { useState } from "react";
import { useSearchParams } from "react-router";
import { Pagina } from "../../components/layout/Pagina.jsx";
import { Attesa } from "../../components/layout/Attesa.jsx";
import { Icona } from "../../components/riusabili/Icona.jsx";
import { useData } from "../../hooks/useData.js";
import { dividi, percentuale } from "../../logic/obiettivi.js";
import { dataLunga } from "../../logic/date.js";
import { OroLuccichio } from "../../animations/OroLuccichio.jsx";
import { NuovoObiettivo } from "./FormObiettivo.jsx";
import { DettaglioObiettivo } from "./DettaglioObiettivo.jsx";

// La board degli obiettivi: due colonne di card, il (+) per crearne uno e i
// due popup (creazione e dettaglio).

// La card: rossa con la barra se è in corso, d'oro con la data se è
// completata. `nuovo`: appena completata, entra con il rimbalzo.
function CardObiettivo({ obiettivo: o, nuovo, onApri }) {
  const { completamenti } = useData();
  const fatto = Boolean(o.completatoIl);
  const pc = percentuale(o, completamenti);
  const classe = `goal ${fatto ? "goal--oro" : "goal--rosso"}${nuovo ? " goal--nuovo" : ""}`;

  return (
    <button className={classe} type="button" aria-haspopup="dialog" onClick={() => onApri(o.id)}>
      {fatto && <OroLuccichio />}
      <span className="goal__nome">{o.nome}</span>
      {o.nota && <span className="goal__nota">{o.nota}</span>}
      {fatto ? (
        <span className="goal__data">
          Completato il <time dateTime={o.completatoIl}>{dataLunga(o.completatoIl)}</time>
        </span>
      ) : (
        <span className="goal__meta">
          <span className="goal__bar" aria-hidden="true">
            <span className="goal__fill" style={{ width: `${pc}%` }} />
          </span>
          <span className="goal__pc">{pc}%</span>
        </span>
      )}
    </button>
  );
}

// Una colonna: «In corso» (card rosse) o «Completati» (card d'oro).
// children: quello che va accanto al titolo (il «+» di «In corso»).
function Colonna({ id, titolo, obiettivi, vuoto, onApri, appena, children }) {
  const Testa = children ? "header" : "div";
  return (
    <section className="board__col" id={`obiettivi-${id}`} aria-labelledby={`${id}-titolo`}>
      <Testa className={children ? "board__head" : undefined}>
        <h2 className="diary__heading board__title" id={`${id}-titolo`}>
          {titolo}
        </h2>
        {children}
      </Testa>
      <ul className="board__list">
        {obiettivi.map((o) => (
          <li className="board__item" key={o.id}>
            <CardObiettivo obiettivo={o} nuovo={o.id === appena} onApri={onApri} />
          </li>
        ))}
        {!obiettivi.length && <li className="board__empty">{vuoto}</li>}
      </ul>
    </section>
  );
}

export function ObiettiviPage() {
  const { pronto, obiettivi, appenaCompletato } = useData();
  // /obiettivi?nuovo: ci porta la home, e il popup si apre da solo
  const [parametri, setParametri] = useSearchParams();
  const [nuovoAperto, setNuovoAperto] = useState(false);
  const [aperto, setAperto] = useState(null); // id dell'obiettivo nel dettaglio
  const { inCorso, completati } = dividi(obiettivi);
  const dettaglio = obiettivi.find((o) => o.id === aperto);

  function chiudiNuovo() {
    setNuovoAperto(false);
    if (parametri.has("nuovo")) setParametri({}, { replace: true });
  }

  if (!pronto) {
    return (
      <Pagina titolo="Obiettivi" classeBody="page--obiettivi" classeMain="shell obiettivi">
        <Attesa testo="Carico i tuoi obiettivi…" />
      </Pagina>
    );
  }

  return (
    <Pagina titolo="Obiettivi" classeBody="page--obiettivi" classeMain="shell obiettivi">
      <div className="board">
        <Colonna id="in-corso" titolo="In corso" obiettivi={inCorso} vuoto="Nessun obiettivo in corso." onApri={setAperto}>
          <button
            className="iconbtn iconbtn--ring board__plus"
            type="button"
            aria-label="Nuovo obiettivo"
            aria-haspopup="dialog"
            onClick={() => setNuovoAperto(true)}
          >
            <Icona nome="piu" misura={20} />
          </button>
        </Colonna>
        <Colonna
          id="completati"
          titolo="Completati"
          obiettivi={completati}
          vuoto="Ancora nessun obiettivo completato."
          onApri={setAperto}
          appena={appenaCompletato?.id}
        />
      </div>
      <NuovoObiettivo aperto={nuovoAperto || parametri.has("nuovo")} onChiudi={chiudiNuovo} />
      {dettaglio && <DettaglioObiettivo key={dettaglio.id} obiettivo={dettaglio} onChiudi={() => setAperto(null)} />}
    </Pagina>
  );
}
