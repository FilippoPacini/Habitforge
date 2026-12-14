// Logica delle abitudini, senza React e senza Firebase: funzioni pure.
//
// Abitudine (documento Firestore users/{uid}/abitudini/{id}):
//   { id, nome, giorni: [1..7], inizio: "AAAA-MM-GG", inPausa: boolean }
//   giorni: 1 = lunedì … 7 = domenica.
// Un'abitudine non si modifica: si crea, si mette in pausa / si riprende, si
// elimina. Lo stato «futura» non si salva: si ricava da inizio > oggi.
//
// Completamenti (users/{uid}/completamenti/{AAAA-MM-GG}):
//   { abitudini: [id, ...] }   in memoria: { "AAAA-MM-GG": [id, ...] }

import { chiave, giornoIso } from "./date.js";

export const GIORNI_BREVI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
export const STATO_LABEL = { attiva: "Attiva", "in-pausa": "In pausa", futura: "Futura" };
const FILTRO_STATO = { attive: "attiva", "in-pausa": "in-pausa", future: "futura" };

// statoAbitudine(abitudine, oggiK) → "attiva" | "in-pausa" | "futura"
// in : l'abitudine e la chiave di oggi.
// out: lo stato, che NON è salvato da nessuna parte: si ricava ogni volta da
//      inPausa e dalla data d'inizio.
export function statoAbitudine(abitudine, oggiK) {
  if (abitudine.inPausa) return "in-pausa";
  return abitudine.inizio > oggiK ? "futura" : "attiva";
}

// previstaIl(abitudine, data) → true/false
// in : un'abitudine e una Date qualsiasi (anche passata o futura).
// Prevista in quel giorno: non in pausa, già iniziata, giorno della settimana giusto.
export function previstaIl(abitudine, data) {
  return !abitudine.inPausa && abitudine.inizio <= chiave(data) && abitudine.giorni.includes(giornoIso(data));
}

// taskDelGiorno(abitudini, data) → le abitudini previste quel giorno.
export function taskDelGiorno(abitudini, data) {
  return abitudini.filter((a) => previstaIl(a, data));
}

// fatteDelGiorno(abitudini, completamenti, data) → quelle davvero fatte
// in : le abitudini, la mappa { "AAAA-MM-GG": [idAbitudine, ...] } e il giorno.
// Le abitudini previste quel giorno e spuntate (gli id che non sono più
// previsti, per esempio di un'abitudine messa in pausa, non contano).
export function fatteDelGiorno(abitudini, completamenti, data) {
  const spuntate = completamenti[chiave(data)] || [];
  return taskDelGiorno(abitudini, data).filter((a) => spuntate.includes(a.id));
}

export function riepilogo(fatte, totale) {
  if (totale === 0) return "Oggi è un giorno di riposo";
  if (fatte === totale) return `Tutte fatte: ${fatte} di ${totale}`;
  return `${fatte} di ${totale} fatte`;
}

// filtra(abitudini, filtro, oggiK) → il sottoinsieme da mostrare
// in : il filtro scelto nella pagina:
// "attive" | "in-pausa" | "future" | "tutte"
export function filtra(abitudini, filtro, oggiK) {
  if (filtro === "tutte") return abitudini;
  return abitudini.filter((a) => statoAbitudine(a, oggiK) === FILTRO_STATO[filtro]);
}

// numeriGiorni(["1", "3", "3"]) → [1, 3]
// I giorni come numeri 1..7, senza doppioni e in ordine (dal form arrivano stringhe).
function numeriGiorni(giorni) {
  const numeri = (giorni || []).map((g) => parseInt(g, 10)).filter((n) => n >= 1 && n <= 7);
  return [...new Set(numeri)].sort((a, b) => a - b);
}

// etichettaGiorni([1, 3, 5]) → "Lun · Mer · Ven"  (tutti e sette → "Tutti i giorni")
export function etichettaGiorni(giorni) {
  const g = numeriGiorni(giorni);
  if (g.length === 7) return "Tutti i giorni";
  return g.map((n) => GIORNI_BREVI[n - 1]).join(" · ");
}

// erroriAbitudine(campi) → { nome: msg|null, giorni: msg|null, volte: msg|null }
// in : i campi grezzi del form, così come li restituisce leggiForm.
// out: la mappa campo → messaggio che poi passa a haErrori.
// Errori campo per campo (null = va bene). Se l'abitudine si lega a un
// obiettivo serve anche quante volte conta per quell'obiettivo.
export function erroriAbitudine(campi) {
  const volte = parseInt(campi.volte, 10);
  return {
    nome: campi.nome?.trim() ? null : "Dai un nome all'abitudine.",
    giorni: numeriGiorni(campi.giorni).length ? null : "Scegli almeno un giorno.",
    volte: !campi.obiettivo || volte >= 1 ? null : "Scrivi quante volte conta per l'obiettivo (almeno 1).",
  };
}

// nuovaAbitudine(campi, oggiK) → il documento da salvare
// in : i campi del form (già validati) e la chiave di oggi.
// out: { nome, giorni, inizio, inPausa }: esattamente i quattro campi che le
//      Security Rules accettano per un'abitudine, niente di più.
export function nuovaAbitudine(campi, oggiK) {
  return {
    nome: campi.nome.trim(),
    giorni: numeriGiorni(campi.giorni),
    inizio: /^\d{4}-\d{2}-\d{2}$/.test(campi.inizio || "") ? campi.inizio : oggiK,
    inPausa: false,
  };
}
