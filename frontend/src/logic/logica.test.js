// Test della logica pura: si lanciano con `npm test` (node --test), senza browser.
import { test } from "node:test";
import assert from "node:assert/strict";

import * as O from "./obiettivi.js";
import * as A from "./abitudini.js";
import { griglia } from "./griglia.js";
import { contaNote, daEliminare, noteCasuali } from "./diario.js";
import { prompt, MEMORIA } from "./coach.js";
import { servePromemoria, msAMezzogiorno } from "./notifiche.js";

let n = 0;
const id = () => `s${++n}`;

test("obiettivo semplice: barra numerica propria", () => {
  const o = { nome: "Leggere 12 libri", target: 12, fatti: 3, sotto: [] };
  assert.equal(O.percentuale(o, {}), 25);
  assert.deepEqual(O.piuUno(o, null), { fatti: 4 });
  assert.deepEqual(O.impostaConto(o, null, 99), { fatti: 12 });
  assert.equal(O.completo({ ...o, fatti: 12 }, {}), true);
});

test("il primo sotto-obiettivo assorbe la barra dell'obiettivo semplice", () => {
  const o = { nome: "Libri", target: 10, fatti: 4, sotto: [] };
  const patch = O.aggiungiParte(o, { nome: "Recensioni", target: 10 }, "2026-12-10", id);
  assert.equal(patch.sotto.length, 2);
  assert.equal(patch.sotto[0].nome, "Libri");
  assert.equal(patch.sotto[0].fatti, 4);
  // il progresso salvato: il target cresce invece di azzerarsi, i fatti restano
  assert.equal(patch.target, 20);
  assert.equal(patch.fatti, 4);
  // 4 / 20
  assert.equal(O.percentuale({ ...o, ...patch }, {}), 20);
});

test("il progresso salvato: ogni patch riscrive target e fatti dell'obiettivo", () => {
  const o = {
    nome: "Massa",
    target: 7,
    fatti: 2,
    sotto: [
      { id: "m", nome: "Palestra", target: 5, fatti: 2, abitudine: null, dal: null },
      { id: "c", nome: "Corsa", target: 2, fatti: 0, abitudine: "a1", dal: "2026-12-01" },
    ],
  };
  const comp = { "2026-12-01": ["a1"] };
  // +1 su una parte manuale: fatti = 3 (manuale) + 1 (spunta), target invariato
  assert.deepEqual(O.piuUno(o, "m", comp).target, 7);
  assert.deepEqual(O.piuUno(o, "m", comp).fatti, 4);
  // togliere una parte abbassa il target salvato
  assert.deepEqual(O.rimuoviParte(o, "c", comp).target, 5);
  // il conto di una parte collegata cambia da fuori: qui si riallinea
  assert.deepEqual(O.sincronizzaProgresso(o, comp), { fatti: 3, target: 7 });
  assert.equal(O.sincronizzaProgresso({ ...o, fatti: 3 }, comp), null, "già allineato: non riscrive");
  assert.equal(O.sincronizzaProgresso({ ...o, completatoIl: "2026-12-09" }, comp), null, "i completati non si toccano");
});

test("sotto-obiettivo collegato: conta le spunte dell'abitudine da `dal` in poi", () => {
  const o = {
    nome: "Correre",
    sotto: [
      { id: "x", nome: "Corsa", target: 4, fatti: 0, abitudine: "a1", dal: "2026-12-02" },
      { id: "y", nome: "Uscita lunga", target: 1, fatti: 1, abitudine: null },
    ],
  };
  const comp = { "2026-12-01": ["a1"], "2026-12-02": ["a1"], "2026-12-05": ["a1", "a2"] };
  assert.deepEqual(O.conteggi(o, comp), { fatti: 3, target: 5 });
  assert.equal(O.piuUno(o, "x"), null, "una parte collegata non avanza a mano");
  const piena = { ...comp, "2026-12-06": ["a1"], "2026-12-07": ["a1"] };
  assert.equal(O.completo(o, piena), true);
  assert.equal(O.daCompletare([o], piena).length, 1);
});

test("l'ultimo sotto-obiettivo non si toglie; un'abitudine eliminata si congela", () => {
  const o = { sotto: [{ id: "x", nome: "Corsa", target: 4, fatti: 0, abitudine: "a1", dal: "2026-01-01" }] };
  assert.equal(O.rimuoviParte(o, "x"), null);
  const patch = O.congelaAbitudine(o, "a1", { "2026-02-01": ["a1"], "2026-02-02": ["a1"] });
  assert.deepEqual(patch.sotto[0], { id: "x", nome: "Corsa", target: 4, fatti: 2, abitudine: null, dal: null });
});

