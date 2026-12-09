/** Fornecedores da loja com a situação do agendamento (derivados da agenda, 5.4) e link para ela. */

import { useEffect } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_FORNECEDOR, type FornecedorDaLoja } from '../../tipos/ficha-loja.ts';
import { formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';
import type { OrigemFicha } from './ficha-loja-utilitarios.ts';

const ROTULO = Object.fromEntries(SITUACOES_FORNECEDOR) as Record<
  FornecedorDaLoja['situacao'],
  string
>;
const CLASSE_STATUS: Record<FornecedorDaLoja['situacao'], string> = {
  a_agendar: 'pendente',
  agendado: 'solicitado',
  concluido: 'concluido',
};

interface CartaoFornecedoresProps {
  fornecedores: readonly FornecedorDaLoja[];
  /** Loja de origem: a agenda usa para o link "Voltar para a ficha da loja" */
  lojaId?: string;
  origem?: OrigemFicha;
  /** Realça o cartão e rola até ele (vindo do alerta de prazo calculado do Mapa) */
  emDestaque?: boolean;
}

export function CartaoFornecedores({
  fornecedores,
  lojaId,
  origem,
  emDestaque = false,
}: CartaoFornecedoresProps) {
  useEffect(() => {
    if (emDestaque) {
      document
        .getElementById('ficha-fornecedores-titulo')
        ?.scrollIntoView?.({ block: 'center', behavior: 'auto' });
    }
  }, [emDestaque]);
  const link = (
    <Link to="/agenda-fornecedores" state={{ lojaId, origem }} className="ficha-link">
      Abrir agenda de fornecedores
      <Icone name="arrow" tamanho={16} />
    </Link>
  );
  return (
    <CartaoFicha
      id="ficha-fornecedores"
      icone="users"
      tom="roxo"
      titulo="Fornecedores"
      className={emDestaque ? 'ficha-cartao--destaque' : undefined}
    >
      {fornecedores.length === 0 ? (
        <EstadoVazioCartao
          icone="users"
          tom="roxo"
          titulo="Nenhum fornecedor vinculado"
          texto="Fornecedores e montadora aparecem aqui quando forem vinculados à loja."
        >
          {link}
        </EstadoVazioCartao>
      ) : (
        <ul className="ficha-itens ficha-itens--fornecedores">
          {fornecedores.map((f) => (
            <li key={f.id}>
              <span className="ficha-fornecedor">
                <b>{f.nome}</b>
                <small>
                  {[f.papel, f.data ? formatarData(f.data) : 'Sem data']
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </span>
              <span className={`ficha-status ficha-status--${CLASSE_STATUS[f.situacao]}`}>
                <i aria-hidden="true" />
                {ROTULO[f.situacao]}
              </span>
            </li>
          ))}
        </ul>
      )}
      {fornecedores.length > 0 && link}
    </CartaoFicha>
  );
}

export default CartaoFornecedores;
