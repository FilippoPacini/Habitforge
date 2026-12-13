import { ErrorBoundary } from "react-error-boundary";

// <ErrorBoundary> del pacchetto react-error-boundary: se un
// componente lancia un errore durante il render, invece della pagina bianca
// compare questo riquadro. «Riprova» rimette in piedi i figli.
function Errore({ error, resetErrorBoundary }) {
  return (
    <div className="errore-app" role="alert">
      <p className="errore-app__occhiello">qualcosa si è rotto</p>
      <h1 className="errore-app__titolo">Non siamo riusciti a mostrare questa parte.</h1>
      <p className="errore-app__dettaglio">{error?.message}</p>
      <button className="btn btn--ghost" type="button" onClick={resetErrorBoundary}>
        Riprova
      </button>
    </div>
  );
}

// resetKeys: quando cambia (per esempio la pagina), l'errore si azzera da solo.
export function ErrorBoundaryProvider({ children, resetKeys }) {
  return (
    <ErrorBoundary FallbackComponent={Errore} resetKeys={resetKeys} onError={(e) => console.error(e)}>
      {children}
    </ErrorBoundary>
  );
}
