import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "../contexts/AuthContext.js";
import * as authService from "../services/auth.js";

// Tiene «chi è loggato» per tutta l'app, senza prop drilling.
// utente: undefined finché Firebase non ha risposto, null se non c'è nessuno.
export function AuthProvider({ children }) {
  const [utente, setUtente] = useState(undefined);

  // onAuthStateChanged è un observer: la funzione che restituisce è il
  // cleanup dell'effetto.
  useEffect(() => authService.osservaUtente((u) => setUtente(u)), []);

  const valore = useMemo(
    () => ({
      utente,
      inAttesa: utente === undefined,
      accedi: authService.accedi,
      registrati: authService.registrati,
      accediConGoogle: authService.accediConGoogle,
      recuperaPassword: authService.recuperaPassword,
      esci: authService.esci,
    }),
    [utente],
  );

  return <AuthContext value={valore}>{children}</AuthContext>;
}
