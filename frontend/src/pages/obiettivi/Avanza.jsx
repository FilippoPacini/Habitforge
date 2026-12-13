import { useEffect, useId, useRef, useState } from "react";
import { Tendina } from "../../components/riusabili/Campi.jsx";
import { useData } from "../../hooks/useData.js";
import { abitudiniCollegabili, aggiungiParte, completo, impostaConto, parti, piuUno } from "../../logic/obiettivi.js";
import { oggiChiave } from "../../logic/date.js";
import { nuovoId } from "../../logic/id.js";

// «Avanza», fermo in fondo al dettaglio di un obiettivo: il menù si apre
// verso l'alto e, a seconda della voce scelta, mostra uno dei tre riquadri.

// Le azioni: ognuna calcola la patch con logic/obiettivi.js, la scrive, e
// lascia una riga di esito.
function useAvanza(obiettivo, scelto) {
  const { abitudini, completamenti, modificaObiettivo } = useData();
  const [box, setBox] = useState(null); // null | "manuale" | "sotto" | "collega"
  const [esito, setEsito] = useState("");
  const collegabili = abitudiniCollegabili(obiettivo, abitudini);

  function applica(patch, fatto, seNiente = "Niente da cambiare.") {
    if (!patch) return setEsito(seNiente);
    modificaObiettivo(obiettivo, patch);
    setBox(null);
    setEsito(completo({ ...obiettivo, ...patch }, completamenti) ? "Obiettivo completato!" : fatto);
  }

  return {
    box,
    esito,
    collegabili,
    scegli(voce) {
      setEsito("");
      if (voce === "piu-uno") applica(piuUno(obiettivo, scelto, completamenti), "+1 fatto.");
      else setBox(voce);
    },
    salvaConto: (valore) => applica(impostaConto(obiettivo, scelto, valore, completamenti), "Salvato."),
    aggiungiSotto: (nome, target) =>
      applica(
        aggiungiParte(obiettivo, { nome, target }, oggiChiave(), nuovoId, completamenti),
        "Sotto-obiettivo aggiunto.",
        "Scrivi un nome e quante volte (almeno 1).",
      ),
    collega(idAbitudine, target) {
      const a = abitudini.find((x) => x.id === idAbitudine);
      if (!a) return setEsito("Scegli un'abitudine.");
      applica(
        aggiungiParte(obiettivo, { nome: a.nome, target, abitudine: a.id }, oggiChiave(), nuovoId, completamenti),
        `Collegata: «${a.nome}» conta da oggi.`,
        "Scrivi quante volte conta (almeno 1).",
      );
    },
  };
}

// I tre riquadri sono form veri: Invio conferma.
function leggi(e) {
  e.preventDefault();
  return new FormData(e.currentTarget);
}

function BoxConto({ parte, onSalva }) {
  return (
    <form className="avanza__campo" onSubmit={(e) => onSalva(leggi(e).get("valore"))}>
      <label className="campo__label" htmlFor="avanza-valore">
        Quante volte fatto (su {parte.target})
      </label>
      <div className="avanza__controlli">
        <input className="campo__input avanza__numero" id="avanza-valore" name="valore" type="number" min="0" max={parte.target} defaultValue={parte.fatti || 0} autoFocus />
        <button className="btn btn--ghost avanza__ok" type="submit">
          Salva
        </button>
      </div>
    </form>
  );
}

function BoxSotto({ onAggiungi }) {
  function invia(e) {
    const dati = leggi(e);
    onAggiungi(dati.get("nome"), dati.get("target"));
  }
  return (
    <form className="avanza__campo" onSubmit={invia}>
      <label className="campo__label" htmlFor="avanza-sotto-nome">
        Nuovo sotto-obiettivo e quante volte
      </label>
      <div className="avanza__controlli">
        <input className="campo__input avanza__select" id="avanza-sotto-nome" name="nome" type="text" autoComplete="off" placeholder="Sotto-obiettivo" autoFocus />
        <label className="visually-hidden" htmlFor="avanza-sotto-volte">
          Quante volte
        </label>
        <input className="campo__input avanza__numero" id="avanza-sotto-volte" name="target" type="number" min="1" placeholder="Volte" />
        <button className="btn btn--ghost avanza__ok" type="submit">
          Aggiungi
        </button>
      </div>
    </form>
  );
}

