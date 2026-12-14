// I blocchi note: la griglia nella pagina e il modale che li apre.
//
// Chi cambia cosa (tutto nel provider):
//   clic su un blocco nella pagina      → apriBlocco(id)       pila = [id]
//   clic su un sottoblocco nel modale   → entraNelBlocco(id)   pila = [...pila, id]
//   «Indietro»                          → tornaAlLivello(n-2)  toglie l'ultimo
//   clic su un antenato nel percorso    → tornaAlLivello(i)
//   × / Esc / clic fuori                → chiudiBlocchi()      pila = []
// Il modale mostra sempre l'ULTIMO blocco della pila.

import { Fragment } from "react";
import { Modale } from "../../components/riusabili/Modale.jsx";
import { contaNote, etichettaConteggio, figli, noteDi } from "../../logic/diario.js";
import { useDiario } from "./useDiario.js";
import { ElencoNote } from "./Note.jsx";

/* --- «I tuoi blocchi note»: i blocchi in cima all'albero (genitore null) --- */

export function Blocchi() {
  const { blocchi, apriBlocco } = useDiario();
  const radici = figli(blocchi, null);
  return (
    <section className="diary__section" aria-labelledby="blocchi-titolo">
      <h2 className="diary__heading" id="blocchi-titolo">
        I tuoi blocchi note
      </h2>
      {radici.length ? (
        // la stessa griglia del modale, con due props diverse: i blocchi in
        // cima, e un clic che fa pila = [id]
        <GrigliaBlocchi elenco={radici} onApri={apriBlocco} />
      ) : (
        <p className="notes__empty">Ancora nessun blocco: creane uno da «Aggiungi una nota».</p>
      )}
    </section>
  );
}

// La griglia delle schede (massimo 3 per riga). La usano la pagina (con i
// blocchi in cima) e il modale (con i sottoblocchi): cambia solo quale elenco
// mostra e cosa fa il clic, e questo lo decide chi la usa, con le props.
// Gli elementi generati con map hanno ognuno la sua key.
function GrigliaBlocchi({ elenco, onApri }) {
  const { blocchi, note } = useDiario();
  return (
    <ul className="blocks">
      {elenco.map((b) => {
        // quante note ci sono dentro, sottoblocchi compresi (funzione ricorsiva)
        const quante = contaNote(blocchi, note, b.id);
        return (
          <li key={b.id}>
            <button className="block" type="button" onClick={() => onApri(b.id)}>
              <span className="block__name">{b.titolo}</span>
              {b.descrizione && <span className="block__preview">{b.descrizione}</span>}
              <span className="block__count">{etichettaConteggio(quante)}</span>
            </button>
            <Elimina blocco={b} quante={quante} />
          </li>
        );
      })}
    </ul>
  );
}

// La × di una scheda. Sta FUORI dal bottone della scheda, perché un bottone
// non può contenerne un altro: nel DOM sono fratelli dentro il <li>.
// Essendo sulla scheda, si cancella sempre «da fuori»: dal modale di Lavoro si
// cancella Sprint 42, non Lavoro. Quindi il blocco cancellato non è mai nella
// pila dei blocchi aperti.
// Conferma con window.confirm, come «Elimina» di abitudini e obiettivi.
function Elimina({ blocco, quante }) {
  const { eliminaBlocco } = useDiario();
  const avviso = quante ? ` Perdi anche ${etichettaConteggio(quante)}.` : "";

  function elimina() {
    // cancella il blocco, i suoi sottoblocchi e tutte le loro note in una
    // scrittura sola e atomica: il sottoalbero lo calcola logic/diario.js
    if (window.confirm(`Eliminare «${blocco.titolo}»? Non è reversibile.${avviso}`)) eliminaBlocco(blocco.id);
  }

  return (
    <button className="block__del" type="button" onClick={elimina} aria-label={`Elimina ${blocco.titolo}`}>
      <span aria-hidden="true">&#215;</span>
    </button>
  );
}

/* --- il modale del blocco aperto ------------------------------------------- */

export function ModaleBlocchi() {
  const { blocchi, note, pila, entraNelBlocco, chiudiBlocchi } = useDiario();
  const corrente = blocchi.find((b) => b.id === pila.at(-1)); //0: primo el,1 :secondo el,
  // -1:ULTIMO el(lifo), -2: penultimo el
  if (!corrente) return null;
  const sotto = figli(blocchi, corrente.id);

  return (
    <Modale
      aperto
      onChiudi={chiudiBlocchi}
      titolo={corrente.titolo}
      idTitolo="modal-title"
      pannello=""
      testa={{ sopra: pila.length > 1 && <Percorso /> }}
    >
      {/* key = il blocco corrente: a ogni livello il corpo è un elemento
          nuovo, quindi riparte dall'alto dello scroll */}
      <div className="modal__body" key={corrente.id}>
        <section className="modal__group">
          <h3 className="modal__label">Note</h3>
          {/* lo stesso elenco della pagina, con le note di questo blocco e un
              testo diverso per il caso vuoto: tutto deciso da chi lo monta */}
          <ElencoNote
            note={noteDi(note, corrente.id)}
            vuoto="Nessuna nota in questo blocco."
            classeVuoto="modal__empty"
          />
        </section>
        {sotto.length > 0 && (
          <section className="modal__group">
            <h3 className="modal__label">Blocchi dentro {corrente.titolo}</h3>
            {/* stessa griglia, altre props: i figli, e un clic che fa
                pila = [...pila, id] invece di ripartire da capo */}
            <GrigliaBlocchi elenco={sotto} onApri={entraNelBlocco} />
          </section>
        )}
      </div>
    </Modale>
  );
}

// «← Indietro» e il percorso degli antenati (non il blocco corrente, che è
// già il titolo del modale).
function Percorso() {
  const { blocchi, pila, tornaAlLivello } = useDiario();
  const titolo = (id) => blocchi.find((b) => b.id === id)?.titolo || "…";
  return (
    <div className="modal__nav">
      <button className="modal__back" type="button" onClick={() => tornaAlLivello(pila.length - 2)}>
        <span aria-hidden="true">&#8592;</span> Indietro
      </button>
      <nav className="modal__crumbs" aria-label="Percorso dei blocchi">
        {/*parti dal primo elemento, fermati prima dell'ultimo.*/}
        {pila.slice(0, -1).map((id, i) => (
          <Fragment key={id}>
            {i > 0 && <span className="modal__sep">/</span>}
            <button className="modal__crumb" type="button" onClick={() => tornaAlLivello(i)}>
              {titolo(id)}
            </button>
          </Fragment>
        ))}
      </nav>
    </div>
  );
}
