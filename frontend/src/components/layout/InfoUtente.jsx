import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useData } from "../../hooks/useData.js";
import { chiediPermesso, statoPermesso } from "../../services/notifiche.js";

const PROVIDER = { password: "Email e password", "google.com": "Google" };
const STATO_NOTIFICHE = {
  granted: "attive",
  denied: "bloccate dal browser",
  default: "non ancora attivate",
  "non-supportate": "non supportate da questo browser",
};

const quando = (testo) =>
  testo ? new Date(testo).toLocaleString("it-IT", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

// Le informazioni di base sull'accesso, prese dall'oggetto User di Firebase
// Authentication: «l'utente corredato dai propri dati».
export function InfoUtente({ utente }) {
  const { esci } = useAuth();
  const { abitudini, obiettivi, caricaEsempio } = useData();
  const [notifiche, setNotifiche] = useState(statoPermesso());
  const [esito, setEsito] = useState("");
  const vuoto = !abitudini.length && !obiettivi.length;

  const righe = [
    ["Nome", utente.displayName || "—"],
    ["Email", utente.email],
    ["Email verificata", utente.emailVerified ? "sì" : "no"],
    ["Accesso con", utente.providerData.map((p) => PROVIDER[p.providerId] || p.providerId).join(", ")],
    ["Account creato il", quando(utente.metadata.creationTime)],
    ["Ultimo accesso", quando(utente.metadata.lastSignInTime)],
    ["Notifiche", STATO_NOTIFICHE[notifiche]],
  ];

  async function esempio() {
    setEsito("Carico i dati di esempio…");
    try {
      await caricaEsempio();
      setEsito("Fatto: abitudini, obiettivi e diario di esempio caricati.");
    } catch (e) {
      setEsito(`Non riuscito: ${e.message}`);
    }
  }

  return (
    <>
      <p className="profilo__occhiello">il tuo account</p>
      <dl className="profilo__dati">
        {righe.map(([etichetta, valore]) => (
          <div className="profilo__riga" key={etichetta}>
            <dt>{etichetta}</dt>
            <dd>{valore}</dd>
          </div>
        ))}
      </dl>
      <div className="profilo__azioni">
        {notifiche === "default" && (
          <button className="addnote__item" type="button" onClick={async () => setNotifiche(await chiediPermesso())}>
            Attiva le notifiche
          </button>
        )}
        {vuoto && (
          <button className="addnote__item" type="button" onClick={esempio}>
            Carica dati di esempio
          </button>
        )}
        <button className="addnote__item" type="button" onClick={esci}>
          Esci
        </button>
      </div>
      <p className="profilo__esito" aria-live="polite">
        {esito}
      </p>
    </>
  );
}
