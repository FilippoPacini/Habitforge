// Autenticazione con Firebase. Solo chiamate all'SDK:
// lo stato «chi è loggato» lo tiene AuthProvider.

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase.js";

export const osservaUtente = (callback) => onAuthStateChanged(auth, callback);

export const accedi = (email, password) => signInWithEmailAndPassword(auth, email, password);

export async function registrati(nome, email, password) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  if (nome) await updateProfile(user, { displayName: nome });
  await setDoc(doc(db, "users", user.uid), { nome: nome || "", email }, { merge: true });
  return user;
}

export async function accediConGoogle() {
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
  await setDoc(doc(db, "users", user.uid), { nome: user.displayName || "", email: user.email }, { merge: true });
  return user;
}

export const recuperaPassword = (email) => sendPasswordResetEmail(auth, email);

export const esci = () => signOut(auth);

// I codici di errore di Firebase, in italiano.
const MESSAGGI = {
  "auth/invalid-credential": "Email o password non corrette.",
  "auth/invalid-email": "L'email non è valida.",
  "auth/user-not-found": "Non esiste un account con questa email.",
  "auth/wrong-password": "Email o password non corrette.",
  "auth/email-already-in-use": "Esiste già un account con questa email.",
  "auth/weak-password": "La password deve avere almeno 6 caratteri.",
  "auth/too-many-requests": "Troppi tentativi: riprova fra qualche minuto.",
  "auth/network-request-failed": "Sei offline: per accedere serve la rete.",
  "auth/popup-closed-by-user": "Accesso con Google annullato.",
};

export const messaggioErrore = (errore) => MESSAGGI[errore?.code] || "Qualcosa è andato storto. Riprova.";
