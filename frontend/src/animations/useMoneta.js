import { useCallback, useEffect, useRef, useState } from "react";
import { useMenoMovimento } from "../hooks/useMenoMovimento.js";

// La moneta HF: sale, gira tre volte su se stessa, ricade e si schiaccia
// sulla casella d'oro (design.md §8). La sequenza, su 1500ms di animazione:
//   40ms    la moneta compare (fase "volo": la casella torna verde)
//   1150ms  si schiaccia: la casella diventa oro con il rimbalzo e partono
//           le due onde d'urto quadrate (fase "colpo")
//   1540ms  la moneta sparisce, restano le onde (fase "onde")
//   2040ms  fine
const TEMPI = { colpo: 1150, onde: 1540, fine: 2040 };

export function useMoneta() {
  const [lancio, setLancio] = useState(null); // { giorno, colonna, riga, fase, run }
  const timers = useRef([]);
  const menoMovimento = useMenoMovimento();

  const pulisci = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // giorno: una casella della griglia ({ data, colonna, riga })
  const lancia = useCallback(
    (giorno) => {
      if (menoMovimento) return;
      pulisci();
      const base = { giorno: giorno.data, colonna: giorno.colonna, riga: giorno.riga, run: Date.now() };
      setLancio({ ...base, fase: "volo" });
      timers.current.push(
        setTimeout(() => setLancio({ ...base, fase: "colpo" }), TEMPI.colpo),
        setTimeout(() => setLancio({ ...base, fase: "onde" }), TEMPI.onde),
        setTimeout(() => setLancio(null), TEMPI.fine),
      );
    },
    [menoMovimento],
  );

  useEffect(() => pulisci, []);
  return { lancio, lancia };
}

// La classe della casella d'oro durante il lancio.
export function classeOro(giorno, lancio) {
  if (!lancio || lancio.giorno !== giorno.data) return "hm-cell gold";
  return lancio.fase === "volo" ? `hm-cell lv-${giorno.livello}` : "hm-cell gold gold-new";
}

