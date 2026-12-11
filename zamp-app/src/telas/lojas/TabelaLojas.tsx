/**
 * Tabela da tela Lojas: ID, loja, marca, estado, situação, inauguração, checklist e ações
 * (Ficha, Checklist e Entrega). O ID aparece sempre por inteiro (quebra de linha), inclusive UUIDs.
 */

import { Link } from 'react-router';
import type { LojaDaLista, ProgressoChecklist } from '../../servicos/lojas-lista-servico.ts';
import { formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import { percentualChecklist, rotuloSituacao } from './filtro-lista-lojas.ts';

function ChecklistDaLoja({ progresso, nome }: { progresso: ProgressoChecklist; nome: string }) {
  if (!progresso.gerado) return <span className="lj-checklist__vazio">Não iniciado</span>;
  const { concluidos, total } = progresso;
  const percentual = percentualChecklist(concluidos, total);
  return (
    <div className="lj-checklist">
      <span className="lj-checklist__texto">
        {concluidos} de {total} concluídos
      </span>
      <div
        className={`lj-barra${total > 0 && concluidos === total ? ' lj-barra--completa' : ''}`}
        role="progressbar"
        aria-label={`Checklist de ${nome}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={concluidos}
      >
        <span style={{ width: `${percentual}%` }} />
      </div>
    </div>
  );
}

export function TabelaLojas({ itens }: { itens: readonly LojaDaLista[] }) {
  return (
    <div className="lj-tabela-caixa">
      <table className="lj-tabela">
        <colgroup>
          <col className="lj-col-id" />
          <col className="lj-col-nome" />
          <col className="lj-col-marca" />
          <col className="lj-col-uf" />
          <col className="lj-col-situacao" />
          <col className="lj-col-inauguracao" />
          <col className="lj-col-checklist" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Loja</th>
            <th scope="col">Marca</th>
            <th scope="col">Estado</th>
            <th scope="col">Situação</th>
            <th scope="col">Inauguração</th>
            <th scope="col">Checklist</th>
            <th scope="col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {itens.map(({ loja, checklist }) => {
            const base = `/lojas/${encodeURIComponent(loja.id)}`;
            const inauguracao = loja.inauguracao ? formatarData(loja.inauguracao) : '';
            return (
              <tr key={loja.id}>
                <td className="lj-id">
                  <span title={loja.id}>{loja.id}</span>
                </td>
                <td className="lj-nome">{loja.nome}</td>
                <td className="lj-marca">{loja.marca ?? '—'}</td>
                <td className="lj-uf">{loja.uf}</td>
                <td>
                  <span className={`lj-situacao lj-situacao--${loja.situacao}`}>
                    {rotuloSituacao(loja.situacao)}
                  </span>
                </td>
                <td className="lj-data">{inauguracao || '—'}</td>
                <td>
                  <ChecklistDaLoja progresso={checklist} nome={loja.nome} />
                </td>
                <td>
                  <div className="lj-acoes">
                    <Link
                      to={base}
                      className="lj-botao lj-botao--ficha"
                      aria-label={`Ficha de ${loja.nome}`}
                    >
                      Ficha
                    </Link>
                    <Link
                      to={`${base}/checklist`}
                      className="lj-botao"
                      aria-label={`Checklist de ${loja.nome}`}
                    >
                      Checklist
                    </Link>
                    <Link
                      to={`${base}/entrega`}
                      className="lj-botao"
                      aria-label={`Entrega de ${loja.nome}`}
                    >
                      Entrega
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TabelaLojas;
