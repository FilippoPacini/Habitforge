import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { ErrorBoundaryProvider } from "./providers/ErrorBoundaryProvider.jsx";
import { AuthProvider } from "./providers/AuthProvider.jsx";
import { App } from "./App.jsx";
import "./styles/index.css";

// L'albero dei provider, dall'esterno all'interno:
// ErrorBoundary (ultima rete di sicurezza) → Auth (chi è loggato) → Router.
// Il provider dei dati sta più in basso, in <AreaRiservata>: serve solo a
// chi ha fatto l'accesso.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundaryProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundaryProvider>
  </StrictMode>,
);

