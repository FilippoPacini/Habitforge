import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useData } from "../../hooks/useData.js";
import { useOnline } from "../../hooks/useOnline.js";
import { DOMANDA_RESOCONTO, contesto, prompt, ripulisci } from "../../logic/coach.js";
import { noteRecenti } from "../../services/db.js";
import { chiediAGemini } from "../../services/gemini.js";

const ATTESA_PREFETCH = 3000; // ms sulla pagina prima di chiedere le note
let progressivo = 0;

// La logica della chat. Il coach non ha memoria: ogni domanda manda a Gemini
// un prompt solo con i dati dell'utente e gli ultimi 3 messaggi (logic/coach.js).
//
// I dati non devono far aspettare: abitudini e obiettivi sono già in memoria
// (DataProvider, cache first); le note del diario si chiedono a Firestore
// dopo 3 secondi sulla pagina, NETWORK FIRST (dati freschi, la cache solo se
// la rete non c'è). All'invio si aspetta quella stessa promise.
export function useCoach() {
  const { utente } = useAuth();
  const dati = useData();
  const online = useOnline();
  const [messaggi, setMessaggi] = useState([]);
  const [pensa, setPensa] = useState(false);
  const note = useRef(null); // la promise delle note: una sola richiesta

  const uid = utente.uid;
  const caricaNote = useCallback(() => (note.current ||= noteRecenti(uid, 5).catch(() => ({ note: [] }))), [uid]);

  useEffect(() => {
    const timer = setTimeout(caricaNote, ATTESA_PREFETCH);
    return () => clearTimeout(timer);
  }, [caricaNote]);

  const aggiungi = (chi, testo, errore = false) => setMessaggi((m) => [...m, { id: ++progressivo, chi, testo, errore }]);

  async function invia(domanda) {
    const storia = messaggi.filter((m) => !m.errore);
    aggiungi("tu", domanda);
    setPensa(true);
    try {
      const { note: recenti } = await caricaNote();
      const datiUtente = contesto({ ...dati, note: recenti }, new Date());
      aggiungi("coach", ripulisci(await chiediAGemini(prompt(datiUtente, storia, domanda))));
    } catch (errore) {
      const offline = errore.message === "offline";
      aggiungi("coach", offline ? "Sei offline: per risponderti ho bisogno della rete." : "Non riesco a risponderti adesso. Riprova tra poco.", true);
    } finally {
      setPensa(false);
    }
  }

  return {
    messaggi,
    pronto: dati.pronto,
    stato: !online ? "offline" : pensa ? "pensa" : "pronto",
    invia,
  };
}

// /coach?chiedi=resoconto (il bottone della home): la domanda parte da sola,
// una volta sola, appena i dati sono pronti. Poi il parametro sparisce, così
// ricaricare la pagina non la rimanda.
export function useResocontoDaHome(coach) {
  const [parametri, setParametri] = useSearchParams();
  const mandato = useRef(false); // StrictMode esegue gli effetti due volte
  const chiede = parametri.get("chiedi") === "resoconto";

  useEffect(() => {
    if (!chiede || !coach.pronto || mandato.current) return;
    mandato.current = true;
    setParametri({}, { replace: true });
    coach.invia(DOMANDA_RESOCONTO);
  }, [chiede, coach, setParametri]);
}
