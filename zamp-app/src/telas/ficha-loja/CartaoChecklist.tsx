/** Checklist de abertura: contagem por situação e lista de itens (exemplo somente leitura). */

import { SITUACOES_CHECKLIST, type ItemChecklist } from '../../tipos/ficha-loja.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';

const ROTULO = Object.fromEntries(SITUACOES_CHECKLIST) as Record<ItemChecklist['situacao'], string>;
const CLASSE_STATUS: Record<ItemChecklist['situacao'], string> = {
  pendente: 'pendente',
  solicitado: 'solicitado',
  concluido: 'concluido',
  nao_necessario: 'neutro',
};

export function CartaoChecklist({ itens }: { itens: readonly ItemChecklist[] }) {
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
        />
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
          <ul className="ficha-itens">
            {itens.map((i) => (
              <li key={i.id}>
                <span>{i.titulo}</span>
                <span className={`ficha-status ficha-status--${CLASSE_STATUS[i.situacao]}`}>
                  <i aria-hidden="true" />
                  {ROTULO[i.situacao]}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </CartaoFicha>
  );
}

export default CartaoChecklist;
