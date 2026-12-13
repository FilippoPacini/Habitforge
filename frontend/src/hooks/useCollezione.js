import { useEffect, useState } from "react";
import { useErrorBoundary } from "react-error-boundary";
import { ascolta } from "../services/db.js";

// Un custom hook: si iscrive a una collezione dell'utente e
// restituisce i suoi documenti come array. null = non ancora arrivati.
// L'effetto si sincronizza con un sistema esterno (Firestore) e il cleanup
// toglie l'iscrizione quando cambia l'utente o il componente sparisce.
export function useCollezione(uid, nome) {
  const [stato, setStato] = useState({ uid: null, documenti: null });
  const { showBoundary } = useErrorBoundary();

  useEffect(() => {
    if (!uid) return undefined;
    return ascolta(
      uid,
      nome,
      (documenti) => setStato({ uid, documenti }),
      // un errore di Firestore (per esempio le Security Rules) finisce
      // nell'ErrorBoundary più vicino
      (errore) => showBoundary(errore),
    );
  }, [uid, nome, showBoundary]);

  // i documenti dell'utente di prima non valgono per quello nuovo
  return stato.uid === uid ? stato.documenti : null;
}
