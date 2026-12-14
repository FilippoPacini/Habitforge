// Un gruppo di bottoni-filtro (aria-pressed): uno solo è premuto.
// voci: [[valore, etichetta], ...]
// Filtri({ voci, scelto, onScegli, etichetta })
// in : voci     = [["attive", "Attive"], ["in-pausa", "In pausa"], …]
//      scelto   = il valore premuto adesso
//      onScegli = cosa fare al clic; riceve il valore della voce
//      etichetta= il nome del gruppo per chi usa un lettore di schermo
// Componente controllato: non ricorda niente da sé, lo stato sta in chi lo usa.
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
