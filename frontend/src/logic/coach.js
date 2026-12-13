// Il coach: costruzione del prompt per Gemini, senza React e senza rete.
//
// Il coach non ha memoria sul server: ogni richiesta è un prompt solo, fatto
// di (1) istruzioni, (2) i dati dell'utente in JSON compatto, (3) al massimo
// gli ultimi MEMORIA messaggi della chat, (4) la domanda.

import { aggiungiGiorni, chiave } from "./date.js";
import { fatteDelGiorno, taskDelGiorno, statoAbitudine } from "./abitudini.js";
import { conteggi, percentuale } from "./obiettivi.js";

export const MEMORIA = 3;

// I messaggi pronti: si mandano con un tocco.
export const MESSAGGI_PREDEFINITI = [
  "Com'è andata oggi?",
  "Come sto andando con i miei obiettivi?",
  "Cosa posso migliorare domani?",
];

export const DOMANDA_RESOCONTO =
  "Fammi il resoconto della settimana: cosa è andato bene, cosa no e su cosa concentrarmi nei prossimi giorni.";

// I dati dell'utente, ridotti all'essenziale: mandare tutto farebbe crescere
// i token a ogni messaggio.
export function contesto({ abitudini, obiettivi, completamenti, note }, oggi) {
  const oggiK = chiave(oggi);
  const ultimi7 = Array.from({ length: 7 }, (_, i) => aggiungiGiorni(oggi, -i)).map((d) => ({
    giorno: chiave(d),
    previste: taskDelGiorno(abitudini, d).length,
    fatte: fatteDelGiorno(abitudini, completamenti, d).map((a) => a.nome),
  }));

  return {
    oggi: {
      data: oggiK,
      previste: taskDelGiorno(abitudini, oggi).map((a) => a.nome),
      fatte: fatteDelGiorno(abitudini, completamenti, oggi).map((a) => a.nome),
    },
    ultimi7Giorni: ultimi7,
    abitudini: abitudini.map((a) => ({ nome: a.nome, stato: statoAbitudine(a, oggiK), giorni: a.giorni })),
    obiettiviInCorso: obiettivi
      .filter((o) => !o.completatoIl)
      .map((o) => ({ nome: o.nome, percentuale: percentuale(o, completamenti), ...conteggi(o, completamenti) })),
    obiettiviCompletati: obiettivi.filter((o) => o.completatoIl).map((o) => ({ nome: o.nome, il: o.completatoIl })),
    noteRecentiDelDiario: (note || []).map((n) => ({ data: n.data, testo: n.testo.slice(0, 280) })),
  };
}

const ISTRUZIONI =
  "Sei il coach dell'app HabitForge, che aiuta a costruire abitudini e a raggiungere obiettivi. " +
  "Rispondi in italiano, in 2-5 frasi, in testo semplice: niente Markdown, niente elenchi, niente titoli. " +
  "Rispondi prima alla domanda in modo diretto e specifico, usando i dati dell'utente (cita numeri e nomi veri, " +
  "non inventarne). Non presentarti. Se la domanda non riguarda abitudini, obiettivi, diario o benessere, dillo " +
  "in una frase. Non hai memoria oltre ai messaggi recenti che ti vengono mostrati qui sotto.";

// storia: [{ chi: "tu" | "coach", testo }] — se ne tengono solo gli ultimi MEMORIA
export function prompt(datiUtente, storia, domanda) {
  const recenti = storia.slice(-MEMORIA).map((m) => `${m.chi === "tu" ? "Utente" : "Coach"}: ${m.testo}`);
  return [
    ISTRUZIONI,
    `Dati dell'utente in questo momento: ${JSON.stringify(datiUtente)}`,
    recenti.length ? `Messaggi recenti della conversazione:\n${recenti.join("\n")}` : "",
    `Dati questi dati, rispondi a: ${domanda}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

// Il testo va in un <p>: si tolgono i segni di Markdown che il modello può
// comunque mettere.
export function ripulisci(testo) {
  return testo
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/\*\*(.+?)\*\*/gs, "$1")
    .replace(/\*(.+?)\*/gs, "$1")
    .replace(/`(.+?)`/gs, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .trim();
}
