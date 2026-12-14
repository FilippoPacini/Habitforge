// La griglia della costanza (pagina Abitudini): sei mesi di giorni, una
// casella per giorno, settimane in colonna da lunedì a domenica. Il verde
// cresce con il rapporto fra abitudini fatte e previste; i giorni in cui si è
// completato un obiettivo sono caselle d'oro. Prima i livelli erano finti
// (pseudo-casuali), qui vengono dai completamenti veri.

import { MESI, MESI_LUNGHI, aggiungiGiorni, chiave, daChiave, dataBreve } from "./date.js";
import { fatteDelGiorno, taskDelGiorno } from "./abitudini.js";
import { oroPerGiorno } from "./obiettivi.js";

export const CELLA = 24; // = --hm-cella
const GAP = 6; // = --hm-gap
export const PASSO = CELLA + GAP;
export const MONETA = CELLA * 2; // = --hm-moneta

// livello(previste, fatte) → "none" | "0" | "1" | "2" | "3" | "4"
// Quanto verde ha la casella: dal rapporto fra fatte e previste.
function livello(previste, fatte) {
  if (previste === 0) return "none";
  const q = fatte / previste;
  if (q === 0) return "0";
  if (q < 0.5) return "1";
  if (q < 0.75) return "2";
  if (q < 1) return "3";
  return "4";
}

// griglia(oggi, offset, { abitudini, completamenti, obiettivi })
//   → { inizio, fine, etichetta, settimane: [{ mese, giorni: [...] }] }
// in : la data di oggi, quale finestra di sei mesi, e i tre insiemi di dati.
// out: la struttura già pronta da disegnare: una colonna per settimana, sette
//      caselle per colonna, ognuna con livello, oro, previste e fatte.
//      Il componente Costanza non calcola niente: cicla e basta.
// oggi: Date; offset: 0 = i sei mesi che finiscono oggi, 1 = i sei prima…
export function griglia(oggi, offset, { abitudini, completamenti, obiettivi }) {
  const today = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  let fine = new Date(today);
  fine.setMonth(fine.getMonth() - 6 * offset);
  const inizio = new Date(fine);
  inizio.setMonth(inizio.getMonth() - 6);
  inizio.setDate(inizio.getDate() + 1);
  if (fine > today) fine = today;

  const kInizio = chiave(inizio);
  const kFine = chiave(fine);
  const oro = oroPerGiorno(obiettivi);
  const settimane = [];
  let lunedi = aggiungiGiorni(inizio, -((inizio.getDay() + 6) % 7));

  while (lunedi <= fine) {
    const giorni = [];
    let mese = "";
    for (let riga = 0; riga < 7; riga++) {
      const d = aggiungiGiorni(lunedi, riga);
      const k = chiave(d);
      if (k < kInizio || k > kFine) {
        giorni.push({ data: k, fuori: true });
        continue;
      }
      if (d.getDate() === 1) mese = MESI[d.getMonth()];
      const previste = taskDelGiorno(abitudini, d).length;
      const fatte = fatteDelGiorno(abitudini, completamenti, d).length;
      giorni.push({
        data: k,
        fuori: false,
        riga,
        colonna: settimane.length,
        livello: livello(previste, fatte),
        oro: Boolean(oro[k]),
        obiettivo: oro[k] ? oro[k].join(", ") : null,
        previste,
        fatte,
      });
    }
    settimane.push({ mese, giorni });
    lunedi = aggiungiGiorni(lunedi, 7);
  }

  // la prima colonna prende il nome del suo mese solo se il primo del mese
  // dopo è lontano almeno tre settimane, se no le due etichette si toccano
  if (settimane.length && !settimane[0].mese && !settimane[1]?.mese && !settimane[2]?.mese) {
    settimane[0].mese = MESI[inizio.getMonth()];
  }

  return { inizio: kInizio, fine: kFine, etichetta: `${dataBreve(inizio)} – ${dataBreve(fine)}`, settimane };
}

// dettaglio(giorno) → "14 dicembre 2026 · 2 di 3 abitudini · Obiettivo raggiunto: …"
// in : una delle caselle costruite da griglia().
// La riga di dettaglio sotto la griglia.
export function dettaglio(giorno) {
  const d = daChiave(giorno.data);
  let testo = `${d.getDate()} ${MESI_LUNGHI[d.getMonth()]} ${d.getFullYear()}`;
  testo += ` · ${giorno.previste ? `${giorno.fatte} di ${giorno.previste} abitudini` : "giorno di riposo"}`;
  if (giorno.oro) testo += ` · Obiettivo raggiunto: ${giorno.obiettivo}`;
  return testo;
}
