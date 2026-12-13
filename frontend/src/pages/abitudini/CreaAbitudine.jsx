import { useState } from "react";
import { Modale } from "../../components/riusabili/Modale.jsx";
import { AzioniForm, Campo, SceltaGiorni, Tendina } from "../../components/riusabili/Campi.jsx";
import { useData } from "../../hooks/useData.js";
import { erroriAbitudine } from "../../logic/abitudini.js";
import { dividi } from "../../logic/obiettivi.js";
import { haErrori, leggiForm } from "../../logic/form.js";

const NESSUN_ERRORE = { nome: null, giorni: null, volte: null };

// Il popup «Crea abitudine». Se l'abitudine si lega a un obiettivo, diventa
// un suo sotto-obiettivo collegato e conta per la barra (logic/obiettivi.js).
export function CreaAbitudine({ aperto, onChiudi, onCreata }) {
  return (
    <Modale aperto={aperto} onChiudi={onChiudi} titolo="Crea abitudine" idTitolo="crea-abitudine-titolo">
      <FormAbitudine onChiudi={onChiudi} onCreata={onCreata} />
    </Modale>
  );
}

function FormAbitudine({ onChiudi, onCreata }) {
  const { obiettivi, creaAbitudine } = useData();
  const [errori, setErrori] = useState(NESSUN_ERRORE);
  const [obiettivo, setObiettivo] = useState("");
  const aperti = dividi(obiettivi).inCorso;

  function invia(e) {
    e.preventDefault();
    const campi = leggiForm(e.currentTarget, ["giorni"]);
    const trovati = erroriAbitudine(campi);
    setErrori(trovati);
    if (haErrori(trovati)) return;
    onCreata(creaAbitudine(campi));
    onChiudi();
  }

  return (
    <form className="modal__body campi" noValidate onSubmit={invia}>
      <Campo id="abitudine-nome" etichetta="Nome" errore={errori.nome}>
        <input className="campo__input" id="abitudine-nome" name="nome" type="text" autoComplete="off" required data-autofocus aria-describedby="abitudine-nome-errore" />
      </Campo>
      <SceltaGiorni id="abitudine-giorni" errore={errori.giorni} />
      <Campo id="abitudine-inizio" etichetta="Da quando">
        <input className="campo__input campo__input--data" id="abitudine-inizio" name="inizio" type="date" />
      </Campo>
      <Campo id="abitudine-obiettivo" etichetta="Lega ad un obiettivo">
        <Tendina id="abitudine-obiettivo" name="obiettivo" value={obiettivo} onChange={(e) => setObiettivo(e.target.value)}>
          <option value="">Nessuno</option>
          {aperti.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nome}
            </option>
          ))}
        </Tendina>
      </Campo>
      {obiettivo && (
        <Campo id="abitudine-volte" etichetta="Quante volte conta" errore={errori.volte}>
          <input className="campo__input campo__input--numero" id="abitudine-volte" name="volte" type="number" min="1" defaultValue="10" aria-describedby="abitudine-volte-errore" />
        </Campo>
      )}
      <AzioniForm conferma="Crea abitudine" onAnnulla={onChiudi} />
    </form>
  );
}
