import { useState } from "react";
import { Modale } from "../../components/riusabili/Modale.jsx";
import { AzioniForm, Campo, Errore, Tendina } from "../../components/riusabili/Campi.jsx";
import { useData } from "../../hooks/useData.js";
import { erroriObiettivo } from "../../logic/obiettivi.js";
import { haErrori } from "../../logic/form.js";
import { useRighe } from "./useRighe.js";

// Il popup «Nuovo obiettivo»: nome, nota e, in alternativa, «Quante volte»
// (obiettivo semplice, una barra sola) oppure le righe dei sotto-obiettivi e
// delle abitudini collegate.

// Una riga: un sotto-obiettivo (nome e «quante volte») o un'abitudine
// collegata (il nome è il suo e non si cambia).
function RigaSotto({ riga, abitudini, onCambia, onTogli }) {
  const nomeAbitudine = riga.abitudine && abitudini.find((a) => a.id === riga.abitudine)?.nome;
  const idVolte = `${riga.chiave}-volte`;

  return (
    <li className={`sotto-riga${riga.abitudine ? " sotto-riga--abitudine" : ""}`}>
      {riga.abitudine ? (
        <>
          <span className="sotto-riga__tag">Abitudine</span>
          <span className="sotto-riga__abitudine">{nomeAbitudine}</span>
        </>
      ) : (
        <>
          <label className="visually-hidden" htmlFor={`${riga.chiave}-nome`}>
            Nome del sotto-obiettivo
          </label>
          <input
            className="campo__input sotto-riga__nome"
            id={`${riga.chiave}-nome`}
            type="text"
            placeholder="Sotto-obiettivo"
            autoComplete="off"
            value={riga.nome}
            onChange={(e) => onCambia(riga.chiave, "nome", e.target.value)}
          />
        </>
      )}
      <label className="visually-hidden" htmlFor={idVolte}>
        Quante volte
      </label>
      <input
        className="campo__input sotto-riga__volte"
        id={idVolte}
        type="number"
        min="1"
        placeholder="Volte"
        value={riga.target}
        onChange={(e) => onCambia(riga.chiave, "target", e.target.value)}
      />
      <button
        className="sotto-riga__togli"
        type="button"
        aria-label={riga.abitudine ? `Scollega ${nomeAbitudine}` : "Togli il sotto-obiettivo"}
        onClick={() => onTogli(riga.chiave)}
      >
        <span aria-hidden="true">&#215;</span>
      </button>
    </li>
  );
}

// «Collega un'abitudine»: un bottone che apre la scelta.
function CollegaAbitudine({ abitudini, onCollega }) {
  const [aperto, setAperto] = useState(false);
  const [scelta, setScelta] = useState("");
  const valore = abitudini.some((a) => a.id === scelta) ? scelta : abitudini[0]?.id || "";

  function collega() {
    if (!valore) return;
    onCollega(valore);
    setAperto(false);
  }

  return (
    <div className="collega">
      <button className="btn btn--ghost collega__trigger" type="button" aria-expanded={aperto} aria-controls="collega-box" onClick={() => setAperto(!aperto)}>
        Collega un'abitudine
      </button>
      <div className="collega__box" id="collega-box" hidden={!aperto}>
        {abitudini.length ? (
          <>
            <label className="visually-hidden" htmlFor="collega-scelta">
              Abitudine da collegare
            </label>
            <Tendina id="collega-scelta" value={valore} onChange={(e) => setScelta(e.target.value)}>
              {abitudini.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </Tendina>
            <button className="btn btn--ghost collega__ok" type="button" onClick={collega}>
              Collega
            </button>
          </>
        ) : (
          <p className="avanza__esito">Nessuna abitudine da collegare: creane una in Abitudini.</p>
        )}
      </div>
    </div>
  );
}

function FormObiettivo({ onChiudi }) {
  const { abitudini, creaObiettivo } = useData();
  const righe = useRighe();
  const [errori, setErrori] = useState({ nome: null, parti: null });
  const libere = abitudini.filter((a) => !righe.righe.some((r) => r.abitudine === a.id));

  function invia(e) {
    e.preventDefault();
    const dati = new FormData(e.currentTarget);
    const campi = { nome: dati.get("nome"), nota: dati.get("nota"), target: dati.get("target"), ...righe.campi() };
    const trovati = erroriObiettivo(campi);
    setErrori(trovati);
    if (haErrori(trovati)) return;
    creaObiettivo(campi);
    onChiudi();
  }

  return (
    <form className="modal__body campi" noValidate onSubmit={invia}>
      <Campo id="obiettivo-nome" etichetta="Nome" errore={errori.nome}>
        <input className="campo__input" id="obiettivo-nome" name="nome" type="text" autoComplete="off" required data-autofocus aria-describedby="obiettivo-nome-errore" />
      </Campo>
      <Campo id="obiettivo-nota" etichetta="Nota" facoltativo>
        <textarea className="campo__input campo__input--testo" id="obiettivo-nota" name="nota" rows="2" />
      </Campo>
      {!righe.righe.length && (
        <Campo id="obiettivo-target" etichetta="Quante volte">
          <input className="campo__input avanza__numero" id="obiettivo-target" name="target" type="number" min="1" />
        </Campo>
      )}
      <fieldset className="campo" aria-describedby="obiettivo-parti-errore">
        <legend className="campo__label campo__legend">Sotto-obiettivi e quante volte</legend>
        {righe.righe.length > 0 && (
          <ul className="sotto-righe">
            {righe.righe.map((r) => (
              <RigaSotto key={r.chiave} riga={r} abitudini={abitudini} onCambia={righe.cambia} onTogli={righe.togli} />
            ))}
          </ul>
        )}
        <Errore id="obiettivo-parti-errore" messaggio={errori.parti} />
        <button className="sotto-aggiungi" type="button" onClick={righe.aggiungiSotto}>
          <span aria-hidden="true">+</span> Aggiungi un sotto-obiettivo
        </button>
      </fieldset>
      <CollegaAbitudine abitudini={libere} onCollega={righe.aggiungiAbitudine} />
      <AzioniForm conferma="Crea obiettivo" onAnnulla={onChiudi} />
    </form>
  );
}

// Il popup del (+): il modale del Diario con la sfumatura rossa.
export function NuovoObiettivo({ aperto, onChiudi }) {
  return (
    <Modale aperto={aperto} onChiudi={onChiudi} titolo="Nuovo obiettivo" idTitolo="nuovo-obiettivo-titolo" variante="modal--rosso">
      <FormObiettivo onChiudi={onChiudi} />
    </Modale>
  );
}
