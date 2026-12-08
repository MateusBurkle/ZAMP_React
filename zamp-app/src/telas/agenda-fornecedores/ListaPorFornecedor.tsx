/**
 * Lista de agendamentos agrupada por fornecedor (visão Dia e área "Sem data"). Em telas largas
 * mostra cabeçalho de colunas; cada grupo tem título com a quantidade.
 */

import type { Agendamento } from '../../tipos/agenda.ts';
import type { SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { agruparPorFornecedor, textoQuantidade } from '../../utilitarios/agenda-regras.ts';
import Icone from '../../componentes/Icone.tsx';
import LinhaAgendamento from './LinhaAgendamento.tsx';

export interface AcoesLinha {
  lojas: ReadonlyMap<string, Loja>;
  ocupados: ReadonlySet<string>;
  onSituacao: (a: Agendamento, situacao: SituacaoFornecedor) => void;
  onEditar: (a: Agendamento) => void;
  onExcluir: (a: Agendamento) => void;
}

export function CabecalhoColunas() {
  return (
    <div className="ag-colunas" aria-hidden="true">
      <span>Loja</span>
      <span>Montadora</span>
      <span>Serviço / item</span>
      <span>Data</span>
      <span>Situação</span>
      <span>Ações</span>
    </div>
  );
}

export function ListaPorFornecedor({
  itens,
  lojas,
  ocupados,
  onSituacao,
  onEditar,
  onExcluir,
}: AcoesLinha & { itens: readonly Agendamento[] }) {
  const grupos = agruparPorFornecedor(itens, lojas);
  return (
    <div className="ag-lista">
      <CabecalhoColunas />
      {grupos.map((g) => (
        <section key={g.fornecedor} className="ag-grupo" aria-label={g.fornecedor}>
          <h3 className="ag-grupo__titulo">
            <Icone name="users" tamanho={16} />
            <span className="ag-grupo__nome">{g.fornecedor}</span>
            <small>{textoQuantidade(g.itens.length, 'agendamento', 'agendamentos')}</small>
          </h3>
          <ul className="ag-linhas">
            {g.itens.map((a) => (
              <LinhaAgendamento
                key={a.id}
                agendamento={a}
                loja={lojas.get(a.lojaId)}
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

export default ListaPorFornecedor;
