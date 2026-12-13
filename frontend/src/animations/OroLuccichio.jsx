
// Il luccichio dell'oro: il riflesso in diagonale e la stellina, una volta
// ogni 5 secondi. Va dentro un elemento con la classe .gold (casella) o
// .goal--oro (card): le misure le decide il CSS di chi lo contiene.
export function OroLuccichio() {
  return (
    <>
      <span className="gold-face" aria-hidden="true" />
      <span className="gold-star" aria-hidden="true" />
    </>
  );
}
