/** Cartão com o arquivo escolhido (nome, tamanho e resumo) e, opcionalmente, uma ação à direita. */

import type { ReactNode } from 'react';
import Icone from '../../componentes/Icone.tsx';

export function CartaoArquivo({
  nome,
  detalhe,
  acao,
}: {
  nome: string;
  detalhe: string;
  acao?: ReactNode;
}) {
  return (
    <section className="ip-cartao ip-arquivo-escolhido" aria-label="Arquivo escolhido">
      <span className="ip-caixa-icone ip-caixa-icone--verde" aria-hidden="true">
        <Icone name="arquivo" tamanho={20} />
      </span>
      <div className="ip-arquivo-escolhido__texto">
        <b className="ip-arquivo-escolhido__nome">{nome}</b>
        <p>{detalhe}</p>
      </div>
      {acao}
    </section>
  );
}

export default CartaoArquivo;
