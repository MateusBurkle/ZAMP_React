/**
 * Checklist de abertura (resumo): contagem por situação, próximos itens em aberto e o link
 * "Ver checklist completo" para /lojas/:id/checklist. A edição fica na tela do checklist.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_CHECKLIST, type ItemChecklist } from '../../tipos/ficha-loja.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { diasEntre } from '../../utilitarios/checklist-regras.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';
import { proximosItens, type OrigemFicha } from './ficha-loja-utilitarios.ts';

const ROTULO = Object.fromEntries(SITUACOES_CHECKLIST) as Record<ItemChecklist['situacao'], string>;
const CLASSE_STATUS: Record<ItemChecklist['situacao'], string> = {
  pendente: 'pendente',
  solicitado: 'solicitado',
  concluido: 'concluido',
  nao_necessario: 'neutro',
};

interface CartaoChecklistProps {
  lojaId: string;
  /** Origem da ficha, repassada à tela do checklist para o Voltar continuar certo */
  origem?: OrigemFicha;
  itens: readonly ItemChecklist[];
  hoje?: string;
}

export function CartaoChecklist({ lojaId, origem, itens, hoje }: CartaoChecklistProps) {
  const destino = `/lojas/${encodeURIComponent(lojaId)}/checklist`;
  const estado = origem ? { origem } : undefined;
  const proximos = proximosItens(itens);
  const referencia = hoje ?? hojeISOLocal();
  const linkRegras = (
    <Link to="/regras-prazo" state={{ lojaId, origem }} className="ficha-link">
      Regras de prazo desta loja
      <Icone name="arrow" tamanho={16} />
    </Link>
  );
  return (
    <CartaoFicha
      id="ficha-checklist"
      icone="clipboard-check"
      tom="verde"
      titulo="Checklist de abertura"
      className="ficha-checklist"
    >
      {itens.length === 0 ? (
        <EstadoVazioCartao
          icone="clipboard-check"
          tom="verde"
          titulo="Checklist ainda não gerado"
          texto="O checklist ainda não foi criado para esta loja."
        >
          <Link to={destino} state={estado} className="ficha-link">
            Gerar checklist
            <Icone name="arrow" tamanho={16} />
          </Link>
          {linkRegras}
        </EstadoVazioCartao>
      ) : (
        <>
          <ul className="ficha-contagens">
            {SITUACOES_CHECKLIST.map(([situacao, rotulo]) => (
              <li
                key={situacao}
                className={`ficha-contagem ficha-contagem--${CLASSE_STATUS[situacao]}`}
              >
                <span className="ficha-contagem__rotulo">
                  <i aria-hidden="true" />
                  {rotulo}
                </span>
                <b>{itens.filter((i) => i.situacao === situacao).length}</b>
              </li>
            ))}
          </ul>
          <h3 className="ficha-checklist__subtitulo">Próximos itens</h3>
          {proximos.length === 0 ? (
            <p className="ficha-vazio__texto">Nenhum item em aberto.</p>
          ) : (
            <ul className="ficha-itens">
              {proximos.map((i) => (
                <li key={i.id}>
                  <span>
                    {i.titulo}
                    {i.prazo && diasEntre(referencia, i.prazo) < 0 && (
                      <span className="ficha-itens__vencido"> (prazo vencido)</span>
                    )}
                  </span>
                  <span className={`ficha-status ficha-status--${CLASSE_STATUS[i.situacao]}`}>
                    <i aria-hidden="true" />
                    {ROTULO[i.situacao]}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to={destino} state={estado} className="ficha-link">
            Ver checklist completo
            <Icone name="arrow" tamanho={16} />
          </Link>
          {linkRegras}
        </>
      )}
    </CartaoFicha>
  );
}

export default CartaoChecklist;
