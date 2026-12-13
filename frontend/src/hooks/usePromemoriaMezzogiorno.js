import { useEffect } from "react";
import { chiave } from "../logic/date.js";
import { fatteDelGiorno, taskDelGiorno } from "../logic/abitudini.js";
import { msAMezzogiorno, servePromemoria, testoPromemoria } from "../logic/notifiche.js";
import { mostraNotifica } from "../services/notifiche.js";

const CHIAVE_AVVISO = "hf-promemoria-avvisato";

function leggiAvviso() {
  try {
    return localStorage.getItem(CHIAVE_AVVISO);
  } catch {
    return null;
  }
}

function scriviAvviso(giorno) {
  try {
    localStorage.setItem(CHIAVE_AVVISO, giorno);
  } catch {
    // niente localStorage (navigazione privata): al massimo l'avviso si ripete
  }
}

// Il promemoria di mezzogiorno: se alle 12 ci sono abitudini previste oggi e
// non ne è stata spuntata nessuna, una notifica. Lo controlla la pagina:
// adesso, alle 12 (setTimeout) e quando la scheda torna visibile. Quindi
// arriva se l'app è aperta (anche in un'altra scheda) a mezzogiorno, o
// appena la si riapre dopo.
export function usePromemoriaMezzogiorno(abitudini, completamenti) {
  useEffect(() => {
    if (!abitudini || !completamenti) return undefined;

    function controlla() {
      const ora = new Date();
      const oggiK = chiave(ora);
      const stato = {
        giorno: oggiK,
        previste: taskDelGiorno(abitudini, ora).length,
        fatte: fatteDelGiorno(abitudini, completamenti, ora).length,
        avvisatoIl: leggiAvviso(),
      };
      if (!servePromemoria(ora, stato, oggiK)) return;
      mostraNotifica(testoPromemoria(stato.previste), `promemoria-${oggiK}`).then((mandata) => {
        if (mandata) scriviAvviso(oggiK);
      });
    }

    controlla();
    const mancano = msAMezzogiorno(new Date());
    const timer = mancano > 0 ? setTimeout(controlla, mancano + 1000) : null;
    const quandoVisibile = () => document.visibilityState === "visible" && controlla();
    document.addEventListener("visibilitychange", quandoVisibile);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", quandoVisibile);
    };
  }, [abitudini, completamenti]);
}
