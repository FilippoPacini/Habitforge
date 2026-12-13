// Il contesto dell'utente loggato: createContext, poi il
// provider (providers/AuthProvider.jsx) e la lettura con use (hooks/useAuth.js).
import { createContext } from "react";

export const AuthContext = createContext(null);
