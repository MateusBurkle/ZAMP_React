/**
 * Selo do tipo de projeto, com ponto. Abertura, Reimagem, Reforma e Desmobilização são suaves;
 * Realocação é cheio (ciano, texto branco). Sem tipo: "Não informado" em texto simples.
 */

import type { TipoProjeto } from '../../tipos/loja.ts';
import { NAO_INFORMADO, rotuloTipoProjeto } from './ficha-loja-utilitarios.ts';

export function SeloTipoProjeto({ tipo }: { tipo?: TipoProjeto }) {
  if (!tipo) return <span className="ficha-nao-informado">{NAO_INFORMADO}</span>;
  return (
    <span className={`ficha-selo ficha-selo--${tipo}`}>
      <i aria-hidden="true" />
      {rotuloTipoProjeto(tipo)}
    </span>
  );
}

export default SeloTipoProjeto;
