import { useEffect } from "react";

// Ogni pagina interna ha i suoi tre aloni, appesi alla classe del <body>
// (styles/aloni.css): page--obiettivi, page--abitudini, page--coach, page--diario.
export function useClasseBody(classe) {
  useEffect(() => {
    if (!classe) return undefined;
    document.body.classList.add(classe);
    return () => document.body.classList.remove(classe);
  }, [classe]);
}
