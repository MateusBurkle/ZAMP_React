/**
 * Entrega da loja (resumo, 5.9): evidências, parceiros e validação, com a situação calculada, e o
 * link "Abrir entrega da loja" para /lojas/:id/entrega. A edição fica na tela da entrega.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { ResumoEntrega } from '../../tipos/entrega.ts';
import { ROTULO_SITUACAO_ENTREGA } from '../../utilitarios/entrega-regras.ts';
import CartaoFicha from './CartaoFicha.tsx';
import type { OrigemFicha } from './ficha-loja-utilitarios.ts';

interface CartaoEntregaProps {
  lojaId: string;
  origem?: OrigemFicha;
  resumo: ResumoEntrega;
}

export function CartaoEntrega({ lojaId, origem, resumo }: CartaoEntregaProps) {
  const { evidencias, resolvidos, total, situacao } = resumo;
  const completo = total > 0 && resolvidos === total;
  const validacao =
    situacao === 'validada'
      ? { texto: 'Validada', classe: 'concluido' }
      : situacao === 'pronta'
        ? { texto: 'Pode validar', classe: 'pendente' }
        : { texto: 'Aguardando', classe: 'neutro' };
  const linhas = [
    {
      titulo: 'Evidências',
      detalhe: 'links registrados',
      texto: `${evidencias} ${evidencias === 1 ? 'link' : 'links'}`,
      classe: evidencias > 0 ? 'solicitado' : 'neutro',
    },
    {
      titulo: 'Parceiros',
      detalhe: 'entregues ou não se aplica',
      texto: `${resolvidos} de ${total}`,
      classe: completo ? 'concluido' : 'pendente',
    },
    {
      titulo: 'Validação',
      detalhe: ROTULO_SITUACAO_ENTREGA[situacao],
      texto: validacao.texto,
      classe: validacao.classe,
    },
  ];
  return (
    <CartaoFicha id="ficha-entrega" icone="shield-check" tom="verde" titulo="Entrega da loja">
      <ul className="ficha-itens ficha-itens--fornecedores">
        {linhas.map((l) => (
          <li key={l.titulo}>
            <span className="ficha-fornecedor">
              <b>{l.titulo}</b>
              <small>{l.detalhe}</small>
            </span>
            <span className={`ficha-status ficha-status--${l.classe}`}>
              <i aria-hidden="true" />
              {l.texto}
            </span>
          </li>
        ))}
      </ul>
      <Link
        to={`/lojas/${encodeURIComponent(lojaId)}/entrega`}
        state={origem ? { origem } : undefined}
        className="ficha-link"
      >
        Abrir entrega da loja
        <Icone name="arrow" tamanho={16} />
      </Link>
    </CartaoFicha>
  );
}

export default CartaoEntrega;
