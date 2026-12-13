// Inizializzazione di Firebase.
// La configurazione è pubblica per natura: la sicurezza la fanno le Security
// Rules (backend/firestore.rules). I valori stanno in .env.local (vedi
// .env.example), così non finiscono nel repository.

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// senza .env.local l'app non può partire: meglio dirlo chiaro nella console
if (!firebaseConfig.apiKey) {
  throw new Error("Manca la configurazione di Firebase: crea frontend/.env.local (vedi GUIDA-FIREBASE.md).");
}

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Persistenza offline su IndexedDB: i dati letti restano in
// cache e le scritture fatte offline partono al ritorno della rete. È la base
// della strategia «cache first» di obiettivi, abitudini e diario.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
