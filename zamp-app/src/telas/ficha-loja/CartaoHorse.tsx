/**
 * HORSE da loja (resumo, 5.3c): situação calculada, itens pendentes e prazo de envio, com o link
 * "Abrir" para /lojas/:id/horse. A conferência fica na tela da HORSE.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_HORSE } from '../../tipos/horse.ts';
import CartaoFicha from './CartaoFicha.tsx';
import type { ResumoHorseFicha } from './ficha-horse-resumo.ts';
import type { OrigemFicha } from './ficha-loja-utilitarios.ts';

const ROTULO_SITUACAO: Record<string, string> = Object.fromEntries(SITUACOES_HORSE);

interface CartaoHorseProps {
  lojaId: string;
  origem?: OrigemFicha;
  resumo: ResumoHorseFicha;
}

export function CartaoHorse({ lojaId, origem, resumo }: CartaoHorseProps) {
  return (
    <CartaoFicha id="ficha-horse" icone="clipboard-check" tom="roxo" titulo="HORSE">
      <dl className="ficha-horse__linhas">
        <div>
          <dt>Situação</dt>
          <dd>
            <span className={`ficha-selo ficha-selo--horse-${resumo.situacao}`}>
              {ROTULO_SITUACAO[resumo.situacao]}
            </span>
          </dd>
        </div>
        <div>
          <dt>Itens pendentes</dt>
          <dd>{resumo.itensPendentes}</dd>
        </div>
        <div>
          <dt>Prazo de envio</dt>
          <dd className="ficha-horse__prazo">{resumo.prazo}</dd>
        </div>
      </dl>
      <Link
        to={`/lojas/${encodeURIComponent(lojaId)}/horse`}
        state={origem ? { origem } : undefined}
        className="ficha-link"
        aria-label="Abrir HORSE da loja"
      >
        Abrir
        <Icone name="arrow" tamanho={16} />
      </Link>
    </CartaoFicha>
  );
}

export default CartaoHorse;
