/**
 * Chamados da loja: tabela (número, item, data, ações) com editar e excluir por linha.
 * "Adicionar chamado" só funciona com checklist gerado; sem ele fica desabilitado, com a dica
 * visível "Crie o checklist da loja para cadastrar chamados." ligada por aria-describedby.
 */

import { forwardRef, useId } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Chamado } from '../../tipos/chamado.ts';
import { formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import CartaoFicha, { EstadoVazioCartao } from './CartaoFicha.tsx';

export const DICA_SEM_CHECKLIST = 'Crie o checklist da loja para cadastrar chamados.';

interface CartaoChamadosProps {
  chamados: readonly Chamado[];
  temChecklist: boolean;
  onAdicionar: () => void;
  onEditar: (chamado: Chamado) => void;
  onExcluir: (chamado: Chamado) => void;
}

export const CartaoChamados = forwardRef<HTMLButtonElement, CartaoChamadosProps>(
  function CartaoChamados({ chamados, temChecklist, onAdicionar, onEditar, onExcluir }, ref) {
    const idDica = useId();
    const mostraDica = !temChecklist && chamados.length > 0;
    const botao = (
      <button
        ref={ref}
        type="button"
        className="ficha-botao ficha-botao--secundario ficha-chamados__adicionar"
        disabled={!temChecklist}
        aria-describedby={temChecklist ? undefined : idDica}
        onClick={onAdicionar}
      >
        <Icone name="plus" tamanho={18} />
        Adicionar chamado
      </button>
    );

    return (
      <div className="ficha-chamados-caixa">
        <CartaoFicha
          id="ficha-chamados"
          icone="inbox"
          tom="ambar"
          titulo="Chamados"
          className={`ficha-chamados${mostraDica ? ' ficha-chamados--com-dica' : ''}`}
          acao={botao}
        >
          {chamados.length === 0 ? (
            <EstadoVazioCartao
              icone="inbox"
              tom="ambar"
              titulo="Nenhum chamado nesta loja"
              texto={
                temChecklist
                  ? 'Use "Adicionar chamado" para cadastrar o primeiro.'
                  : DICA_SEM_CHECKLIST
              }
              idTexto={temChecklist ? undefined : idDica}
            />
          ) : (
            <table className="ficha-tabela">
              <thead>
                <tr>
                  <th scope="col">Chamado</th>
                  <th scope="col" className="ficha-tabela__item">
                    Item do checklist
                  </th>
                  <th scope="col" className="ficha-tabela__data">
                    Data
                  </th>
                  <th scope="col" className="ficha-tabela__acoes">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {chamados.map((c) => (
                  <tr key={c.id}>
                    <th scope="row" className="ficha-tabela__numero">
                      {c.numero}
                      <span className="ficha-tabela__item-compacto">Item: {c.item}</span>
                    </th>
                    <td className="ficha-tabela__item">{c.item}</td>
                    <td className="ficha-tabela__data">{formatarData(c.data)}</td>
                    <td className="ficha-tabela__acoes">
                      <button
                        type="button"
                        className="ficha-botao-icone"
                        aria-label={`Editar chamado ${c.numero}`}
                        onClick={() => onEditar(c)}
                      >
                        <Icone name="pencil" tamanho={18} />
                      </button>
                      <button
                        type="button"
                        className="ficha-botao-icone ficha-botao-icone--perigo"
                        aria-label={`Excluir chamado ${c.numero}`}
                        onClick={() => onExcluir(c)}
                      >
                        <Icone name="trash" tamanho={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {mostraDica && (
            <p id={idDica} className="ficha-chamados__dica">
              <Icone name="alert" tamanho={16} />
              {DICA_SEM_CHECKLIST}
            </p>
          )}
        </CartaoFicha>
      </div>
    );
  },
);

export default CartaoChamados;
