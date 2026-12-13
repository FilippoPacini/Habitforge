// La pagina del Diario. Com'è fatta, dall'alto:
//
//   <DiarioProvider>                 tutto lo stato (DiarioProvider.jsx)
//     <Pagina titolo="Diario">       testata + <main>
//       <ContenutoDiario>            decide cosa mostrare, leggendo lo stato
//         <AggiungiNota/>            il bottone «+ Aggiungi una nota» e il suo menù
//         <Blocchi/>                 la griglia dei blocchi        (Blocchi.jsx)
//         <Ancora/>                  il link fisso «note casuali»
//         <NoteCasuali/>             le note fuori dai blocchi     (Note.jsx)
//         <ModaleBlocchi/>           solo se un blocco è aperto    (Blocchi.jsx)
//         <FormDiario/>              solo se un form è aperto      (FormDiario.jsx)

import { useEffect, useId, useRef, useState } from "react";
import { Pagina } from "../../components/layout/Pagina.jsx";
import { Attesa } from "../../components/layout/Attesa.jsx";
import { DiarioProvider } from "./DiarioProvider.jsx";
import { useDiario } from "./useDiario.js";
import { Blocchi, ModaleBlocchi } from "./Blocchi.jsx";
import { NoteCasuali } from "./Note.jsx";
import { FormDiario } from "./FormDiario.jsx";

export function DiarioPage() {
  return (
    <DiarioProvider>
      <Pagina titolo="Diario" classeBody="page--diario" classeMain="diary">
        <ContenutoDiario />
      </Pagina>
    </DiarioProvider>
  );
}

// Sta DENTRO il provider, quindi può leggere lo stato con useDiario().
// Tutto il rendering condizionale della pagina è qui.
function ContenutoDiario() {
  const { pronto, pila, formAperto } = useDiario();
  return (
    <>
      <section className="diary__section" aria-label="Aggiungi una nota">
        <AggiungiNota />
      </section>
      {pronto ? (
        <>
          <Blocchi />
          <Ancora />
          <NoteCasuali />
        </>
      ) : (
        <Attesa testo="Carico il diario…" />
      )}
      {pila.length > 0 && <ModaleBlocchi />}
      {formAperto && <FormDiario />}
    </>
  );
}

/* --- «+ Aggiungi una nota»: un bottone e il suo menù di tre voci -----------
   Il menù è scritto qui per intero: si chiude scegliendo una voce, cliccando
   fuori o con Esc, e le frecce scorrono le voci.
   Scegliere una voce chiama apriForm("nota" | "blocco" | "casuale"):
   formAperto cambia nel provider e ContenutoDiario mostra <FormDiario/>.   */

function AggiungiNota() {
  const { apriForm } = useDiario();
  const [aperto, setAperto] = useState(false);
  const idMenu = useId(); // id unico per l'aria-controls del bottone
  const contenitore = useRef(null);
  const bottone = useRef(null);

  // Solo mentre il menù è aperto: il focus va sulla prima voce e un clic
  // fuori lo chiude. Il cleanup stacca l'ascoltatore.
  useEffect(() => {
    if (!aperto) return undefined;
    contenitore.current.querySelector('[role="menuitem"]')?.focus();
    const fuori = (e) => !contenitore.current?.contains(e.target) && setAperto(false);
    document.addEventListener("click", fuori);
    return () => document.removeEventListener("click", fuori);
  }, [aperto]);

  function suTasto(e) {
    if (!aperto) return;
    if (e.key === "Escape") {
      setAperto(false);
      bottone.current.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const lista = [...contenitore.current.querySelectorAll('[role="menuitem"]')];
      const i = lista.indexOf(document.activeElement);
      const passo = e.key === "ArrowDown" ? 1 : -1;
      lista[(i + passo + lista.length) % lista.length]?.focus();
    }
  }

  // scegliere = chiudere il menù e dire al provider quale form aprire
  function scegli(tipo) {
    setAperto(false);
    apriForm(tipo);
  }

  return (
    <div className="addnote" ref={contenitore} onKeyDown={suTasto}>
      <button
        ref={bottone}
        className="addnote__trigger"
        type="button"
        aria-haspopup="true"
        aria-expanded={aperto}
        aria-controls={idMenu}
        onClick={() => setAperto(!aperto)}
      >
        <span className="addnote__plus" aria-hidden="true">
          +
        </span>
        <span className="addnote__label">Aggiungi una nota</span>
      </button>
      <div className="addnote__menu" id={idMenu} role="menu" aria-label="Dove aggiungere la nota" hidden={!aperto}>
        <button className="addnote__item" type="button" role="menuitem" onClick={() => scegli("nota")}>
          Seleziona un blocco note esistente
        </button>
        <button className="addnote__item" type="button" role="menuitem" onClick={() => scegli("blocco")}>
          Crea un nuovo blocco note
        </button>
        <button className="addnote__item" type="button" role="menuitem" onClick={() => scegli("casuale")}>
          Aggiungi alle note casuali
        </button>
      </div>
    </div>
  );
}

/* --- l'ancora fissa «note casuali» ------------------------------------------
   Sfuma quando la sezione entra nel viewport. IntersectionObserver: fonte
   MDN. Il cleanup dell'effetto lo scollega.
   Il suo stato (nascosta sì/no) non interessa a nessun altro: resta qui.   */

function Ancora() {
  const [nascosta, setNascosta] = useState(false);

  useEffect(() => {
    const sezione = document.getElementById("note-casuali");
    if (!sezione || !("IntersectionObserver" in window)) return undefined;
    const osservatore = new IntersectionObserver(([voce]) => setNascosta(voce.isIntersecting), {
      rootMargin: "0px 0px -25% 0px",
    });
    osservatore.observe(sezione);
    return () => osservatore.disconnect();
  }, []);

  return (
    <div className={`jump${nascosta ? " is-hidden" : ""}`}>
      <a className="jump__link" href="#note-casuali">
        note casuali
      </a>
    </div>
  );
}
