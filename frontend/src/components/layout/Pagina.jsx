import { useClasseBody } from "../../hooks/useClasseBody.js";
import { TestataPagina } from "./Testata.jsx";

// Lo scheletro delle quattro pagine interne: testata con il titolo, poi il <main>.
export function Pagina({ titolo, classeBody, classeMain, children }) {
  useClasseBody(classeBody);
  return (
    <>
      <TestataPagina titolo={titolo} />
      <main className={`page-main ${classeMain}`}>{children}</main>
    </>
  );
}
