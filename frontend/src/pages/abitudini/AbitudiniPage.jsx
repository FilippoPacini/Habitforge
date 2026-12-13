import { useState } from "react";
import { Pagina } from "../../components/layout/Pagina.jsx";
import { Attesa } from "../../components/layout/Attesa.jsx";
import { TaskOggi } from "../../components/riusabili/TaskOggi/TaskOggi.jsx";
import { useData } from "../../hooks/useData.js";
import { Costanza } from "./Costanza.jsx";
import { MieAbitudini } from "./MieAbitudini.jsx";
import { CreaAbitudine } from "./CreaAbitudine.jsx";

export function AbitudiniPage() {
  const { pronto } = useData();
  const [creaAperto, setCreaAperto] = useState(false);
  // l'abitudine appena creata: l'elenco passa al filtro che la mostra
  const [appenaCreata, setAppenaCreata] = useState(null);

  return (
    <Pagina titolo="Abitudini" classeBody="page--abitudini" classeMain="abitudini">
      <div className="abitudini__azioni">
        <TaskOggi etichetta="Cosa hai fatto oggi?" />
        <button className="btn btn--solid" type="button" aria-haspopup="dialog" onClick={() => setCreaAperto(true)}>
          Crea abitudine
        </button>
      </div>
      {pronto ? (
        <>
          <Costanza />
          <MieAbitudini appenaCreata={appenaCreata} />
        </>
      ) : (
        <Attesa testo="Carico le tue abitudini…" />
      )}
      <CreaAbitudine aperto={creaAperto} onChiudi={() => setCreaAperto(false)} onCreata={setAppenaCreata} />
    </Pagina>
  );
}
