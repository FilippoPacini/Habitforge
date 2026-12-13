import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { IconaProfilo } from "../riusabili/Icona.jsx";
import { InfoUtente } from "./InfoUtente.jsx";

// L'icona dell'utente: un clic apre, nella pagina, un pannello con le
// informazioni di base sull'accesso. Si chiude con Esc o cliccando fuori.
export function Profilo() {
  const { utente } = useAuth();
  const [aperto, setAperto] = useState(false);
  const id = useId();
  const contenitore = useRef(null);

  useEffect(() => {
    if (!aperto) return undefined;
    const fuori = (e) => !contenitore.current?.contains(e.target) && setAperto(false);
    const esc = (e) => e.key === "Escape" && setAperto(false);
    document.addEventListener("click", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);

  return (
    <div className="profilo" ref={contenitore}>
      <button
        className="iconbtn iconbtn--ring"
        type="button"
        aria-label="Il tuo profilo"
        aria-expanded={aperto}
        aria-controls={id}
        onClick={() => setAperto(!aperto)}
      >
        <IconaProfilo />
      </button>
      <section className="profilo__pannello" id={id} hidden={!aperto} aria-label="Il tuo account">
        {aperto && utente && <InfoUtente utente={utente} />}
      </section>
    </div>
  );
}
