import { Link } from "react-router";
import { TestataHome } from "../../components/layout/Testata.jsx";
import { TaskOggi } from "../../components/riusabili/TaskOggi/TaskOggi.jsx";
import { Icona } from "../../components/riusabili/Icona.jsx";
import { Galassia } from "../../animations/Galassia.jsx";

// La home: il titolo del marchio e le tre azioni rapide.

// "Forgiati. Inizia da semplici abitudini": la F è quella del marchio,
// disegnata (aria-hidden); la lettera vera è lo <span> invisibile accanto,
// così chi legge con la voce sente la parola intera (design.md §4).
function TitoloForgiati() {
  return (
    <h1 className="hero__title">
      <span className="hero__word">
        <svg className="hero__f" viewBox="84 25 96 185" aria-hidden="true" focusable="false">
          <polygon points="94,25 287,25 287,65 94,65 84,54 84,36" />
          <rect x="100" y="25" width="40" height="185" />
          <rect x="100" y="110" width="80" height="40" />
        </svg>
        <span className="visually-hidden">F</span>orgiati.
      </span>{" "}
      Inizia da semplici abitudini
    </h1>
  );
}

// Tre azioni: due affiancate e sotto, larga quanto le due, quella del coach.
// La tendina dei task di oggi si apre fra le due righe, nel flusso.
function AzioniHome() {
  return (
    <div className="hero__actions">
      <Link className="btn btn--solid" to="/obiettivi?nuovo">
        Crea un nuovo obiettivo
      </Link>
      <TaskOggi etichetta="Spunta i tuoi task di oggi" />
      <Link className="btn btn--ghost hero__wide" to="/coach?chiedi=resoconto">
        Chiedi il resoconto settimanale al coach
        <Icona nome="esterno" misura={14} />
      </Link>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <TestataHome />
      <main>
        <section className="hero">
          <Galassia />
          <p className="hero__eyebrow">costruisci.</p>
          <TitoloForgiati />
          <AzioniHome />
        </section>
      </main>
    </>
  );
}
