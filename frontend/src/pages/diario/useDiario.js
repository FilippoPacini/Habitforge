import { createContext, use } from "react";

//interfaccia per Dare(diarioprovider) e chiedere dati del diariocontesto.
export const DiarioContext = createContext(null);

export function useDiario() {
  const valore = use(DiarioContext);
  if (!valore) throw new Error("useDiario va usato dentro <DiarioProvider>");
  return valore;
}
