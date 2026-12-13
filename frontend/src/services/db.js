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

const coll = (uid, nome) => collection(db, "users", uid, nome);
const documento = (uid, nome, id) => doc(db, "users", uid, nome, id);

// CACHE FIRST. Con la persistenza attiva onSnapshot chiama la callback prima
// con i dati della cache locale, subito, anche offline, e poi di nuovo quando
// arrivano quelli del server.
export function ascolta(uid, nome, callback, quandoErrore) {
  return onSnapshot(
    coll(uid, nome),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    quandoErrore,
  );
}

// NETWORK FIRST. Prima il server; se la rete non c'è, la cache.
// La usa il coach, che deve ragionare sui dati più freschi.
async function leggiNetworkFirst(q) {
  try {
    return await getDocsFromServer(q);
  } catch {
    return getDocsFromCache(q);
  }
}

export async function noteRecenti(uid, quante = 5) {
  const snap = await leggiNetworkFirst(query(coll(uid, "note"), orderBy("data", "desc"), limit(quante)));
  return { note: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
}

// L'id lo genera il client (la "doc reference"): così si conosce
// subito, anche offline, senza aspettare il server.
function crea(uid, nome, dati) {
  const ref = doc(coll(uid, nome));
  setDoc(ref, dati).catch(console.error);
  return ref.id;
}

/* --- abitudini e spunte --- */

export const creaAbitudine = (uid, dati) => crea(uid, "abitudini", dati);
export const eliminaAbitudine = (uid, id) => deleteDoc(documento(uid, "abitudini", id));
export const impostaPausa = (uid, id, inPausa) => updateDoc(documento(uid, "abitudini", id), { inPausa });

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
export function eliminaBlocchi(uid, { idBlocchi, idNote }) {
  const batch = writeBatch(db);
  for (const id of idNote) batch.delete(documento(uid, "note", id));
  for (const id of idBlocchi) batch.delete(documento(uid, "blocchi", id));
  batch.commit().catch(console.error);
}

/* --- dati di esempio: una scrittura sola, atomica (writeBatch) --- */

export async function scriviEsempio(uid, esempio) {
  const batch = writeBatch(db);
  for (const [nome, elementi] of Object.entries(esempio)) {
    for (const { id, ...dati } of elementi) batch.set(documento(uid, nome, id), dati);
  }
  await batch.commit();
}
