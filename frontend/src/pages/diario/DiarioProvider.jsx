// Due tipi di stato:
//   · i DATI, che vengono da Firestore: blocchi e note;
//   · lo stato dell'INTERFACCIA: quale blocco è aperto e quale form è aperto.

import { useMemo, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useCollezione } from "../../hooks/useCollezione.js";
import { oggiChiave } from "../../logic/date.js";
import { daEliminare } from "../../logic/diario.js";
import * as db from "../../services/db.js";
import { DiarioContext } from "./useDiario.js";

export function DiarioProvider({ children }) {
  const { utente } = useAuth();
  const uid = utente.uid;

  // --- DATI: ascolto in tempo reale di due collezioni (useCollezione usa
  // onSnapshot). Ogni volta che su Firestore cambia qualcosa,
  // anche per una nostra scrittura, questi valori si aggiornano e la pagina
  // si ridisegna da sola.
  const blocchi = useCollezione(uid, "blocchi");
  const note = useCollezione(uid, "note");

  // --- INTERFACCIA (useState)
  // pila: i blocchi aperti uno dentro l'altro, [] = modale chiuso.
  //   [] → apriBlocco("lavoro") → ["lavoro"] → entraNelBlocco("sprint") → ["lavoro", "sprint"]
  const [pila, setPila] = useState([]);
  // formAperto: null | "nota" | "blocco" | "casuale"
  const [formAperto, setFormAperto] = useState(null);

  // Il valore del contesto dentro useMemo, come in providers/DataProvider.jsx:
  // senza, sarebbe un oggetto nuovo a ogni render del provider, e un oggetto
  // nuovo fa ridisegnare tutti i componenti che leggono il contesto, anche
  // quando i dati e lo stato sono gli stessi di prima. Le dipendenze qui sotto
  // sono tutto quello che il valore usa: react-hooks/exhaustive-deps le
  // controlla, quindi aggiungendo un campo non si può dimenticare la sua.

  //IMPACCHETTA TUTTO DENTRO VALORE
  const valore = useMemo(() => {
    // null finché i dati non arrivano: allora la pagina mostra «Carico…»
    const listaBlocchi = blocchi || [];
    const listaNote = note || [];

    return {
      pronto: Boolean(blocchi && note),
      blocchi: listaBlocchi,
      note: listaNote,

      // il modale dei blocchi
      pila,
      // Le quattro mosse della navigazione. Prendono un id (o un indice) e
      // non restituiscono niente: riscrivono `pila`, e il modale si ridisegna
      // da solo perché guarda sempre l'ultimo elemento.
      apriBlocco: (id) => setPila([id]),
      entraNelBlocco: (id) => setPila([...pila, id]),
      tornaAlLivello: (i) => setPila(pila.slice(0, i + 1)), //tengo elementi dall'indice zero all'indice i compreso
      chiudiBlocchi: () => setPila([]),

      // i form di «Aggiungi una nota»
      formAperto,
      apriForm: setFormAperto,
      chiudiForm: () => setFormAperto(null),

      // scritture su Firestore (services/db.js). Non serve aggiornare nessuno
      // stato a mano: la nota nuova torna indietro da onSnapshot.
      // creaNota(testo, idBlocco | null) → l'id della nota appena creata
      // creaBlocco({ titolo, descrizione, genitore }) → l'id del blocco creato
      // eliminaBlocco(id) → niente
      // Nessuna delle tre aggiorna uno stato: il dato nuovo torna da onSnapshot.
      creaNota: (testo, blocco) =>
        db.creaNota(uid, { testo: testo.trim(), data: oggiChiave(), blocco: blocco || null }),
      creaBlocco: ({ titolo, descrizione, genitore }) =>
        db.creaBlocco(uid, { titolo: titolo.trim(), descrizione: descrizione.trim(), genitore: genitore || null }),

      // Il sottoalbero da cancellare lo calcola la logica sui dati che sono già
      // qui in memoria: nessuna lettura in più. La pila non va riparata, perché
      // la × sta solo sulle schede e una scheda non è mai un blocco aperto.
      eliminaBlocco: (id) => db.eliminaBlocchi(uid, daEliminare(listaBlocchi, listaNote, id)),
    };
  }, [uid, blocchi, note, pila, formAperto]);

  return <DiarioContext value={valore}>{children}</DiarioContext>;
}
