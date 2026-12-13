// Quando mandare le notifiche: solo decisioni, nessuna API del browser.
// Le usano DataProvider e hooks/usePromemoriaMezzogiorno.js.

const ORA_PROMEMORIA = 12;

// Il promemoria di mezzogiorno: dopo le 12, se oggi c'erano abitudini
// previste e non ne è stata spuntata nessuna, e non è già stato mandato oggi.
export function servePromemoria(ora, stato, oggiK) {
  return (
    ora.getHours() >= ORA_PROMEMORIA &&
    stato.giorno === oggiK &&
    stato.previste > 0 &&
    stato.fatte === 0 &&
    stato.avvisatoIl !== oggiK
  );
}

// Quanti millisecondi mancano alle 12 di oggi (0 se sono già passate).
export function msAMezzogiorno(ora) {
  const mezzogiorno = new Date(ora.getFullYear(), ora.getMonth(), ora.getDate(), ORA_PROMEMORIA);
  return Math.max(0, mezzogiorno - ora);
}

export const testoPromemoria = (previste) => ({
  titolo: "Le abitudini di oggi ti aspettano",
  corpo: `È mezzogiorno e non hai ancora spuntato nessuna delle ${previste} abitudini di oggi.`,
});

export const testoCompletato = (nome) => ({
  titolo: "Congratulazioni!",
  corpo: `Hai completato l'obiettivo «${nome}». È passato fra i completati, in oro.`,
});
