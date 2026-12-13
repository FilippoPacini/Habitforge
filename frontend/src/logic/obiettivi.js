// Logica degli obiettivi, senza React e senza Firebase: funzioni pure.
//
// Obiettivo (users/{uid}/obiettivi/{id}):
//   { id, nome, nota, target, fatti, sotto: [Parte], completatoIl, creatoIl }
// Parte (un sotto-obiettivo, dentro l'array `sotto`):
//   { id, nome, target, fatti, abitudine, dal }
//
// Le regole, in ordine:
// 1. Un obiettivo SEMPLICE (sotto vuoto) ha una barra numerica sua:
//    `fatti` su `target`, che si fa avanzare a mano.
// 2. Se subentrano sotto-obiettivi, il completamento dell'obiettivo è
//    l'insieme dei sotto-obiettivi: somma dei fatti su somma dei target.
//    Quando un obiettivo semplice riceve il primo sotto-obiettivo, la sua barra
//    diventa il primo sotto-obiettivo (con lo stesso nome): il lavoro già fatto
//    non si perde, e il target dell'obiettivo non si azzera: diventa la somma
//    dei target delle parti (la vecchia barra compresa).
// 3. I sotto-obiettivi NON hanno sotto-obiettivi: un solo livello, così la
//    somma resta un numero solo e non c'è un «risultato aggiunto» da propagare
//    su più livelli.
// 4. Un sotto-obiettivo può essere MANUALE (avanza con +1 o a mano) oppure
//    COLLEGATO a un'abitudine: allora `fatti` non si usa, e il conto è il numero
//    di giorni in cui l'abitudine è stata spuntata da `dal` in poi. Collegare
//    un'abitudine a un obiettivo (dal popup dell'obiettivo, o creando
//    l'abitudine) vuol dire aggiungere un sotto-obiettivo collegato.
// 5. Gli obiettivi si modificano solo aggiungendo e togliendo sotto-obiettivi
//    (e facendo avanzare quelli manuali). L'ultimo sotto-obiettivo non si
//    toglie: un obiettivo senza parti non avrebbe una barra.
// 6. Al 100% l'obiettivo prende la data di oggi in `completatoIl`, passa fra i
//    completati e da lì non cambia più.
// 7. `target` e `fatti` dell'obiettivo sono SEMPRE il suo progresso salvato:
//    somma dei target e somma dei conti delle sue parti. Ogni modifica li
//    riscrive (`conteggi`), e `sincronizzaProgresso` li riallinea quando il conto
//    cambia da fuori, cioè quando spunti un'abitudine collegata.

const intero = (v) => {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
};

export const semplice = (obiettivo) => !obiettivo.sotto?.length;

// Quante volte è stata spuntata un'abitudine dal giorno `dal` in poi.
function spunteDal(idAbitudine, dal, completamenti) {
  let n = 0;
  for (const [giorno, ids] of Object.entries(completamenti)) {
    if (giorno >= dal && ids.includes(idAbitudine)) n++;
  }
  return n;
}

// Il conto di un sotto-obiettivo, mai oltre il suo target.
export function contoParte(parte, completamenti) {
  const grezzo = parte.abitudine ? spunteDal(parte.abitudine, parte.dal, completamenti) : parte.fatti || 0;
  return Math.min(grezzo, parte.target);
}

// Le parti su cui si calcola la barra: i sotto-obiettivi, o la barra propria.
export function parti(obiettivo) {
  if (!semplice(obiettivo)) return obiettivo.sotto;
  return [{ id: null, nome: obiettivo.nome, target: obiettivo.target, fatti: obiettivo.fatti, abitudine: null }];
}

export function conteggi(obiettivo, completamenti) {
  return parti(obiettivo).reduce(
    (acc, p) => ({ fatti: acc.fatti + contoParte(p, completamenti), target: acc.target + p.target }),
    { fatti: 0, target: 0 },
  );
}

export function progresso(obiettivo, completamenti) {
  const { fatti, target } = conteggi(obiettivo, completamenti);
  return target ? Math.min(fatti / target, 1) : 0;
}

