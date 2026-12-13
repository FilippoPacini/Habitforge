import { Navigate, Route, Routes } from "react-router";
import { AreaRiservata } from "./components/layout/AreaRiservata.jsx";
import { AccessoPage } from "./pages/accesso/AccessoPage.jsx";
import { HomePage } from "./pages/home/HomePage.jsx";
import { ObiettiviPage } from "./pages/obiettivi/ObiettiviPage.jsx";
import { AbitudiniPage } from "./pages/abitudini/AbitudiniPage.jsx";
import { CoachPage } from "./pages/coach/CoachPage.jsx";
import { DiarioPage } from "./pages/diario/DiarioPage.jsx";
import { NotificaPage } from "./pages/notifica/NotificaPage.jsx";

// Le rotte dell'app (React Router). /accesso è pubblica; tutto il
// resto passa da <AreaRiservata>, che chiede l'accesso e fornisce i dati.
export function App() {
  return (
    <Routes>
      <Route path="/accesso" element={<AccessoPage />} />
      <Route element={<AreaRiservata />}>
        <Route index element={<HomePage />} />
        <Route path="/obiettivi" element={<ObiettiviPage />} />
        <Route path="/abitudini" element={<AbitudiniPage />} />
        <Route path="/coach" element={<CoachPage />} />
        <Route path="/diario" element={<DiarioPage />} />
        <Route path="/notifica" element={<NotificaPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
