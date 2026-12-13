import { useId, useState } from "react";
import { useData } from "../../../hooks/useData.js";
import { fatteDelGiorno, riepilogo, taskDelGiorno } from "../../../logic/abitudini.js";
import { Icona } from "../Icona.jsx";

// La tendina «task di oggi»: si apre NEL FLUSSO (sposta in basso quello che
// c'è sotto) con le abitudini previste oggi, ognuna con la sua spunta. È la
// stessa in home («Spunta i tuoi task di oggi») e in Abitudini («Cosa hai
// fatto oggi?»): le spunte vanno su Firestore, quindi sono le stesse ovunque.
export function TaskOggi({ etichetta }) {
  const [aperta, setAperta] = useState(false);
  const idPannello = useId();

  function suEsc(e) {
    if (e.key === "Escape" && aperta) setAperta(false);
  }

  return (
    <>
      <button
        className="btn btn--ghost oggi__trigger"
        type="button"
        aria-controls={idPannello}
        aria-expanded={aperta}
        onClick={() => setAperta(!aperta)}
        onKeyDown={suEsc}
      >
        {etichetta}
        <Icona nome="spunta" spessore={1.9} className="oggi__tick" />
      </button>
      <div id={idPannello} className="oggi__panel" hidden={!aperta} onKeyDown={suEsc}>
        {aperta && <ListaOggi />}
      </div>
    </>
  );
}

// Si calcola a ogni apertura: se la pagina è rimasta aperta oltre la
// mezzanotte, la lista è già quella del giorno nuovo.
function ListaOggi() {
  const { abitudini, completamenti, spunta } = useData();
  const oggi = new Date();
  const tasks = taskDelGiorno(abitudini, oggi);
  const fatte = new Set(fatteDelGiorno(abitudini, completamenti, oggi).map((a) => a.id));

  return (
    <>
      {tasks.length > 0 && (
        <ul className="oggi__list">
          {tasks.map((a) => (
            <li key={a.id}>
              <label className="oggi__item">
                <input className="oggi__check" type="checkbox" checked={fatte.has(a.id)} onChange={(e) => spunta(a.id, e.target.checked)} />{" "}
                <span>{a.nome}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <p className="oggi__count" aria-live="polite">
        {riepilogo(fatte.size, tasks.length)}
      </p>
    </>
  );
}