// 100 solo se è davvero completo: 99,9% resta 99.
export function percentuale(obiettivo, completamenti) {
  const p = progresso(obiettivo, completamenti);
  if (p >= 1) return 100;
  return Math.min(99, Math.floor(p * 100 + 1e-9));
}

export const completo = (obiettivo, completamenti) => progresso(obiettivo, completamenti) >= 1;

// Il progresso da salvare nel documento: `{ target, fatti }` complessivi.
// Ogni funzione di modifica lo mette nella sua patch, così i due campi
// dell'obiettivo sono sempre la somma delle sue parti.
// Riallinea il progresso salvato con quello calcolato, e restituisce null se
// erano già uguali (così non si scrive a vuoto). Serve per le parti collegate a
// un'abitudine: il loro conto cambia quando spunti l'abitudine, non quando
// scrivi sull'obiettivo. I completati sono congelati e non si toccano.
export function sincronizzaProgresso(obiettivo, completamenti) {
  if (obiettivo.completatoIl) return null;
  const { fatti, target } = conteggi(obiettivo, completamenti);
  // target < 1 o conti non interi: documento malformato, meglio non scriverlo
  if (!Number.isInteger(fatti) || !Number.isInteger(target) || target < 1) return null;
  if (fatti === obiettivo.fatti && target === obiettivo.target) return null;
  return { fatti, target };
}

// Le due colonne: in corso (i più recenti in alto) e completati (l'ultimo in alto).
export function dividi(obiettivi) {
  const inCorso = obiettivi.filter((o) => !o.completatoIl).sort((a, b) => (b.creatoIl || "").localeCompare(a.creatoIl || ""));
  const completati = obiettivi.filter((o) => o.completatoIl).sort((a, b) => b.completatoIl.localeCompare(a.completatoIl));
  return { inCorso, completati };
}

// Gli obiettivi aperti che sono arrivati al 100% e vanno segnati come completati.
export const daCompletare = (obiettivi, completamenti) =>
  obiettivi.filter((o) => !o.completatoIl && completo(o, completamenti));

// "AAAA-MM-GG" → nomi degli obiettivi completati quel giorno (le caselle d'oro).
export function oroPerGiorno(obiettivi) {
  const mappa = {};
  for (const o of obiettivi) {
    if (o.completatoIl) (mappa[o.completatoIl] ||= []).push(o.nome);
  }
  return mappa;
}

// Dove conta un'abitudine: [{ obiettivo, sotto }] per la scheda in Abitudini.
export function collegamentiDi(obiettivi, idAbitudine) {
  return obiettivi.flatMap((o) =>
    (o.sotto || []).filter((s) => s.abitudine === idAbitudine).map((s) => ({ obiettivo: o.nome, sotto: s.nome })),
  );
}

export const abitudiniCollegabili = (obiettivo, abitudini) =>
  abitudini.filter((a) => !(obiettivo.sotto || []).some((s) => s.abitudine === a.id));

/* --- il form «Nuovo obiettivo» --------------------------------------------- */

// campi: { nome, nota, target, sotto: [{ nome, target }], abitudini: [{ id, target }] }
export function erroriObiettivo(campi) {
  const righe = campi.sotto.length + campi.abitudini.length;
  const righeOk =
    campi.sotto.every((r) => r.nome.trim() && intero(r.target) >= 1) &&
    campi.abitudini.every((r) => intero(r.target) >= 1);
  let parti = null;
  if (!righe && !(intero(campi.target) >= 1)) parti = "Scrivi quante volte, oppure aggiungi un sotto-obiettivo.";
  else if (!righeOk) parti = "Ogni sotto-obiettivo vuole un nome e quante volte (almeno 1).";
  return { nome: campi.nome.trim() ? null : "Dai un nome all'obiettivo.", parti };
}

