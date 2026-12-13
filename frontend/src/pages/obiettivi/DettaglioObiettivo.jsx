import { useState } from "react";
import { Modale } from "../../components/riusabili/Modale.jsx";
import { Barretta } from "../../components/riusabili/Campi.jsx";
import { useData } from "../../hooks/useData.js";
import { contoParte, parti, percentuale, rimuoviParte } from "../../logic/obiettivi.js";
import { dataBreve, dataLunga, daChiave } from "../../logic/date.js";
import { Avanza } from "./Avanza.jsx";

// Il popup di un obiettivo: rosso se è in corso, d'oro se è completato (e
// allora si legge e basta).

// Un sotto-obiettivo: nome, conto / target, barretta e, se è collegato,
// l'abitudine che lo fa avanzare. Le parti manuali hanno il radio.
function ParteObiettivo({ parte: p, scegliibile, scelta, onScegli, onTogli }) {
  const { abitudini, completamenti } = useData();
  const conto = contoParte(p, completamenti);
  const Riga = scegliibile ? "label" : "div";
  const abitudine = p.abitudine && abitudini.find((a) => a.id === p.abitudine);

  return (
    <li className="subgoal">
      <div className="subgoal__linea">
        <Riga className={`subgoal__row${scegliibile ? " subgoal__row--scelta" : ""}`}>
          {scegliibile && <input className="subgoal__radio" type="radio" name="sotto-scelto" checked={scelta} onChange={onScegli} />}
          <span className="subgoal__nome">{p.nome}</span>
          <span className="subgoal__conto">
            {conto} / {p.target}
          </span>
          <Barretta frazione={conto / p.target} classe="subgoal__bar" />
        </Riga>
        {onTogli && (
          <button className="subgoal__togli" type="button" aria-label={`Togli «${p.nome}»`} onClick={onTogli}>
            <span aria-hidden="true">&#215;</span>
          </button>
        )}
      </div>
      {p.abitudine && (
        <p className="subgoal__abitudini">
          <span aria-hidden="true">↔ </span>
          <span className="visually-hidden">Abitudine collegata: </span>
          {abitudine?.nome || p.nome}, dal {dataBreve(daChiave(p.dal))}
        </p>
      )}
    </li>
  );
}

// L'elenco dei sotto-obiettivi: un livello solo (niente sotto-obiettivi
// dentro i sotto-obiettivi, vedi logic/obiettivi.js). Un obiettivo semplice
// mostra la sua barra come unica parte.
function ElencoParti({ obiettivo: o, attivo, scelto, onScegli }) {
  const { completamenti, modificaObiettivo } = useData();
  const togliibili = attivo && (o.sotto || []).length > 1;

  return (
    <ul className="subgoals">
      {parti(o).map((p) => (
        <ParteObiettivo
          key={p.id ?? "barra"}
          parte={p}
          scegliibile={attivo && !p.abitudine}
          scelta={p.id === scelto}
          onScegli={() => onScegli(p.id)}
          onTogli={togliibili ? () => modificaObiettivo(o, rimuoviParte(o, p.id, completamenti)) : null}
        />
      ))}
    </ul>
  );
}

// «Avanza» agisce sul sotto-obiettivo manuale scelto con il radio.
export function DettaglioObiettivo({ obiettivo: o, onChiudi }) {
  const { completamenti, eliminaObiettivo } = useData();
  const attivo = !o.completatoIl;
  const manuali = parti(o).filter((p) => !p.abitudine);
  const [scelto, setScelto] = useState(manuali[0]?.id);
  // se la parte scelta non c'è più (tolta, o era l'unica) si riparte dalla prima
  const sceltoValido = manuali.some((p) => p.id === scelto) ? scelto : manuali[0]?.id;

  function elimina() {
    if (window.confirm(`Eliminare l'obiettivo «${o.nome}»? Non è reversibile.`)) {
      eliminaObiettivo(o.id);
      onChiudi();
    }
  }

  const sotto = (
    <>
      {o.nota && <p className="dettaglio__nota">{o.nota}</p>}
      <p className="dettaglio__pc">
        {attivo ? `${percentuale(o, completamenti)}% completato` : `Completato il ${dataLunga(o.completatoIl)}`}
      </p>
    </>
  );

  return (
    <Modale
      aperto
      onChiudi={onChiudi}
      titolo={o.nome}
      idTitolo="dettaglio-titolo"
      variante={`dettaglio ${attivo ? "modal--rosso" : "modal--oro"}`}
      pannello="dettaglio__panel"
      testa={{ classe: "dettaglio__head", sotto }}
    >
      <div className="modal__body dettaglio__body">
        <h3 className="modal__label">Sotto-obiettivi</h3>
        <ElencoParti obiettivo={o} attivo={attivo} scelto={sceltoValido} onScegli={setScelto} />
      </div>
      <div className="dettaglio__foot avanza">
        {attivo && <Avanza obiettivo={o} scelto={sceltoValido} />}
        <button className="dettaglio__elimina" type="button" onClick={elimina}>
          Elimina obiettivo
        </button>
      </div>
    </Modale>
  );
}
