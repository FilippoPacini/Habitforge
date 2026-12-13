import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { messaggioErrore } from "../../services/auth.js";
import { Campo } from "../../components/riusabili/Campi.jsx";

const BOTTONE = { accedi: "Accedi", registrati: "Crea l'account", recupera: "Mandami il link" };

// Errori dei campi, prima di disturbare Firebase.
// Il controllo vero lo fa Firebase: qui solo i casi evidenti.
function erroriAccesso(modo, campi) {
  return {
    nome: modo === "registrati" && !campi.nome?.trim() ? "Come ti chiami?" : null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campi.email || "") ? null : "Scrivi un'email valida.",
    password:
      modo !== "recupera" && (campi.password || "").length < 6 ? "La password deve avere almeno 6 caratteri." : null,
  };
}

// Un form solo per i tre modi: cambiano i campi e l'azione. È l'unico form del
// progetto che aspetta davvero una risposta (l'autenticazione passa dalla rete),
// quindi è l'unico con uno stato «sto inviando».
export function FormAccesso({ modo }) {
  const auth = useAuth();
  const [errori, setErrori] = useState({});
  const [esito, setEsito] = useState("");
  const [invio, setInvio] = useState(false);

  async function invia(e) {
    e.preventDefault();
    const campi = Object.fromEntries(new FormData(e.currentTarget));
    const trovati = erroriAccesso(modo, campi);
    setErrori(trovati);
    setEsito("");
    if (Object.values(trovati).some(Boolean)) return;
    setInvio(true);
    try {
      if (modo === "accedi") await auth.accedi(campi.email, campi.password);
      if (modo === "registrati") await auth.registrati(campi.nome.trim(), campi.email, campi.password);
      if (modo === "recupera") {
        await auth.recuperaPassword(campi.email);
        setEsito("Se l'email è registrata, ti è arrivato un link per scegliere una nuova password.");
      }
      // dopo accedi/registrati ci pensa AccessoPage: utente c'è → home
    } catch (errore) {
      setEsito(messaggioErrore(errore));
    } finally {
      setInvio(false);
    }
  }

  return (
    <form className="campi accesso__form" noValidate onSubmit={invia}>
      {modo === "registrati" && (
        <Campo id="accesso-nome" etichetta="Nome" errore={errori.nome}>
          <input className="campo__input" id="accesso-nome" name="nome" type="text" autoComplete="given-name" />
        </Campo>
      )}
      <Campo id="accesso-email" etichetta="Email" errore={errori.email}>
        <input className="campo__input" id="accesso-email" name="email" type="email" autoComplete="email" />
      </Campo>
      {modo !== "recupera" && (
        <Campo id="accesso-password" etichetta="Password" errore={errori.password}>
          <input
            className="campo__input"
            id="accesso-password"
            name="password"
            type="password"
            autoComplete={modo === "registrati" ? "new-password" : "current-password"}
          />
        </Campo>
      )}
      <p className="accesso__esito" role="status">
        {esito}
      </p>
      <button className="btn btn--solid accesso__invia" type="submit" disabled={invio}>
        {invio ? "Un attimo…" : BOTTONE[modo]}
      </button>
    </form>
  );
}
