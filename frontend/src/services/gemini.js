// La chiamata a Google Gemini: un'API REST esterna, POST con corpo
// JSON. Il prompt lo costruisce src/logic/coach.js; qui c'è solo la rete.
// La chiave sta nel client (le variabili VITE_ finiscono nel JavaScript): chi
// apre l'app la può leggere. Le chiavi di Gemini non accettano restrizioni per
// sito web, quindi la difesa è il livello gratuito senza fatturazione (vedi README).

// gemini-2.5-flash è in dismissione dal 1° dicembre 2026: questo è il suo
// sostituto indicato da Google (ai.google.dev/gemini-api/docs/deprecations).
const MODELLO = "gemini-3.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODELLO}:generateContent`;

const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function chiama(corpo) {
  return fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": import.meta.env.VITE_GEMINI_API_KEY },
    body: corpo,
  });
}

export async function chiediAGemini(prompt) {
  if (!import.meta.env.VITE_GEMINI_API_KEY) throw new Error("Manca VITE_GEMINI_API_KEY in .env.local");
  if (!navigator.onLine) throw new Error("offline");

  const corpo = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 1.1, topP: 0.95 },
  });

  let risposta = await chiama(corpo);
  // 429 = troppe richieste (limite del piano gratuito): un solo nuovo tentativo
  if (risposta.status === 429) {
    await attendi(3000);
    risposta = await chiama(corpo);
  }
  if (!risposta.ok) throw new Error(`Gemini ha risposto ${risposta.status}`);

  const dati = await risposta.json();
  const testo = dati.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
  if (!testo) throw new Error("Risposta vuota");
  return testo;
}
