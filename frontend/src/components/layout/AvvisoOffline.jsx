import { useOnline } from "../../hooks/useOnline.js";

// Una riga in fondo allo schermo quando si è offline: l'app continua a
// funzionare con la cache, e le modifiche partono al ritorno della rete.
export function AvvisoOffline() {
  const online = useOnline();
  if (online) return null;
  return (
    <p className="offline" role="status">
      Sei offline: vedi i dati salvati sul dispositivo, le modifiche partono appena torna la rete.
    </p>
  );
}
