// Date come chiavi "AAAA-MM-GG" nell'ora locale.
// toISOString() darebbe la data UTC: poco dopo mezzanotte in Italia sarebbe
// ancora ieri. Il confronto fra stringhe "AAAA-MM-GG" è anche un confronto
// fra date, perché il formato va dal più grande al più piccolo.

export const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
export const MESI_LUNGHI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

const dueCifre = (n) => String(n).padStart(2, "0");

// chiave(new Date()) → "2026-12-14"
// in : un oggetto Date. out: la chiave con cui le date si salvano su Firestore.
export function chiave(data) {
  return `${data.getFullYear()}-${dueCifre(data.getMonth() + 1)}-${dueCifre(data.getDate())}`;
}

// daChiave("2026-12-14") → Date(2026, 11, 14) — il giro opposto di chiave().
export function daChiave(k) {
  const [a, m, g] = k.split("-").map(Number);
  return new Date(a, m - 1, g);
}

// giornoIso(data) → 1..7, lo stesso formato del campo `giorni` delle abitudini.
// 1 = lunedì … 7 = domenica (getDay() parte dalla domenica = 0)
export function giornoIso(data) {
  const g = data.getDay();
  return g === 0 ? 7 : g;
}

// aggiungiGiorni(data, n) → una Date nuova, n giorni dopo (o prima se n < 0).
// Non modifica quella che riceve: ne costruisce un'altra a mezzanotte locale.
export function aggiungiGiorni(data, n) {
  const x = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

// dataBreve(Date) → "14 dic 2026"   (da Date)
export function dataBreve(data) {
  return `${data.getDate()} ${MESI[data.getMonth()]} ${data.getFullYear()}`;
}

// dataLunga("2026-12-14") → "14 dicembre 2026"   (da chiave)
export function dataLunga(k) {
  const d = daChiave(k);
  return `${d.getDate()} ${MESI_LUNGHI[d.getMonth()]} ${d.getFullYear()}`;
}

export const oggiChiave = () => chiave(new Date());
