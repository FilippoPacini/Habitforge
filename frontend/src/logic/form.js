// I form dell'app, lato logica pura: leggere i campi e dire se ci sono errori.
// Niente React e niente Firebase, come tutto quello che sta in logic/.

// Legge un <form> in un oggetto semplice con FormData (MDN: FormData).
// I nomi in `multipli` (es. le checkbox "giorni") diventano array.
export function leggiForm(form, multipli = []) {
  const dati = new FormData(form);
  const campi = Object.fromEntries(dati);
  for (const nome of multipli) campi[nome] = dati.getAll(nome);
  return campi;
}

// Gli errori sono una mappa «campo → messaggio», con null dove va bene:
// questa dice se ce n'è almeno uno. La usano tutti e tre i form dell'app
// (abitudini, obiettivi, diario), perciò sta qui e non dentro la logica di
// una feature sola.
export const haErrori = (errori) => Object.values(errori).some(Boolean);
