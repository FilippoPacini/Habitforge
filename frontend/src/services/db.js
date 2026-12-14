// Tutte le letture e scritture su Firestore. I componenti non
// importano mai "firebase/firestore": passano da qui (o dai provider).
//
// Ogni utente ha il suo sotto-albero, protetto dalle Security Rules:
//   users/{uid}                          { nome, email }
//   users/{uid}/abitudini/{id}           { nome, giorni, inizio, inPausa }
//   users/{uid}/completamenti/{AAAA-MM-GG} { abitudini: [id] }
//   users/{uid}/obiettivi/{id}           { nome, nota, target, fatti, sotto, completatoIl, creatoIl }
//   users/{uid}/blocchi/{id}             { titolo, descrizione, genitore }
//   users/{uid}/note/{id}                { testo, data, blocco }
//
// Le scritture non si aspettano con await nei componenti: con la persistenza
// locale la modifica entra subito nella cache, onSnapshot scatta e la UI si
// aggiorna prima della risposta del server. È la «optimistic UI» della
// metodologia PWA: se la scrittura fallisce, Firestore riallinea la cache e
// la UI torna indietro da sola.
// (In quello snapshot `metadata.hasPendingWrites` sarebbe true: qui non serve
// leggerlo, perché il dato da mostrare è lo stesso.)

import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocsFromCache,
  getDocsFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase.js";

// Le due scorciatoie per i percorsi di Firestore:
//   coll("abc", "note")          → users/abc/note          (una collezione)
//   documento("abc", "note", "x") → users/abc/note/x        (un documento)
const coll = (uid, nome) => collection(db, "users", uid, nome);
const documento = (uid, nome, id) => doc(db, "users", uid, nome, id);

// CACHE FIRST. Con la persistenza attiva onSnapshot chiama la callback prima
// con i dati della cache locale, subito, anche offline, e poi di nuovo quando
// arrivano quelli del server.
// ascolta(uid, "note", quandoCambia, quandoErrore) → funzione per disiscriversi
// in : l'uid dell'utente, il nome della collezione, cosa fare a ogni cambiamento
//      (riceve l'array dei documenti) e cosa fare se Firestore rifiuta.
// out: la funzione che CHIUDE l'iscrizione. Va restituita nel cleanup di
//      useEffect, altrimenti l'ascolto resta aperto anche dopo che il
//      componente è sparito. La usa hooks/useCollezione.js.
export function ascolta(uid, nome, callback, quandoErrore) {
  return onSnapshot(
    coll(uid, nome),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    quandoErrore,
  );
}

// NETWORK FIRST. Prima il server; se la rete non c'è, la cache.
// La usa il coach, che deve ragionare sui dati più freschi.
// leggiNetworkFirst(query) → snapshot
// in : una query Firestore già costruita (collezione + ordine + limite).
// out: i documenti presi dal server; se la rete manca, quelli della cache.
async function leggiNetworkFirst(q) {
  try {
    return await getDocsFromServer(q);
  } catch {
    return getDocsFromCache(q);
  }
}

// noteRecenti(uid, quante) → { note: [{ id, testo, data, blocco }] }
// in : l'uid e quante note vuoi (5 se non lo dici).
// out: le note più recenti, cercate prima sul server. La chiama il coach.
export async function noteRecenti(uid, quante = 5) {
  const snap = await leggiNetworkFirst(query(coll(uid, "note"), orderBy("data", "desc"), limit(quante)));
  return { note: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
}

// L'id lo genera il client (la "doc reference"): così si conosce
// subito, anche offline, senza aspettare il server.
// crea(uid, "note", { testo, data, blocco }) → l'id del documento nuovo
// in : l'uid, il nome della collezione, l'oggetto da salvare.
// out: l'id, SUBITO: lo genera il client, non il server. Per questo si può
//      agganciare una nota a un blocco appena creato senza aspettare la rete.
function crea(uid, nome, dati) {
  const ref = doc(coll(uid, nome));
  setDoc(ref, dati).catch(console.error);
  return ref.id;
}

/* --- abitudini e spunte --- */

export const creaAbitudine = (uid, dati) => crea(uid, "abitudini", dati);
export const eliminaAbitudine = (uid, id) => deleteDoc(documento(uid, "abitudini", id));
export const impostaPausa = (uid, id, inPausa) => updateDoc(documento(uid, "abitudini", id), { inPausa });

// segnaSpunta(uid, "2026-12-14", idAbitudine, true) → Promise
// in : l'uid, il giorno come chiave, quale abitudine, e se è fatta o no.
// out: niente che serva a chi chiama: la spunta torna indietro da onSnapshot.
// arrayUnion / arrayRemove: due schede aperte insieme non si
// sovrascrivono le spunte a vicenda.
export const segnaSpunta = (uid, giorno, idAbitudine, fatta) =>
  setDoc(
    documento(uid, "completamenti", giorno),
    { abitudini: fatta ? arrayUnion(idAbitudine) : arrayRemove(idAbitudine) },
    { merge: true },
  );

/* --- obiettivi --- */

export const creaObiettivo = (uid, dati) => crea(uid, "obiettivi", dati);
export const aggiornaObiettivo = (uid, id, campi) => updateDoc(documento(uid, "obiettivi", id), campi);
export const eliminaObiettivo = (uid, id) => deleteDoc(documento(uid, "obiettivi", id));

/* --- diario --- */

export const creaBlocco = (uid, dati) => crea(uid, "blocchi", dati);
export const creaNota = (uid, dati) => crea(uid, "note", dati);

// Un blocco e tutto quello che contiene, in una scrittura sola e atomica
// (writeBatch): o passa tutta o non passa niente. A meta' resterebbero note e
// sottoblocchi appesi a un id cancellato, e quelli non si vedono da nessuna
// pagina. Non si aspetta con await: la cache locale si aggiorna subito e la
// pagina si ridisegna senza i blocchi cancellati prima della risposta del
// server (optimistic UI).
// eliminaBlocchi(uid, { idBlocchi: [...], idNote: [...] }) → niente
// in : l'uid e DUE elenchi di id, che arrivano già calcolati da
//      logic/diario.js → daEliminare(). Qui non si cerca niente: si cancella.
// out: niente. La pagina si ridisegna quando onSnapshot porta i dati nuovi.
export function eliminaBlocchi(uid, { idBlocchi, idNote }) {
  const batch = writeBatch(db);
  for (const id of idNote) batch.delete(documento(uid, "note", id));
  for (const id of idBlocchi) batch.delete(documento(uid, "blocchi", id));
  batch.commit().catch(console.error);
}

/* --- dati di esempio: una scrittura sola, atomica (writeBatch) --- */

// scriviEsempio(uid, { abitudini: [...], obiettivi: [...] }) → Promise
// in : l'uid e un oggetto «nome della collezione → elementi, ognuno col suo id».
// out: una promise che si risolve a scrittura finita. Qui l'await serve davvero:
//      chi chiama vuole sapere quando i dati di esempio sono pronti.
export async function scriviEsempio(uid, esempio) {
  const batch = writeBatch(db);
  for (const [nome, elementi] of Object.entries(esempio)) {
    for (const { id, ...dati } of elementi) batch.set(documento(uid, nome, id), dati);
  }
  await batch.commit();
}
