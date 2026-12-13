import { useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useClasseBody } from "../../hooks/useClasseBody.js";
import { Filtri } from "../../components/riusabili/Filtri.jsx";
import { Attesa } from "../../components/layout/Attesa.jsx";
import { messaggioErrore } from "../../services/auth.js";
import { FormAccesso } from "./FormAccesso.jsx";

const MODI = [
  ["accedi", "Accedi"],
  ["registrati", "Registrati"],
  ["recupera", "Password dimenticata"],
];

// Accesso con Google: un popup di Firebase Authentication.
function AccessoGoogle() {
  const { accediConGoogle } = useAuth();
  const [errore, setErrore] = useState("");

  async function entra() {
    setErrore("");
    try {
      await accediConGoogle();
    } catch (e) {
      setErrore(messaggioErrore(e));
    }
  }

  return (
    <div className="accesso__altro">
      <p className="accesso__oppure">oppure</p>
      <button className="btn btn--ghost accesso__google" type="button" onClick={entra}>
        Continua con Google
      </button>
      {errore && <p className="accesso__esito">{errore}</p>}
    </div>
  );
}

// /accesso: login, registrazione e recupero della password (Firebase
// Authentication). Chi ha già fatto l'accesso va alla home.
export function AccessoPage() {
  const { utente, inAttesa } = useAuth();
  const [modo, setModo] = useState("accedi");
  useClasseBody("page--accesso");

  if (inAttesa) return <Attesa />;
  if (utente) return <Navigate to="/" replace />;

  return (
    <>
      <header className="band band--page">
        <div className="band__glow" aria-hidden="true" />
        <div className="band__inner shell">
          <div className="pagehead">
            <p className="pagehead__brand">habitforge</p>
            <h1 className="pagehead__title">Accesso</h1>
          </div>
        </div>
      </header>
      <main className="page-main accesso">
        <p className="accesso__intro">Le abitudini si forgiano un giorno alla volta. Entra per ritrovare le tue.</p>
        <Filtri voci={MODI} scelto={modo} onScegli={setModo} etichetta="Cosa vuoi fare" />
        <FormAccesso key={modo} modo={modo} />
        {modo !== "recupera" && <AccessoGoogle />}
      </main>
    </>
  );
}