function BoxCollega({ abitudini, onCollega }) {
  function invia(e) {
    const dati = leggi(e);
    onCollega(dati.get("abitudine"), dati.get("target"));
  }
  return (
    <form className="avanza__campo" onSubmit={invia}>
      <label className="campo__label" htmlFor="avanza-abitudine">
        Abitudine da collegare e quante volte conta
      </label>
      <div className="avanza__controlli">
        <Tendina className="avanza__select" id="avanza-abitudine" name="abitudine">
          {abitudini.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
        </Tendina>
        <label className="visually-hidden" htmlFor="avanza-volte">
          Quante volte conta
        </label>
        <input className="campo__input avanza__numero" id="avanza-volte" name="target" type="number" min="1" defaultValue="10" />
        <button className="btn btn--ghost avanza__ok" type="submit">
          Collega
        </button>
      </div>
    </form>
  );
}

export function Avanza({ obiettivo, scelto }) {
  const a = useAvanza(obiettivo, scelto);
  const manuale = scelto !== undefined;
  const parte = parti(obiettivo).find((p) => p.id === scelto);

  // --- il menù «Avanza», scritto qui per intero: si chiude scegliendo una
  // voce, cliccando fuori o con Esc, e le frecce scorrono le voci.
  const [aperto, setAperto] = useState(false);
  const idMenu = useId(); // id unico per l'aria-controls del bottone
  const contenitore = useRef(null);
  const bottone = useRef(null);

  // Solo mentre il menù è aperto: il focus va sulla prima voce utile e un
  // clic fuori lo chiude. Il cleanup stacca l'ascoltatore.
  useEffect(() => {
    if (!aperto) return undefined;
    contenitore.current.querySelector('[role="menuitem"]:not([disabled])')?.focus();
    const fuori = (e) => !contenitore.current?.contains(e.target) && setAperto(false);
    document.addEventListener("click", fuori);
    return () => document.removeEventListener("click", fuori);
  }, [aperto]);

  function suTasto(e) {
    if (!aperto) return;
    if (e.key === "Escape") {
      // il menù si chiude prima del popup del dettaglio (vedi useModale)
      setAperto(false);
      bottone.current.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const lista = [...contenitore.current.querySelectorAll('[role="menuitem"]:not([disabled])')];
      const i = lista.indexOf(document.activeElement);
      const passo = e.key === "ArrowDown" ? 1 : -1;
      lista[(i + passo + lista.length) % lista.length]?.focus();
    }
  }

  // scegliere = chiudere il menù e lasciar fare a useAvanza
  function scegli(voce) {
    setAperto(false);
    a.scegli(voce);
  }

  return (
    <>
      <div className="avanza__riga" ref={contenitore} onKeyDown={suTasto}>
        <button
          ref={bottone}
          className="btn btn--ghost avanza__trigger"
          type="button"
          aria-haspopup="true"
          aria-expanded={aperto}
          aria-controls={idMenu}
          onClick={() => setAperto(!aperto)}
        >
          Avanza
        </button>
        {/* la classe .addnote__menu non è solo estetica: useModale la cerca
            per far chiudere a Esc prima il menù e non il popup che lo
            contiene (hooks/useModale.js). Va tenuta. */}
        <div className="addnote__menu avanza__menu" id={idMenu} role="menu" aria-label="Come avanzare" hidden={!aperto}>
          <button className="addnote__item" type="button" role="menuitem" disabled={!manuale} onClick={() => scegli("manuale")}>
            Manualmente
          </button>
          <button className="addnote__item" type="button" role="menuitem" disabled={!manuale} onClick={() => scegli("piu-uno")}>
            +1
          </button>
          <button className="addnote__item" type="button" role="menuitem" onClick={() => scegli("sotto")}>
            Aggiungi un sotto-obiettivo
          </button>
          <button className="addnote__item" type="button" role="menuitem" disabled={!a.collegabili.length} onClick={() => scegli("collega")}>
            Collega ad una abitudine
          </button>
        </div>
      </div>
      {a.box === "manuale" && parte && <BoxConto key={scelto ?? "barra"} parte={parte} onSalva={a.salvaConto} />}
      {a.box === "sotto" && <BoxSotto onAggiungi={a.aggiungiSotto} />}
      {a.box === "collega" && <BoxCollega abitudini={a.collegabili} onCollega={a.collega} />}
      <p className="avanza__esito" aria-live="polite">
        {a.esito}
      </p>
    </>
  );
}
