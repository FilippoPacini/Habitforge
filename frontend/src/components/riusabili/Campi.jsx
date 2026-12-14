import { GIORNI_BREVI } from "../../logic/abitudini.js";
import { Icona } from "./Icona.jsx";

// I pezzi dei form, con le classi .campo dell'app originale.

// Errore({ id, messaggio }) → il paragrafo dell'errore, o niente se messaggio
// è null. L'id serve perché il campo ci punti con aria-describedby.
export function Errore({ id, messaggio }) {
  if (!messaggio) return null;
  return (
    <p className="campo__errore" id={id}>
      {messaggio}
    </p>
  );
}

// Campo({ id, etichetta, errore, facoltativo, children })
// La riga di un form: l'etichetta, il campo vero e l'errore sotto.
//   id         deve essere lo STESSO dell'elemento dentro, perché l'etichetta
//              ci punta con htmlFor: cliccando l'etichetta si entra nel campo
//   etichetta  il testo visibile
//   errore     il messaggio, oppure null quando va bene
//   facoltativo se true aggiunge «(facoltativa)» accanto all'etichetta
//   children   il campo vero: <input>, <textarea> o una <Tendina>
export function Campo({ id, etichetta, errore, facoltativo, children }) {
  return (
    <div className="campo">
      <label className="campo__label" htmlFor={id}>
        {etichetta} {facoltativo && <span className="campo__facoltativo">(facoltativa)</span>}
      </label>
      {children}
      <Errore id={`${id}-errore`} messaggio={errore} />
    </div>
  );
}

// Tendina({ className, children, ...props }) → una <select> con la freccetta.
// Attenzione al `...props`: tutto quello che passi in più (id, name,
// defaultValue, onChange…) finisce sulla <select> vera. Qui il contratto non è
// scritto nella firma: è «quello che accetta una <select> dell'HTML».
export function Tendina({ className = "", children, ...props }) {
  return (
    <div className={`filter__field campo__field ${className}`}>
      <select className="filter__select campo__select" {...props}>
        {children}
      </select>
      <Icona nome="giu" misura={16} className="filter__chev" />
    </div>
  );
}

// SceltaGiorni({ id, errore }) → le sette checkbox, tutte con name="giorni".
// Non riceve nessun valore e non ha stato: è un campo non controllato. I giorni
// scelti si leggono all'invio con FormData.getAll("giorni") — ed è esattamente
// quello che fa leggiForm(form, ["giorni"]) in logic/form.js.
export function SceltaGiorni({ id, errore }) {
  return (
    <fieldset className="campo campo--giorni" id={id} aria-describedby={`${id}-errore`}>
      <legend className="campo__label">Giorni</legend>
      <div className="giorni">
        {GIORNI_BREVI.map((nome, i) => (
          <label className="giorni__voce" key={nome}>
            <input type="checkbox" name="giorni" value={i + 1} /> {nome}
          </label>
        ))}
      </div>
      <Errore id={`${id}-errore`} messaggio={errore} />
    </fieldset>
  );
}

// AzioniForm({ conferma, onAnnulla }) → i due bottoni in fondo al form.
//   conferma  il testo del bottone di invio: «Salva nota», «Crea blocco»…
//   onAnnulla cosa fare su «Annulla»: di solito chiudiForm del provider.
// Il primo bottone è type="submit": è lui a far partire l'onSubmit del <form>.
export function AzioniForm({ conferma, onAnnulla }) {
  return (
    <div className="campi__azioni">
      <button className="btn btn--solid" type="submit">
        {conferma}
      </button>
      <button className="btn btn--ghost campi__annulla" type="button" onClick={onAnnulla}>
        Annulla
      </button>
    </div>
  );
}

// Barretta({ frazione, classe }) → la barra di avanzamento.
//   frazione  un numero fra 0 e 1 (oltre 1 viene tagliata a 1)
//   classe    il prefisso css, perché la stessa barretta serve agli obiettivi
//             e ai sotto-obiettivi con due aspetti diversi
// Una barretta di progresso: aria-hidden, a voce conta il numero accanto.
export function Barretta({ frazione, classe }) {
  return (
    <span className={classe} aria-hidden="true">
      <span className={`${classe}-fill`} style={{ width: `${Math.round(Math.min(frazione, 1) * 100)}%` }} />
    </span>
  );
}
