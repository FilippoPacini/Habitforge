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

export function chiave(data) {
  return `${data.getFullYear()}-${dueCifre(data.getMonth() + 1)}-${dueCifre(data.getDate())}`;
}

export function daChiave(k) {
  const [a, m, g] = k.split("-").map(Number);
  return new Date(a, m - 1, g);
}

// 1 = lunedì … 7 = domenica (getDay() parte dalla domenica = 0)
export function giornoIso(data) {
  const g = data.getDay();
  return g === 0 ? 7 : g;
}

export function aggiungiGiorni(data, n) {
  const x = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

export function dataBreve(data) {
  return `${data.getDate()} ${MESI[data.getMonth()]} ${data.getFullYear()}`;
}

export function dataLunga(k) {
  const d = daChiave(k);
  return `${d.getDate()} ${MESI_LUNGHI[d.getMonth()]} ${d.getFullYear()}`;
}

export const oggiChiave = () => chiave(new Date());