test("validazione del nuovo obiettivo", () => {
  const vuoto = { nome: "", nota: "", target: "", sotto: [], abitudini: [] };
  assert.ok(O.erroriObiettivo(vuoto).nome);
  assert.ok(O.erroriObiettivo(vuoto).parti);
  assert.equal(O.erroriObiettivo({ ...vuoto, nome: "x", target: "3" }).parti, null);
  assert.ok(O.erroriObiettivo({ ...vuoto, nome: "x", sotto: [{ nome: "", target: "2" }] }).parti);
});

test("abitudini: previste, filtri, futura", () => {
  const ab = [
    { id: "a", nome: "Corsa", giorni: [4], inizio: "2026-01-01", inPausa: false },
    { id: "b", nome: "Nuoto", giorni: [4], inizio: "2027-01-01", inPausa: false },
    { id: "c", nome: "Yoga", giorni: [4], inizio: "2026-01-01", inPausa: true },
  ];
  const giovedi = new Date(2026, 11, 10);
  assert.deepEqual(A.taskDelGiorno(ab, giovedi).map((a) => a.id), ["a"]);
  assert.deepEqual(A.filtra(ab, "future", "2026-12-10").map((a) => a.id), ["b"]);
  assert.deepEqual(A.filtra(ab, "in-pausa", "2026-12-10").map((a) => a.id), ["c"]);
  assert.equal(A.etichettaGiorni(["3", "1", "1"]), "Lun · Mer");
});

test("griglia: casella d'oro e livello dai completamenti veri", () => {
  const abitudini = [{ id: "a", nome: "Corsa", giorni: [1, 2, 3, 4, 5, 6, 7], inizio: "2026-01-01", inPausa: false }];
  const g = griglia(new Date(2026, 11, 10), 0, {
    abitudini,
    completamenti: { "2026-12-10": ["a"] },
    obiettivi: [{ nome: "Ob", completatoIl: "2026-12-10" }],
  });
  const oggi = g.settimane.flatMap((s) => s.giorni).find((x) => x.data === "2026-12-10");
  assert.equal(oggi.oro, true);
  assert.equal(oggi.livello, "4");
});

test("diario: il conteggio include i sottoblocchi; filtri delle note casuali", () => {
  const blocchi = [{ id: "l", genitore: null }, { id: "s", genitore: "l" }];
  const note = [
    { id: 1, blocco: "l", data: "2026-01-01" },
    { id: 2, blocco: "s", data: "2026-01-02" },
    { id: 3, blocco: null, data: "2026-12-01" },
    { id: 4, blocco: null, data: "2024-01-01" },
  ];
  assert.equal(contaNote(blocchi, note, "l"), 2);
  const oggi = new Date(2026, 11, 10);
  assert.deepEqual(noteCasuali(note, { ordine: "recenti", periodo: "mese" }, oggi).map((x) => x.id), [3]);
  assert.deepEqual(noteCasuali(note, { ordine: "vecchie", periodo: "tutto" }, oggi).map((x) => x.id), [4, 3]);
});

test("diario: eliminare un blocco porta via sottoblocchi e note a ogni livello", () => {
  const blocchi = [
    { id: "l", genitore: null },
    { id: "s", genitore: "l" },
    { id: "p", genitore: "s" },
    { id: "v", genitore: null },
  ];
  const note = [
    { id: 1, blocco: "l" },
    { id: 2, blocco: "s" },
    { id: 3, blocco: "p" },
    { id: 4, blocco: null },
    { id: 5, blocco: "v" },
  ];
  assert.deepEqual(daEliminare(blocchi, note, "l"), { idBlocchi: ["l", "s", "p"], idNote: [1, 2, 3] });
  assert.deepEqual(daEliminare(blocchi, note, "p"), { idBlocchi: ["p"], idNote: [3] });
});

test("coach: nel prompt entrano al massimo gli ultimi messaggi", () => {
  const storia = ["uno", "due", "tre", "quattro", "cinque"].map((testo) => ({ chi: "tu", testo }));
  const p = prompt({}, storia, "ciao");
  assert.ok(!p.includes("due"));
  assert.ok(p.includes("cinque"));
  assert.equal(MEMORIA, 3);
});

test("promemoria di mezzogiorno", () => {
  const stato = { giorno: "2026-12-10", previste: 2, fatte: 0, avvisatoIl: null };
  assert.equal(servePromemoria(new Date(2026, 11, 10, 11), stato, "2026-12-10"), false);
  assert.equal(servePromemoria(new Date(2026, 11, 10, 12, 5), stato, "2026-12-10"), true);
  assert.equal(servePromemoria(new Date(2026, 11, 10, 13), { ...stato, fatte: 1 }, "2026-12-10"), false);
  assert.equal(msAMezzogiorno(new Date(2026, 11, 10, 11, 0)), 3600000);
});
