import { Link, NavLink } from "react-router";
import { Icona } from "../riusabili/Icona.jsx";
import { Profilo } from "./Profilo.jsx";

const PAGINE = [
  ["/obiettivi", "I miei obiettivi"],
  ["/abitudini", "Abitudini"],
  ["/coach", "Coach"],
  ["/diario", "Diario"],
];

// I quattro link alle pagine: NavLink mette aria-current="page" da solo
// sulla pagina attiva, che è il selettore che usa il CSS originale.
function NavPagine() {
  return (
    <nav className="navpages" aria-label="Pagine">
      {PAGINE.map(([percorso, nome]) => (
        <NavLink key={percorso} className="navpage" to={percorso}>
          {nome}
        </NavLink>
      ))}
    </nav>
  );
}

// La testata della home: Community a sinistra, link e profilo a destra.
export function TestataHome() {
  return (
    <header className="band band--home">
      <div className="band__glow" aria-hidden="true" />
      <div className="band__inner shell">
        <a className="navlink" href="https://t.me/+doojYQ6kVIJmMWY0" target="_blank" rel="noopener noreferrer">
          Community
          <Icona nome="esterno" misura={14} />
        </a>
        <div className="navset">
          <NavPagine />
          <Profilo />
        </div>
      </div>
    </header>
  );
}

// La testata delle quattro pagine interne: marchio e titolo a sinistra.
export function TestataPagina({ titolo }) {
  return (
    <header className="band band--page">
      <div className="band__glow" aria-hidden="true" />
      <div className="band__inner shell">
        <div className="pagehead">
          <Link className="pagehead__brand" to="/">
            habitforge
          </Link>
          <h1 className="pagehead__title">{titolo}</h1>
        </div>
        <div className="navset">
          <NavPagine />
          <Link className="iconbtn" to="/" aria-label="Torna alla home">
            <Icona nome="casa" misura={22} />
          </Link>
          <Profilo />
        </div>
      </div>
    </header>
  );
}
