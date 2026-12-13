import { useEffect, useState } from "react";

// navigator.onLine e gli eventi online/offline di window.
// false vuol dire di sicuro offline; true non garantisce che la rete funzioni.
export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const su = () => setOnline(true);
    const giu = () => setOnline(false);
    window.addEventListener("online", su);
    window.addEventListener("offline", giu);
    return () => {
      window.removeEventListener("online", su);
      window.removeEventListener("offline", giu);
    };
  }, []);

  return online;
}
