import { useEffect, useState } from "react";

// true se il sistema chiede meno animazioni (prefers-reduced-motion):
// niente moneta, niente colpo del logo (design.md §8).
export function useMenoMovimento() {
  const query = "(prefers-reduced-motion: reduce)";
  const [ridotto, setRidotto] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const cambia = () => setRidotto(mq.matches);
    mq.addEventListener("change", cambia);
    return () => mq.removeEventListener("change", cambia);
  }, []);

  return ridotto;
}
