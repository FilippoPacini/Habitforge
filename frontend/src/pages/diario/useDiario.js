import { createContext, use } from "react";

export const DiarioContext = createContext(null);

export function useDiario() {
  const valore = use(DiarioContext);
  if (!valore) throw new Error("useDiario va usato dentro <DiarioProvider>");
  return valore;
}
