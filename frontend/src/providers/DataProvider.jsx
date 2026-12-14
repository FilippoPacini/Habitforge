import { useEffect, useMemo, useState } from "react";
import { DataContext } from "../contexts/DataContext.js";
import { useAuth } from "../hooks/useAuth.js";
import { useCollezione } from "../hooks/useCollezione.js";
import { usePromemoriaMezzogiorno } from "../hooks/usePromemoriaMezzogiorno.js";
import { chiave } from "../logic/date.js";
import { nuovaAbitudine } from "../logic/abitudini.js";
import { aggiungiParte, congelaAbitudine, daCompletare, nuovoObiettivo, sincronizzaProgresso } from "../logic/obiettivi.js";
import { testoCompletato } from "../logic/notifiche.js";
import { datiEsempio } from "../logic/esempio.js";
import { nuovoId } from "../logic/id.js";
import * as db from "../services/db.js";
import { mostraNotifica } from "../services/notifiche.js";

// I dati dell'utente condivisi da tutte le pagine: abitudini, spunte e
// obiettivi, più le azioni che li cambiano. Il diario no: serve a una pagina
// sola e lo carica lei (pages/diario/useDiario.js).
//
// Tutte le regole stanno in src/logic (funzioni pure); qui si decide solo
// QUANDO applicarle e si scrive su Firestore.
export function DataProvider({ children }) {
  const { utente } = useAuth();
  const uid = utente?.uid;
  const abitudini = useCollezione(uid, "abitudini");
  const obiettivi = useCollezione(uid, "obiettivi");
  const spunte = useCollezione(uid, "completamenti");
  // l'ultimo obiettivo completato: serve alle animazioni (card che rimbalza,
  // moneta sulla casella di oggi)
  const [appenaCompletato, setAppenaCompletato] = useState(null);

  // le spunte arrivano come un documento per giorno: qui diventano la mappa
  // { "AAAA-MM-GG": [idAbitudine, ...] } su cui lavora tutta la logica
  const completamenti = useMemo(
    () => (spunte ? Object.fromEntries(spunte.map((d) => [d.id, d.abitudini || []])) : null),
    [spunte],
  );

  usePromemoriaMezzogiorno(abitudini, completamenti);

  // Il progresso (`target` e `fatti`) sta scritto nel documento dell'obiettivo,
  // ma il conto delle parti collegate a un'abitudine cambia quando spunti
  // l'abitudine, non quando scrivi sull'obiettivo: qui si riallinea. Scrive solo
  // dove il valore salvato è diverso da quello calcolato, quindi dopo il primo
  // riallineamento non scrive più niente.
  useEffect(() => {
    if (!uid || !obiettivi || !completamenti) return;
    for (const o of obiettivi) {
      const patch = sincronizzaProgresso(o, completamenti);
      if (patch) db.aggiornaObiettivo(uid, o.id, patch);
    }
  }, [uid, obiettivi, completamenti]);

  const valore = useMemo(() => {
    const listaAbitudini = abitudini || [];
    const listaObiettivi = obiettivi || [];
    const comp = completamenti || {};
    const oggiK = () => chiave(new Date());

    // controllaCompletati(obiettiviDopo, compDopo) → niente
    // in : gli obiettivi e le spunte COME SARANNO dopo la modifica, non come
    //      sono adesso: lo stato di React non è ancora cambiato quando questa
    //      funzione gira, quindi chi la chiama le passa la versione aggiornata.
    // Dopo ogni azione che può far avanzare un obiettivo: chi è arrivato al
    // 100% prende la data di oggi, va fra i completati e arriva la notifica.
    function controllaCompletati(obiettiviDopo, compDopo) {
      for (const o of daCompletare(obiettiviDopo, compDopo)) {
        db.aggiornaObiettivo(uid, o.id, { completatoIl: oggiK() });
        mostraNotifica(testoCompletato(o.nome), `completato-${o.id}`);
        setAppenaCompletato({ id: o.id, nome: o.nome, quando: Date.now() });
      }
    }

    // modificaObiettivo(obiettivo, patch) → true se ha scritto, false se no
    // in : l'obiettivo e la patch prodotta da una funzione di logic/obiettivi.js
    //      (aggiungiParte, piuUno, impostaConto…), che può essere null.
    // out: false quando la patch è null, cioè quando la modifica non era valida:
    //      i componenti lo usano per sapere se mostrare un errore.
    function modificaObiettivo(obiettivo, patch) {
      if (!patch) return false;
      db.aggiornaObiettivo(uid, obiettivo.id, patch);
      controllaCompletati(
        listaObiettivi.map((o) => (o.id === obiettivo.id ? { ...o, ...patch } : o)),
        comp,
      );
      return true;
    }

    return {
      pronto: Boolean(abitudini && obiettivi && completamenti),
      abitudini: listaAbitudini,
      obiettivi: listaObiettivi,
      completamenti: comp,
      appenaCompletato,

      // spunta(idAbitudine, true/false) → niente
      // Segna un'abitudine come fatta oggi. Scrive la spunta e poi ricontrolla
      // gli obiettivi collegati, perché una spunta può completarne uno.
      spunta(idAbitudine, fatta) {
        const giorno = oggiK();
        const ids = new Set(comp[giorno] || []);
        if (fatta) ids.add(idAbitudine);
        else ids.delete(idAbitudine);
        db.segnaSpunta(uid, giorno, idAbitudine, fatta);
        controllaCompletati(listaObiettivi, { ...comp, [giorno]: [...ids] });
      },

      // creaAbitudine(campi) → { id, ...dati } dell'abitudine creata
      // Due scritture, non una: l'abitudine, e — se il form aveva un obiettivo
      // collegato — un sotto-obiettivo nuovo dentro a quell'obiettivo.
      // campi: { nome, giorni, inizio, obiettivo, volte }
      creaAbitudine(campi) {
        const dati = nuovaAbitudine(campi, oggiK());
        const id = db.creaAbitudine(uid, dati);
        const obiettivo = listaObiettivi.find((o) => o.id === campi.obiettivo);
        if (obiettivo) {
          modificaObiettivo(obiettivo, aggiungiParte(obiettivo, { nome: dati.nome, target: campi.volte, abitudine: id }, oggiK(), nuovoId, comp));
        }
        return { id, ...dati };
      },

      // eliminaAbitudine(id) → niente
      // Prima mette al sicuro i sotto-obiettivi collegati, poi cancella.
      // Eliminare un'abitudine non cancella il lavoro fatto: i sotto-obiettivi
      // collegati diventano manuali e tengono il conto raggiunto.
      eliminaAbitudine(id) {
        for (const o of listaObiettivi) {
          const patch = congelaAbitudine(o, id, comp);
          if (patch) db.aggiornaObiettivo(uid, o.id, patch);
        }
        db.eliminaAbitudine(uid, id);
      },

      pausaAbitudine: (id, inPausa) => db.impostaPausa(uid, id, inPausa),

      // creaObiettivo(campi) → l'id del documento nuovo
      // Può completarsi subito, se tutte le sue parti sono già a posto: per
      // questo chiama controllaCompletati sul volo.
      creaObiettivo(campi) {
        const dati = nuovoObiettivo(campi, listaAbitudini, oggiK(), nuovoId);
        const id = db.creaObiettivo(uid, dati);
        controllaCompletati([{ id, ...dati }], comp);
        return id;
      },

      // patch: il risultato di aggiungiParte / rimuoviParte / piuUno / impostaConto
      modificaObiettivo,
      eliminaObiettivo: (id) => db.eliminaObiettivo(uid, id),

      caricaEsempio: () => db.scriviEsempio(uid, datiEsempio(new Date())),
    };
  }, [uid, abitudini, obiettivi, completamenti, appenaCompletato]);

  return <DataContext value={valore}>{children}</DataContext>;
}
