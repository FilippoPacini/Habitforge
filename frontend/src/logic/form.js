// I form dell'app, lato logica pura: leggere i campi e dire se ci sono errori.
// Niente React e niente Firebase, come tutto quello che sta in logic/.

// leggiForm(form, multipli) → { nomeCampo: valore, ... }
// in : l'elemento <form> vero (di solito e.currentTarget dentro l'onSubmit) e
//      l'elenco dei name che possono comparire più volte.
// out: un oggetto con tutti i campi. I name elencati in `multipli` diventano
//      array, gli altri stringhe.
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
// haErrori({ nome: null, giorni: "Scegli almeno un giorno." }) → true
// in : la mappa campo → messaggio prodotta dalle funzioni erroriXxx.
// out: true se almeno un campo ha un messaggio, cioè se NON si può salvare.
export const haErrori = (errori) => Object.values(errori).some(Boolean);
