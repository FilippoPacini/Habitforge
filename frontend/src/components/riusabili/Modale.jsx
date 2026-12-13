import { useModale } from "../../hooks/useModale.js";

// Il modale dell'app (overlay, X, titolo, corpo): lo usano il Diario, «Crea
// abitudine», «Nuovo obiettivo» e il dettaglio di un obiettivo.
// variante: "" | "modal--rosso" | "modal--oro" | "dettaglio modal--rosso" …
export function Modale({ aperto, onChiudi, titolo, idTitolo, variante = "", pannello = "modal__panel--form", testa, piede, primaDiChiudere, children }) {
  const ref = useModale(aperto, onChiudi, primaDiChiudere);
  if (!aperto) return null;

  return (
    <div className={`modal ${variante}`}>
      <div className="modal__overlay" onClick={onChiudi} />
      <div ref={ref} className={`modal__panel ${pannello}`} role="dialog" aria-modal="true" aria-labelledby={idTitolo} tabIndex={-1}>
        <header className={`modal__head ${testa?.classe || ""}`}>
          <button className="modal__close" type="button" onClick={onChiudi} aria-label="Chiudi">
            <span aria-hidden="true">&#215;</span>
          </button>
          {testa?.sopra}
          <h2 className="modal__title" id={idTitolo}>
            {titolo}
          </h2>
          {testa?.sotto}
        </header>
        {children}
        {piede}
      </div>
    </div>
  );
}
