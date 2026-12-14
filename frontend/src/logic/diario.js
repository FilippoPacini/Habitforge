// Logica del diario, senza React e senza Firebase.
//
// Blocco note (users/{uid}/blocchi/{id}):  { id, titolo, descrizione, genitore }
//   genitore: l'id del blocco che lo contiene, o null se sta in cima.
// Nota (users/{uid}/note/{id}):             { id, testo, data, blocco }
//   blocco: l'id del blocco, o null se è una «nota casuale».
// I blocchi sono un albero: un blocco contiene note e altri blocchi.

import { chiave, dataLunga } from "./date.js";

// figli(blocchi, idGenitore) → i blocchi contenuti in quello
// in : l'array piatto di TUTTI i blocchi e l'id del genitore (null = in cima).
// out: solo i figli diretti. L'albero non esiste da nessuna parte: nessun
//      blocco sa chi sono i suoi figli, quindi si ricostruisce con questa
//      filter ogni volta che serve.
export const figli = (blocchi, idGenitore) => blocchi.filter((b) => (b.genitore || null) === idGenitore);

// noteDi(note, idBlocco) → le note di quel blocco, dalla più recente
// in : tutte le note e l'id del blocco; null = le note casuali.
export const noteDi = (note, idBlocco) =>
  note.filter((n) => (n.blocco || null) === idBlocco).sort((a, b) => b.data.localeCompare(a.data));

// contaNote(blocchi, note, idBlocco) → un numero
// in : tutti i blocchi, tutte le note, l'id del blocco.
// out: quante note ci sono DENTRO quel blocco, sottoblocchi compresi.
// Il conteggio include le note dei sottoblocchi: deve dire quanto c'è dentro
// al blocco, non quanto c'è in superficie. Qui la ricorsione.
export function contaNote(blocchi, note, idBlocco) {
  return noteDi(note, idBlocco).length + figli(blocchi, idBlocco).reduce((somma, b) => somma + contaNote(blocchi, note, b.id), 0);
}

// etichettaConteggio(3) → "3 note" · etichettaConteggio(1) → "1 nota"
export const etichettaConteggio = (n) => (n === 1 ? "1 nota" : `${n} note`);

// Gli id di un blocco e di tutti i suoi discendenti. Serve all'eliminazione:
// i figli non sono scritti da nessuna parte (ogni blocco sa solo chi è il
// suo genitore), quindi il sottoalbero si cerca scendendo, come contaNote.
// sottoalbero(blocchi, idBlocco) → [idBlocco, ...gli id di tutti i discendenti]
// in : tutti i blocchi e la radice da cui partire.
// out: un elenco piatto di id, lui compreso.
export const sottoalbero = (blocchi, idBlocco) => [idBlocco, ...figli(blocchi, idBlocco).flatMap((b) => sottoalbero(blocchi, b.id))];

// Tutto quello che se ne va insieme a un blocco: lui, i suoi discendenti e le
// note che stanno in uno qualsiasi di loro. Senza le note, resterebbero in
// archivio puntando a un blocco che non esiste più: invisibili, perché la
// pagina mostra i blocchi senza genitore e le note senza blocco, non quelle
// con un puntatore rotto.
// daEliminare(blocchi, note, idBlocco) → { idBlocchi: [...], idNote: [...] }
// in : tutti i blocchi, tutte le note (quelle già in memoria: nessuna lettura
//      in più su Firestore) e il blocco che si vuole cancellare.
// out: tutto quello che se ne va insieme a lui. Questo oggetto lo mangia
//      services/db.js → eliminaBlocchi, che lo cancella in un colpo solo.
export function daEliminare(blocchi, note, idBlocco) {
  const idBlocchi = sottoalbero(blocchi, idBlocco);
  return { idBlocchi, idNote: note.filter((n) => idBlocchi.includes(n.blocco)).map((n) => n.id) };
}

// Tutti i blocchi in un elenco piatto, ognuno con il suo percorso
// ("Lavoro › Sprint 42"): serve alle <select> dei form.
// blocchiConPercorso(blocchi) → [{ id, percorso: "Lavoro › Sprint 42" }, ...]
// in : tutti i blocchi. Gli altri due parametri non si passano: servono alla
//      ricorsione per sapere a che livello è e cosa scrivere davanti.
// out: l'elenco piatto per le <option> delle tendine dei form.
export function blocchiConPercorso(blocchi, idGenitore = null, prefisso = "") {
  return figli(blocchi, idGenitore).flatMap((b) => {
    const percorso = prefisso ? `${prefisso} › ${b.titolo}` : b.titolo;
    return [{ id: b.id, percorso }, ...blocchiConPercorso(blocchi, b.id, percorso)];
  });
}

// soglia("mese" | "anno" | altro, oggi) → la data minima, o null se non si filtra.
// "ultimo mese" e "ultimo anno" si contano da oggi.
function soglia(periodo, oggi) {
  const d = new Date(oggi);
  if (periodo === "mese") d.setMonth(d.getMonth() - 1);
  else if (periodo === "anno") d.setFullYear(d.getFullYear() - 1);
  else return null;
  return d;
}

// noteCasuali(note, { ordine, periodo }, oggi) → l'elenco da disegnare
// in : tutte le note; i due filtri scelti nella pagina ("recenti"|"vecchie" e
//      "tutto"|"anno"|"mese"); e la data di oggi, passata da fuori perché la
//      funzione resti pura e si possa testare con una data finta.
// out: solo le note casuali (blocco = null), filtrate per periodo e ordinate.
//      Non è stato: la pagina la richiama a ogni render.
export function noteCasuali(note, { ordine, periodo }, oggi) {
  const min = soglia(periodo, oggi);
  const kMin = min ? chiave(min) : "";
  const scelte = noteDi(note, null).filter((n) => n.data >= kMin);
  return ordine === "vecchie" ? scelte.reverse() : scelte;
}

export const etichettaData = (k) => dataLunga(k);
