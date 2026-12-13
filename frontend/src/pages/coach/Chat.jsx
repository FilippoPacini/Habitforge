import { useEffect, useRef } from "react";
import { MESSAGGI_PREDEFINITI } from "../../logic/coach.js";
import { Icona } from "../../components/riusabili/Icona.jsx";
import { useCoach, useResocontoDaHome } from "./useCoach.js";

const STATO = { pronto: "in ascolto", pensa: "sta pensando…", offline: "offline" };

// Un messaggio: del coach (a sinistra) o tuo (a destra).
function Messaggio({ messaggio: m }) {
  return (
    <li className={`msg${m.chi === "tu" ? " msg--mio" : ""}${m.errore ? " msg--errore" : ""}`}>
      <p className="msg__who">{m.chi}</p>
      <p className="msg__text">{m.testo}</p>
    </li>
  );
}

// I messaggi pronti: si mandano con un tocco.
function Suggerimenti({ onScegli, disabilitati }) {
  return (
    <ul className="chat__chips" aria-label="Messaggi pronti">
      {MESSAGGI_PREDEFINITI.map((testo) => (
        <li key={testo}>
          <button className="chat__chip" type="button" disabled={disabilitati} onClick={() => onScegli(testo)}>
            {testo}
          </button>
        </li>
      ))}
    </ul>
  );
}

// Il campo in fondo alla chat. È un <form>: Invio manda il messaggio.
function Composer({ onInvia, disabilitato }) {
  function invia(e) {
    e.preventDefault();
    const campo = e.currentTarget.elements.testo;
    if (!campo.value.trim() || disabilitato) return;
    onInvia(campo.value.trim());
    campo.value = "";
  }

  return (
    <form className="chat__composer" onSubmit={invia}>
      <input className="chat__input" name="testo" type="text" autoComplete="off" aria-label="Scrivi al coach" placeholder="Scrivi al coach…" />
      <button className="chat__send" type="submit" aria-label="Invia" disabled={disabilitato}>
        <Icona nome="invia" misura={18} />
      </button>
    </form>
  );
}

// Tiene il log sull'ultimo messaggio quando ne arriva uno nuovo.
function useScorriInFondo(quanti) {
  const ref = useRef(null);
  useEffect(() => {
    const log = ref.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [quanti]);
  return ref;
}

// La chat col coach: nessun messaggio finto, solo quelli veri della sessione.
export function Chat() {
  const coach = useCoach();
  const log = useScorriInFondo(coach.messaggi.length);
  useResocontoDaHome(coach);

  return (
    <section className="chat" aria-labelledby="chat-titolo">
      <header className="chat__head">
        <h2 className="chat__name" id="chat-titolo">
          Il coach
        </h2>
        <p className="chat__status">
          <span className="chat__dot" aria-hidden="true" />
          {STATO[coach.stato]}
        </p>
      </header>
      <ol className="chat__log" ref={log} aria-live="polite">
        {coach.messaggi.map((m) => (
          <Messaggio key={m.id} messaggio={m} />
        ))}
      </ol>
      <Suggerimenti onScegli={coach.invia} disabilitati={coach.stato !== "pronto"} />
      <Composer onInvia={coach.invia} disabilitato={coach.stato !== "pronto"} />
    </section>
  );
}
