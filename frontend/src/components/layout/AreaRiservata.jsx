import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { DataProvider } from "../../providers/DataProvider.jsx";
import { ErrorBoundaryProvider } from "../../providers/ErrorBoundaryProvider.jsx";
import { Attesa } from "./Attesa.jsx";
import { AvvisoOffline } from "./AvvisoOffline.jsx";

// Le pagine dell'app esistono solo per chi ha fatto l'accesso
// (rendering condizionale). Qui sotto c'è il provider dei
// dati, e un ErrorBoundary per pagina: si azzera cambiando pagina.
export function AreaRiservata() {
  const { utente, inAttesa } = useAuth();
  const { pathname } = useLocation();

  if (inAttesa) return <Attesa />;
  if (!utente) return <Navigate to="/accesso" replace />;

  return (
    <DataProvider>
      <ErrorBoundaryProvider resetKeys={[pathname]}>
        <Outlet />
      </ErrorBoundaryProvider>
      <AvvisoOffline />
    </DataProvider>
  );
}
