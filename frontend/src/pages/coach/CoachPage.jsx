import { Pagina } from "../../components/layout/Pagina.jsx";
import { Robot } from "./Robot.jsx";
import { Chat } from "./Chat.jsx";

// Il poster «I WANT YOU TO FORGE». Le due cornici sfalsate sono decorazione
// pura (aria-hidden); le parole stanno nel figcaption.
function Poster() {
  return (
    <figure className="poster">
      <div className="poster__frame poster__frame--soft" aria-hidden="true" />
      <div className="poster__frame poster__frame--hard" aria-hidden="true" />
      <div className="poster__inner">
        <div className="poster__row">
          <span className="poster__mark">habitforge &middot; coach</span>
          <span className="poster__kicker">avviso di arruolamento</span>
        </div>
        <div className="poster__stage">
          <div className="poster__robot">
            <Robot />
          </div>
        </div>
        <figcaption className="poster__title">
          <span className="poster__line">I WANT YOU</span>
          <span className="poster__line poster__line--verde">TO FORGE</span>
        </figcaption>
      </div>
    </figure>
  );
}

// Due colonne: il poster a sinistra, la chat col coach a destra.
export function CoachPage() {
  return (
    <Pagina titolo="Coach" classeBody="page--coach" classeMain="coach">
      <div className="coach__grid">
        <Poster />
        <Chat />
      </div>
    </Pagina>
  );
}
