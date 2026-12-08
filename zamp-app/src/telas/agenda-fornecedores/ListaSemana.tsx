/**
 * Semana em lista por dia (tablet e celular): mesma coleção de dados da grade, em linhas com o
 * fornecedor na própria linha. Só dias com itens aparecem; o dia de hoje fica destacado.
 */

import type { Agendamento } from '../../tipos/agenda.ts';
import type { SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { agruparPorDia, rotuloDia } from '../../utilitarios/agenda-regras.ts';
import LinhaAgendamento from './LinhaAgendamento.tsx';
import type { AcoesLinha } from './ListaPorFornecedor.tsx';

interface ListaSemanaProps extends AcoesLinha {
  itens: readonly Agendamento[];
  hoje: string;
  lojas: ReadonlyMap<string, Loja>;
  onSituacao: (a: Agendamento, situacao: SituacaoFornecedor) => void;
}

export function ListaSemana({
  itens,
  hoje,
  lojas,
  ocupados,
  onSituacao,
  onEditar,
  onExcluir,
}: ListaSemanaProps) {
  const dias = agruparPorDia(itens, lojas);
  return (
    <div className="ag-lista ag-semana-lista" role="group" aria-label="Agenda da semana por dia">
      {dias.map((d) => (
        <section key={d.data} className="ag-grupo" aria-label={rotuloDia(d.data)}>
          <h3
            className={`ag-grupo__titulo ag-grupo__titulo--dia${d.data === hoje ? ' ag-grupo__titulo--hoje' : ''}`}
          >
            <span className="ag-grupo__nome">{rotuloDia(d.data)}</span>
            <small>{d.itens.length}</small>
          </h3>
          <ul className="ag-linhas">
            {d.itens.map((a) => (
              <LinhaAgendamento
                key={a.id}
                agendamento={a}
                loja={lojas.get(a.lojaId)}
                mostrarFornecedor
                ocupado={ocupados.has(a.id)}
                onSituacao={onSituacao}
                onEditar={onEditar}
                onExcluir={onExcluir}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default ListaSemana;
