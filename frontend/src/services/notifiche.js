// Le notifiche dell'app.
//
// Il permesso si chiede solo quando l'utente preme «Attiva le notifiche» nel
// pannello del profilo: è la «richiesta contestuale dei permessi» della
// checklist PWA, mai all'avvio.

const notificheSupportate = () => "Notification" in window && "serviceWorker" in navigator;

// "granted" | "denied" | "default" | "non-supportate"
export const statoPermesso = () => (notificheSupportate() ? Notification.permission : "non-supportate");

export async function chiediPermesso() {
  if (!notificheSupportate()) return "non-supportate";
  return Notification.requestPermission();
}

// Dal service worker (registration.showNotification): così funziona anche con
// la PWA installata e sul telefono. Senza SW (in `npm run dev` il SW non
// c'è) si usa il costruttore Notification.
// `tag` uguale = la notifica nuova sostituisce la vecchia invece di sommarsi.
export async function mostraNotifica({ titolo, corpo }, tag) {
  if (statoPermesso() !== "granted") return false;
  const opzioni = { body: corpo, icon: "/icone/icona-192.png", tag, lang: "it" };
  const registrazione = await navigator.serviceWorker.getRegistration();
  if (registrazione) await registrazione.showNotification(titolo, opzioni);
  else new Notification(titolo, opzioni);
  return true;
}
