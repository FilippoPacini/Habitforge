// Mentre Firebase risponde (sessione o primi dati).
export function Attesa({ testo = "Un attimo…" }) {
  return (
    <p className="attesa" role="status">
      {testo}
    </p>
  );
}
