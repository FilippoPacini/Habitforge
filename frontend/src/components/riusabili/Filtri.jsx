// Un gruppo di bottoni-filtro (aria-pressed): uno solo è premuto.
// voci: [[valore, etichetta], ...]
export function Filtri({ voci, scelto, onScegli, etichetta }) {
  return (
    <div className="filtri" role="group" aria-label={etichetta}>
      {voci.map(([valore, testo]) => (
        <button key={valore} className="filtro" type="button" aria-pressed={scelto === valore} onClick={() => onScegli(valore)}>
          {testo}
        </button>
      ))}
    </div>
  );
}
