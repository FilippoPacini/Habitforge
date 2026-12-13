import { GIORNI_BREVI } from "../../logic/abitudini.js";
import { Icona } from "./Icona.jsx";

// I pezzi dei form, con le classi .campo dell'app originale.

export function Errore({ id, messaggio }) {
  if (!messaggio) return null;
  return (
    <p className="campo__errore" id={id}>
      {messaggio}
    </p>
  );
}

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

// Una <select> con la freccetta disegnata (.filter__field).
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

// I sette giorni della settimana, come checkbox con name="giorni".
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

// Una barretta di progresso: aria-hidden, a voce conta il numero accanto.
export function Barretta({ frazione, classe }) {
  return (
    <span className={classe} aria-hidden="true">
      <span className={`${classe}-fill`} style={{ width: `${Math.round(Math.min(frazione, 1) * 100)}%` }} />
    </span>
  );
}