export function nuovoObiettivo(campi, abitudini, oggiK, nuovoId) {
  const sotto = [
    ...campi.sotto.map((r) => ({ id: nuovoId(), nome: r.nome.trim(), target: intero(r.target), fatti: 0, abitudine: null, dal: null })),
    ...campi.abitudini.map((r) => ({
      id: nuovoId(),
      nome: abitudini.find((a) => a.id === r.id)?.nome || "Abitudine",
      target: intero(r.target),
      fatti: 0,
      abitudine: r.id,
      dal: oggiK,
    })),
  ];
  return {
    nome: campi.nome.trim(),
    nota: campi.nota.trim(),
    target: sotto.length ? sotto.reduce((t, s) => t + s.target, 0) : intero(campi.target),
    fatti: 0,
    sotto,
    completatoIl: null,
    creatoIl: oggiK,
  };
}

/* --- le modifiche: ognuna restituisce i campi da aggiornare, o null -------- */

// parte: { nome, target } (manuale) oppure { nome, target, abitudine } (collegata)
export function aggiungiParte(obiettivo, parte, oggiK, nuovoId, completamenti = {}) {
  const target = intero(parte.target);
  if (obiettivo.completatoIl || !parte.nome?.trim() || !(target >= 1)) return null;
  const nuova = {
    id: nuovoId(),
    nome: parte.nome.trim(),
    target,
    fatti: 0,
    abitudine: parte.abitudine || null,
    dal: parte.abitudine ? oggiK : null,
  };
  // la barra dell'obiettivo semplice diventa il suo primo sotto-obiettivo
  const prima = semplice(obiettivo)
    ? [{ id: nuovoId(), nome: obiettivo.nome, target: obiettivo.target, fatti: obiettivo.fatti || 0, abitudine: null, dal: null }]
    : obiettivo.sotto;
  const sotto = [...prima, nuova];
  // il target dell'obiettivo cresce del target della parte nuova
  return { sotto, ...conteggi({ ...obiettivo, sotto }, completamenti) };
}

export function rimuoviParte(obiettivo, idSotto, completamenti = {}) {
  if (obiettivo.completatoIl || (obiettivo.sotto || []).length <= 1) return null;
  const sotto = obiettivo.sotto.filter((s) => s.id !== idSotto);
  return { sotto, ...conteggi({ ...obiettivo, sotto }, completamenti) };
}

// Porta il conto di una parte manuale a `valore` (fra 0 e il target).
// idSotto null = la barra propria dell'obiettivo semplice.
export function impostaConto(obiettivo, idSotto, valore, completamenti = {}) {
  const n = intero(valore);
  if (obiettivo.completatoIl || n === null) return null;
  if (idSotto === null) {
    if (!semplice(obiettivo)) return null;
    return { fatti: Math.max(0, Math.min(obiettivo.target, n)) };
  }
  const parte = obiettivo.sotto.find((s) => s.id === idSotto);
  if (!parte || parte.abitudine) return null;
  const fatti = Math.max(0, Math.min(parte.target, n));
  const sotto = obiettivo.sotto.map((s) => (s.id === idSotto ? { ...s, fatti } : s));
  return { sotto, ...conteggi({ ...obiettivo, sotto }, completamenti) };
}

export function piuUno(obiettivo, idSotto, completamenti = {}) {
  const parte = idSotto === null ? parti(obiettivo)[0] : obiettivo.sotto?.find((s) => s.id === idSotto);
  if (!parte || parte.abitudine || (parte.fatti || 0) >= parte.target) return null;
  return impostaConto(obiettivo, idSotto, (parte.fatti || 0) + 1, completamenti);
}

// Un'abitudine eliminata: i sotto-obiettivi collegati diventano manuali e
// tengono il conto raggiunto fino a quel momento.
export function congelaAbitudine(obiettivo, idAbitudine, completamenti) {
  if (!(obiettivo.sotto || []).some((s) => s.abitudine === idAbitudine)) return null;
  const sotto = obiettivo.sotto.map((s) =>
    s.abitudine === idAbitudine ? { ...s, fatti: contoParte(s, completamenti), abitudine: null, dal: null } : s,
  );
  return { sotto, ...conteggi({ ...obiettivo, sotto }, completamenti) };
}
