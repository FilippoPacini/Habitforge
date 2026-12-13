import { useState } from "react";

let contatore = 0;
const chiaveNuova = () => `riga-${++contatore}`;

// Le righe del form «Nuovo obiettivo»: sotto-obiettivi manuali
// { chiave, nome, target } e abitudini collegate { chiave, abitudine, target }.
export function useRighe() {
  const [righe, setRighe] = useState([]);

  return {
    righe,
    aggiungiSotto: () => setRighe((r) => [...r, { chiave: chiaveNuova(), nome: "", target: "" }]),
    aggiungiAbitudine: (id) => setRighe((r) => [...r, { chiave: chiaveNuova(), abitudine: id, target: "10" }]),
    cambia: (chiave, campo, valore) => setRighe((r) => r.map((x) => (x.chiave === chiave ? { ...x, [campo]: valore } : x))),
    togli: (chiave) => setRighe((r) => r.filter((x) => x.chiave !== chiave)),
    // nel formato di erroriObiettivo / nuovoObiettivo (logic/obiettivi.js)
    campi: () => ({
      sotto: righe.filter((x) => !x.abitudine).map(({ nome, target }) => ({ nome, target })),
      abitudini: righe.filter((x) => x.abitudine).map(({ abitudine, target }) => ({ id: abitudine, target })),
    }),
  };
}
