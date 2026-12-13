// Le icone dell'app, tutte a tratto (stroke) come nell'originale.
// Decorative: aria-hidden, il nome lo porta il bottone che le contiene.
const TRATTI = {
  esterno: ["M9 15 15.5 8.5", "M9.6 8.5h5.9v5.9"],
  spunta: ["M5 12.5 10 17.5 19 7"],
  casa: ["M4 10.4 12 4l8 6.4V20H4z", "M9.6 20v-5.3h4.8V20"],
  piu: ["M12 5v14M5 12h14"],
  giu: ["M6 9.5l6 6 6-6"],
  sinistra: ["M14.5 6 8.5 12l6 6"],
  destra: ["M9.5 6l6 6-6 6"],
  invia: ["M4.5 12h13", "m12 6.5 6 5.5-6 5.5"],
};

export function Icona({ nome, misura = 18, spessore = 1.7, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={misura}
      height={misura}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={spessore}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {TRATTI[nome].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function IconaProfilo() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <circle cx="12" cy="8.6" r="3.6" />
      <path d="M4.9 20.1c1.3-3.5 3.9-5.3 7.1-5.3 3.2 0 5.8 1.8 7.1 5.3" />
    </svg>
  );
}

// Il marchio HF (lo stesso del logo, della moneta e del robot).
export function MarchioHF() {
  return (
    <>
      <polygon points="94,25 174,25 174,65 94,65 84,54 84,36" />
      <rect x="100" y="25" width="28" height="150" />
      <rect x="26" y="43" width="28" height="132" />
      <rect x="26" y="91" width="130" height="28" />
    </>
  );
}
