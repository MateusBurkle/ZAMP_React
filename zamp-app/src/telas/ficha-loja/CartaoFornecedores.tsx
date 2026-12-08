/** Fornecedores da loja com a situação do agendamento (exemplo somente leitura até a 5.4). */

import { SITUACOES_FORNECEDOR, type FornecedorDaLoja } from '../../tipos/ficha-loja.ts';
import { formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';

const ROTULO = Object.fromEntries(SITUACOES_FORNECEDOR) as Record<
  FornecedorDaLoja['situacao'],
  string
>;
const CLASSE_STATUS: Record<FornecedorDaLoja['situacao'], string> = {
  a_agendar: 'pendente',
  agendado: 'solicitado',
  concluido: 'concluido',
};

export function CartaoFornecedores({
  fornecedores,
}: {
  fornecedores: readonly FornecedorDaLoja[];
}) {
  return (
    <CartaoFicha id="ficha-fornecedores" icone="users" tom="roxo" titulo="Fornecedores">
      {fornecedores.length === 0 ? (
        <EstadoVazioCartao
          icone="users"
          tom="roxo"
          titulo="Nenhum fornecedor vinculado"
          texto="Fornecedores e montadora aparecem aqui quando forem vinculados à loja."
        />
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
    </CartaoFicha>
  );
}

export default CartaoFornecedores;
