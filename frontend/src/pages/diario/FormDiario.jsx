// I tre form di «Aggiungi una nota», nello stesso modale:
// · nota    → testo + blocco esistente;
// · blocco  → nome, descrizione, dentro a quale blocco (facoltativo), prima nota (facoltativa);
// · casuale → solo il testo.
// Il form è non controllato: i valori si leggono tutti insieme all'invio con
// FormData (fonte MDN).
// Si apre quando formAperto (nel provider) non è null; salvando o annullando
// si chiama chiudiForm() e formAperto torna null.

import { useState } from "react";
import { Modale } from "../../components/riusabili/Modale.jsx";
import { AzioniForm, Campo, Tendina } from "../../components/riusabili/Campi.jsx";
import { blocchiConPercorso } from "../../logic/diario.js";
import { haErrori } from "../../logic/form.js";
import { useDiario } from "./useDiario.js";

const TITOLI = { nota: "Nuova nota in un blocco", blocco: "Nuovo blocco note", casuale: "Nuova nota casuale" };

// Errori campo per campo (null = va bene).
function erroriDiario(tipo, campi) {
  const vuoto = (v) => !v?.trim();
  return {
    testo: tipo !== "blocco" && vuoto(campi.testo) ? "Scrivi qualcosa nella nota." : null,
    blocco: tipo === "nota" && !campi.blocco ? "Scegli in quale blocco va la nota." : null,
    titolo: tipo === "blocco" && vuoto(campi.titolo) ? "Dai un nome al blocco." : null,
  };
}

export function FormDiario() {
  const { formAperto: tipo, chiudiForm: onChiudi, blocchi, creaNota, creaBlocco } = useDiario();
  const [errori, setErrori] = useState({}); // locale: serve solo a questo form
  const percorsi = blocchiConPercorso(blocchi);

  function invia(e) {
    e.preventDefault();
    const campi = Object.fromEntries(new FormData(e.currentTarget));
    const trovati = erroriDiario(tipo, campi);
    setErrori(trovati);
    if (haErrori(trovati)) return;
    if (tipo === "blocco") {
      // l'id del blocco nuovo si conosce subito (lo genera il client): la
      // prima nota ci si aggancia senza aspettare il server
      const id = creaBlocco(campi);
      if (campi.testo?.trim()) creaNota(campi.testo, id);
    } else {
      creaNota(campi.testo, tipo === "nota" ? campi.blocco : null);
    }
    onChiudi();
  }

  const sceltaBlocco = (nome, etichetta, conNessuno) => (
    <Campo id={`diario-${nome}`} etichetta={etichetta} errore={errori[nome]} facoltativo={conNessuno}>
      <Tendina id={`diario-${nome}`} name={nome} defaultValue="">
        <option value="">{conNessuno ? "Nessuno: sta in cima" : "Scegli un blocco"}</option>
        {percorsi.map((b) => (
          <option key={b.id} value={b.id}>
            {b.percorso}
          </option>
        ))}
      </Tendina>
    </Campo>
  );

  return (
    <Modale aperto onChiudi={onChiudi} titolo={TITOLI[tipo]} idTitolo="diario-form-titolo">
      <form className="modal__body campi" noValidate onSubmit={invia}>
        {tipo === "nota" && sceltaBlocco("blocco", "Blocco note", false)}
        {tipo === "blocco" && (
          <>
            <Campo id="diario-titolo" etichetta="Nome del blocco" errore={errori.titolo}>
              <input className="campo__input" id="diario-titolo" name="titolo" type="text" autoComplete="off" data-autofocus />
            </Campo>
            <Campo id="diario-descrizione" etichetta="Descrizione" facoltativo>
              <input className="campo__input" id="diario-descrizione" name="descrizione" type="text" autoComplete="off" />
            </Campo>
            {sceltaBlocco("genitore", "Dentro a", true)}
          </>
        )}
        <Campo id="diario-testo" etichetta={tipo === "blocco" ? "Prima nota" : "Nota"} errore={errori.testo} facoltativo={tipo === "blocco"}>
          <textarea className="campo__input campo__input--testo" id="diario-testo" name="testo" rows="5" data-autofocus={tipo !== "blocco" || undefined} />
        </Campo>
        <AzioniForm conferma={tipo === "blocco" ? "Crea blocco" : "Salva nota"} onAnnulla={onChiudi} />
      </form>
    </Modale>
  );
}
