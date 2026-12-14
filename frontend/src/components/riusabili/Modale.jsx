import { useModale } from "../../hooks/useModale.js";

// Il modale dell'app (overlay, X, titolo, corpo): lo usano il Diario, «Crea
// abitudine», «Nuovo obiettivo» e il dettaglio di un obiettivo.
// variante: "" | "modal--rosso" | "modal--oro" | "dettaglio modal--rosso" …
// Le props, in ordine di importanza. In pratica ne servono quattro: le altre
// hanno un valore di default o servono solo a un popup particolare.
//   aperto          se è false non disegna niente (il rendering condizionale
//                   sta dentro al componente, non in chi lo monta)
//   onChiudi        cosa fare su ×, clic sull'overlay ed Esc
//   titolo          il testo dell'h2 in cima
//   idTitolo        l'id di quell'h2: ci punta aria-labelledby del dialog,
//                   così chi usa un lettore di schermo sa dov'è entrato
//   children        il corpo del popup (di solito un <form className="modal__body">)
//   variante        classe css in più sul contenitore: "modal--rosso", "modal--oro"…
//   pannello        classe css del pannello: "" per quello largo, il default per i form
//   testa           { classe, sopra, sotto }: elementi extra attorno al titolo.
//                   Il diario ci infila il percorso dei blocchi.
//   piede           elementi sotto al corpo, fuori dalla parte che scorre
//   primaDiChiudere passata di peso a useModale: intercetta Esc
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
