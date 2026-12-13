import { use } from "react";
import { AuthContext } from "../contexts/AuthContext.js";

export function useAuth() {
  const valore = use(AuthContext);
  if (!valore) throw new Error("useAuth va usato dentro <AuthProvider>");
  return valore;
}
