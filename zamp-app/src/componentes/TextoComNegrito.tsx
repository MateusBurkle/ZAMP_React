import type { TextoGuia } from '../tipos/guia.ts';

/** Trechos de texto: negrito vira <b>, sem HTML bruto. */
function TextoComNegrito({ trechos }: { trechos: TextoGuia }) {
  return (
    <>
      {trechos.map((t, i) =>
        t.negrito ? <b key={i}>{t.texto}</b> : <span key={i}>{t.texto}</span>,
      )}
    </>
  );
}

export default TextoComNegrito;
