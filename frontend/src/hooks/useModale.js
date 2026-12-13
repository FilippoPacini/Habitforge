import { useEffect, useRef } from "react";

const FOCUSABILI = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Il comportamento dei popup dell'app originale, in un hook solo:
// · Esc chiude (se `primaDiChiudere` non lo intercetta, es. un menù aperto);
// · Tab gira dentro al pannello;
// · la pagina sotto non scorre (body.is-locked);
// · alla chiusura il focus torna a chi aveva il focus prima.
export function useModale(aperto, onChiudi, primaDiChiudere) {
  const pannello = useRef(null);
  // useRef: valori che cambiano senza rifare il render
  const callback = useRef({ onChiudi, primaDiChiudere });
  // si aggiorna dopo ogni render (mai durante: le regole di React sui ref)
  useEffect(() => {
    callback.current = { onChiudi, primaDiChiudere };
  });

  useEffect(() => {
    if (!aperto) return undefined;
    const prima = document.activeElement;
    document.body.classList.add("is-locked");
    const primoCampo = pannello.current?.querySelector("[data-autofocus]");
    (primoCampo || pannello.current)?.focus();

    function suTasto(e) {
      if (e.key === "Escape") {
        // un menù aperto dentro al popup si chiude per primo (ci pensa lui)
        if (pannello.current?.querySelector(".addnote__menu:not([hidden])")) return;
        e.preventDefault();
        if (!callback.current.primaDiChiudere?.()) callback.current.onChiudi();
        return;
      }
      if (e.key !== "Tab" || !pannello.current) return;
      const lista = [...pannello.current.querySelectorAll(FOCUSABILI)].filter((n) => n.offsetParent !== null);
      if (!lista.length) return;
      const primo = lista[0];
      const ultimo = lista[lista.length - 1];
      if (e.shiftKey && (document.activeElement === primo || document.activeElement === pannello.current)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primo.focus();
      }
    }

    document.addEventListener("keydown", suTasto, true);
    return () => {
      document.removeEventListener("keydown", suTasto, true);
      document.body.classList.remove("is-locked");
      if (prima instanceof HTMLElement && prima.isConnected) prima.focus();
    };
  }, [aperto]);

  return pannello;
}
