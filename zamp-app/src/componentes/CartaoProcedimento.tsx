/**
 * Componente: Cartão de procedimento
 * Exibe informações resumidas de um procedimento na lista da Biblioteca
 */

import { Link } from 'react-router';
import type { Procedimento } from '../tipos/procedimento.ts';
import '../estilos/cartao-procedimento.css';

interface CartaoProcedimentoProps {
  procedimento: Procedimento;
  destaqueTime?: boolean;
}

export function CartaoProcedimento({
  procedimento,
  destaqueTime = false,
}: CartaoProcedimentoProps) {
  const totalPassos = procedimento.steps.length;
  const passosConfirmados = procedimento.steps.filter(
    s => s.validation === 'CONFIRMADO'
  ).length;
  const passosComPendencia = procedimento.steps.some(
    s => s.validation === 'PENDENTE'
  );

  return (
    <li className={`cartao-procedimento ${destaqueTime ? 'cartao-procedimento--time' : ''}`}>
      <Link to={`/biblioteca/${procedimento.id}`} className="cartao-procedimento__link">
        <div className="cartao-procedimento__conteudo">
          <h3 className="cartao-procedimento__titulo">{procedimento.name}</h3>

          <p className="cartao-procedimento__objetivo">
            {procedimento.objective}
          </p>

          <div className="cartao-procedimento__rodape">
            <div className="cartao-procedimento__info">
              <span className="cartao-procedimento__tag">{procedimento.category}</span>
              <span className="cartao-procedimento__sistema">{procedimento.system}</span>
            </div>

            <div className="cartao-procedimento__status">
              <span className="cartao-procedimento__passos">
                {passosConfirmados}/{totalPassos} passos
              </span>
              {passosComPendencia && (
                <span className="cartao-procedimento__pendencia">pendência</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}
