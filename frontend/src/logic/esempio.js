// I dati di esempio (quelli dell'app originale, js/dati.js e js/diario.js),
// con le date calcolate a partire da oggi: un account nuovo li carica dal
// pannello del profilo per vedere l'app piena. Gli id sono fissi, quindi
// ricaricarli sovrascrive invece di duplicare.

import { aggiungiGiorni, chiave } from "./date.js";
import { previstaIl } from "./abitudini.js";
import { conteggi } from "./obiettivi.js";

// numero pseudo-casuale fra 0 e 1, sempre lo stesso per lo stesso n
function caso(n) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function datiEsempio(oggi) {
  const fa = (giorni) => chiave(aggiungiGiorni(oggi, -giorni));

  const abitudini = [
    { id: "es-a1", nome: "Corsa mattutina", giorni: [1, 3, 5], inizio: fa(170), inPausa: false },
    { id: "es-a2", nome: "Lettura 20 minuti", giorni: [1, 2, 3, 4, 5, 6, 7], inizio: fa(200), inPausa: false },
    { id: "es-a3", nome: "Meditazione", giorni: [1, 2, 3, 4, 5], inizio: fa(150), inPausa: false },
    { id: "es-a4", nome: "Palestra", giorni: [2, 4, 6], inizio: fa(190), inPausa: false },
    { id: "es-a5", nome: "Spagnolo", giorni: [1, 3], inizio: fa(120), inPausa: true },
    { id: "es-a6", nome: "Nuoto", giorni: [6], inizio: chiave(aggiungiGiorni(oggi, 30)), inPausa: false },
    { id: "es-a7", nome: "Diario serale", giorni: [1, 2, 3, 4, 5, 6, 7], inizio: fa(90), inPausa: false },
  ];

  // circa due giorni su tre fatti; oggi niente, così la tendina ha da spuntare
  const completamenti = [];
  for (let i = 1; i <= 200; i++) {
    const d = aggiungiGiorni(oggi, -i);
    const ids = abitudini.filter((a, j) => previstaIl(a, d) && caso(i * 7 + j) < 0.68).map((a) => a.id);
    if (ids.length) completamenti.push({ id: chiave(d), abitudini: ids });
  }

  const parte = (id, nome, target, fatti, abitudine = null, dal = null) => ({ id, nome, target, fatti, abitudine, dal });
  const obiettivi = [
    {
      id: "es-o1",
      nome: "Aumentare massa magra",
      nota: "Più 3 kg di massa magra entro maggio, senza perdere il fiato.",
      target: null,
      fatti: 0,
      sotto: [
        parte("es-s1", "Palestra", 72, 0, "es-a4", fa(90)),
        parte("es-s2", "140 g di proteine al giorno", 180, 96),
        parte("es-s3", "Dormire 8 ore", 60, 52),
      ],
      completatoIl: null,
      creatoIl: fa(90),
    },
    {
      id: "es-o2",
      nome: "Correre una mezza maratona",
      nota: "21,1 km sotto le due ore.",
      target: null,
      fatti: 0,
      sotto: [parte("es-s4", "Corsa mattutina", 90, 0, "es-a1", fa(100)), parte("es-s5", "Un'uscita lunga da 15 km", 1, 0)],
      completatoIl: null,
      creatoIl: fa(100),
    },
    {
      id: "es-o3",
      nome: "500 parole di spagnolo",
      nota: "Abbastanza per ordinare, chiedere e capire la risposta.",
      target: 500,
      fatti: 180,
      sotto: [],
      completatoIl: null,
      creatoIl: fa(120),
    },
    {
      id: "es-o4",
      nome: "Leggere 12 libri",
      nota: "Uno al mese, finiti davvero.",
      target: 12,
      fatti: 12,
      sotto: [],
      completatoIl: fa(111),
      creatoIl: fa(200),
    },
    {
      id: "es-o5",
      nome: "Meditare 100 sessioni",
      nota: "Dieci minuti, ogni mattina lavorativa.",
      target: null,
      fatti: 0,
      sotto: [parte("es-s6", "Meditazione", 100, 100), parte("es-s7", "Respirazione guidata", 20, 20)],
      completatoIl: fa(12),
      creatoIl: fa(150),
    },
  ];

  const blocco = (id, titolo, descrizione, genitore = null) => ({ id, titolo, descrizione, genitore });
  const blocchi = [
    blocco("es-b1", "Lavoro", "Piani del trimestre, riunioni, appunti da riordinare"),
    blocco("es-b2", "Sprint 42", "Stime, tagli e cosa è davvero entrato", "es-b1"),
    blocco("es-b3", "Allenamento", "Serie, carichi e come stavo il giorno dopo"),
    blocco("es-b4", "Lettura", "Frasi che voglio ritrovare e perché"),
    blocco("es-b5", "Saggi", "Quelli che hanno cambiato qualcosa", "es-b4"),
    blocco("es-b6", "Idee", "Cose nate in mezzo ad altro, tenute lì"),
  ];

  const nota = (id, giorni, blocco, testo) => ({ id, data: fa(giorni), blocco, testo });
  const note = [
    nota("es-n1", 1, "es-b1", "Rivisto il piano del trimestre: tre obiettivi invece di cinque. Gli altri due non erano obiettivi, erano desideri."),
    nota("es-n2", 6, "es-b1", "La riunione del lunedì funziona meglio se la chiudo con una domanda sola invece che con un riassunto."),
    nota("es-n3", 3, "es-b2", "Stimate male le migrazioni: due giorni diventati quattro. La parte lenta non era il codice, era decidere lo schema."),
    nota("es-n4", 2, "es-b3", "Panca 4x6 a 70. La quarta serie è venuta meglio della terza, il che non ha senso, ma è andata così."),
    nota("es-n5", 8, "es-b3", "Saltata la seduta. Lo scrivo qui perché saltarla senza scriverlo è come non averla mai programmata."),
    nota("es-n6", 4, "es-b4", "Finito il romanzo di ottobre. Le ultime trenta pagine valevano le prime duecento."),
    nota("es-n7", 5, "es-b5", "Capitolo sulle abitudini: la parte utile non è la motivazione, è ridurre l'attrito del primo gesto."),
    nota("es-n8", 9, "es-b6", "Un diario che mostra una nota a caso al giorno. Niente ricerca, niente ordine."),
    nota("es-n9", 0, null, "Il momento in cui mi viene voglia di saltare l'allenamento è sempre lo stesso: le sette di sera, appena mi siedo. Se non mi siedo, non succede."),
    nota("es-n10", 4, null, "Ho riletto gli appunti del mese scorso. Metà delle cose che mi sembravano urgenti non le ricordo nemmeno."),
    nota("es-n11", 40, null, "Tenere una nota corta costa dieci secondi. Riscrivere a memoria una cosa persa costa mezz'ora. Non è una gara alla pari."),
    nota("es-n12", 500, null, "Prima nota di tutte. Scritta per vedere se scriverla serviva a qualcosa: più di un anno dopo la rileggo, quindi serviva."),
    // una nota lunga: parte chiusa a tre righe, con la freccetta per aprirla
    nota(
      "es-n13",
      15,
      null,
      "Settimana strana. Lunedì e martedì tutto in ordine: corsa, lettura, meditazione, perfino il diario la sera. Mercoledì è saltato tutto per una riunione finita alle nove, e giovedì mi sono accorto che il problema non era la riunione ma il fatto di non avere un piano per i giorni storti. Quindi da ora c'è una versione minima di ogni abitudine: cinque minuti di lettura, dieci di camminata, tre respiri. Non conta come una giornata piena, ma conta come non aver rotto la catena. Venerdì l'ho provata ed è bastata.",
    ),
  ];

  // `target` e `fatti` di un obiettivo sono il progresso salvato, cioè la somma
  // delle sue parti (logic/obiettivi.js, regola 7): lo si calcola qui sui dati
  // appena generati, invece di scriverlo a mano in ogni obiettivo.
  const comp = Object.fromEntries(completamenti.map((d) => [d.id, d.abitudini]));
  const conProgresso = obiettivi.map((o) => (o.sotto.length ? { ...o, ...conteggi(o, comp) } : o));

  return { abitudini, completamenti, obiettivi: conProgresso, blocchi, note };
}
