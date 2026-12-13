// Un id corto per i sotto-obiettivi (vivono dentro l'array `sotto` di un
// obiettivo, quindi Firestore non dà loro un id suo).
export const nuovoId = () => crypto.randomUUID().slice(0, 8);
