/** Procedimentos relacionados à loja (exemplo somente leitura até a ligação com a Biblioteca). */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { ProcedimentoRelacionado } from '../../tipos/ficha-loja.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';
import ChipSistema from './ChipSistema.tsx';

export function CartaoProcedimentos({
  procedimentos,
}: {
  procedimentos: readonly ProcedimentoRelacionado[];
}) {
  return (
    <CartaoFicha
      id="ficha-procedimentos"
      icone="book"
      tom="azul"
      titulo="Procedimentos relacionados"
    >
      {procedimentos.length === 0 ? (
        <EstadoVazioCartao
          icone="book"
          tom="azul"
          titulo="Nenhum procedimento relacionado"
          texto="Procedimentos da Biblioteca ligados à marca aparecem aqui."
        >
          <Link to="/biblioteca" className="ficha-link">
            Abrir a Biblioteca
            <Icone name="arrow" tamanho={16} />
          </Link>
        </EstadoVazioCartao>
      ) : (
        <ul className="ficha-lista-proc">
          {procedimentos.map((p) => (
            <li key={p.id}>
              <Link to="/biblioteca" className="ficha-proc">
                <span className="ficha-proc__texto">
                  <span className="ficha-proc__topo">
                    <ChipSistema rotulo={p.sistema} tom={p.tom} />
                    <span className="ficha-status ficha-status--concluido">
                      <i aria-hidden="true" />
                      Confirmado
                    </span>
                  </span>
                  <b>{p.titulo}</b>
                  <span className="ficha-proc__passos">{p.passos} passos</span>
                </span>
                <Icone name="chevron-right" tamanho={20} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </CartaoFicha>
  );
}

export default CartaoProcedimentos;
