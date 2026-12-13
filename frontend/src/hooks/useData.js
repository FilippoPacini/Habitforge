import { use } from "react";
import { DataContext } from "../contexts/DataContext.js";

export function useData() {
  const valore = use(DataContext);
  if (!valore) throw new Error("useData va usato dentro <DataProvider>");
  return valore;
}
