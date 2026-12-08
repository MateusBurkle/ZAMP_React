/** Moldura comum dos cartões da ficha: caixa de ícone de 36px, título h2 e conteúdo. */

import type { ReactNode } from 'react';
import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';

interface CartaoFichaProps {
  id: string;
  icone: NomeIcone;
  tom: 'azul' | 'ambar' | 'verde' | 'roxo';
  titulo: string;
  /** Ação no canto do cabeçalho (ex.: Adicionar chamado) */
  acao?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function CartaoFicha({
  id,
  icone,
  tom,
  titulo,
  acao,
  className,
  children,
}: CartaoFichaProps) {
  return (
    <section
      className={`ficha-cartao${className ? ` ${className}` : ''}`}
      aria-labelledby={`${id}-titulo`}
    >
      <div className="ficha-cartao__cab">
        <span className={`ficha-icone ficha-tom--${tom}`} aria-hidden="true">
          <Icone name={icone} tamanho={20} />
        </span>
        <h2 id={`${id}-titulo`} className="ficha-h2">
          {titulo}
        </h2>
        {acao}
      </div>
      {children}
    </section>
  );
}

export function EstadoVazioCartao({
  icone,
  tom,
  titulo,
  texto,
  idTexto,
  children,
}: {
  icone: NomeIcone;
  tom: CartaoFichaProps['tom'];
  titulo: string;
  texto: string;
  idTexto?: string;
  children?: ReactNode;
}) {
  return (
    <div className="ficha-vazio">
      <span className={`ficha-icone ficha-tom--${tom}`} aria-hidden="true">
        <Icone name={icone} tamanho={20} />
      </span>
      <p className="ficha-vazio__titulo">{titulo}</p>
      <p id={idTexto} className="ficha-vazio__texto">
        {texto}
      </p>
      {children}
    </div>
  );
}

export default CartaoFicha;
