/** Tabela da prévia da importação: uma linha por linha da planilha, com rolagem interna. */

import Icone from '../../componentes/Icone.tsx';
import type { LinhaPrevia, StatusLinha } from '../../servicos/importacao-servico.ts';
import {
  dataParaTexto,
  projetoParaTexto,
  ROTULO_STATUS,
  textoChecklist,
} from './importar-planilha-utilitarios.ts';

const TOM_SELO: Record<StatusLinha, string> = {
  nova: 'ip-selo--sucesso',
  atualizar: 'ip-selo--info',
  erro: 'ip-selo--perigo',
  ignorada: 'ip-selo--neutro',
};

interface TabelaPreviaProps {
  linhas: LinhaPrevia[];
  sobrescrever: Readonly<Record<number, boolean>>;
  onSobrescrever: (numeroLinha: number, marcado: boolean) => void;
}

function Situacao({
  linha,
  marcado,
  onSobrescrever,
}: {
  linha: LinhaPrevia;
  marcado: boolean;
  onSobrescrever: (marcado: boolean) => void;
}) {
  return (
    <div className="ip-situacao">
      <span className={`ficha-selo ip-selo ${TOM_SELO[linha.status]}`}>
        <i aria-hidden="true" />
        {ROTULO_STATUS[linha.status]}
      </span>

      {linha.status === 'erro' &&
        linha.motivos.map((m) => (
          <span key={m} className="ip-motivo ip-motivo--erro">
            <Icone name="alert-triangle" tamanho={16} />
            {m}
          </span>
        ))}

      {linha.status === 'ignorada' && linha.motivo && (
        <span className="ip-motivo">{linha.motivo}</span>
      )}

      {linha.status === 'atualizar' && (
        <>
          {linha.diferencas
            .filter((d) => d.estado !== 'mantido')
            .map((d) => {
              const troca = d.estado === 'sera_trocado';
              const trocada = troca && marcado;
              return (
                <span key={d.campo} className="ip-diferenca">
                  <span className="ip-diferenca__campo">{d.rotulo}:</span>
                  <span className={trocada ? 'ip-diferenca__antigo' : undefined}>
                    {d.atual ?? 'vazio'}
                  </span>
                  <span className="ip-diferenca__destino">
                    <Icone name="arrow" tamanho={16} />
                    <span
                      className={
                        troca && !trocada ? 'ip-diferenca__ignorado' : 'ip-diferenca__novo'
                      }
                    >
                      {d.novo}
                    </span>
                    <span
                      className={`ip-diferenca__estado${trocada ? ' ip-diferenca__estado--troca' : troca ? '' : ' ip-diferenca__estado--ok'}`}
                    >
                      {trocada ? 'será trocado' : troca ? 'mantido' : 'será preenchido'}
                    </span>
                  </span>
                </span>
              );
            })}
          {linha.semAlteracoes && <span className="ip-motivo">Nada a gravar: já está igual.</span>}
          {linha.temTroca && (
            <label className="ip-sobrescrever">
              <input
                type="checkbox"
                checked={marcado}
                aria-label={`Sobrescrever a linha ${linha.numeroLinha}`}
                onChange={(ev) => onSobrescrever(ev.target.checked)}
              />
              <span className="ip-sobrescrever__caixa" aria-hidden="true">
                {marcado && <Icone name="check" tamanho={16} />}
              </span>
              Sobrescrever
            </label>
          )}
        </>
      )}

      {linha.avisos.map((a) => (
        <span key={a} className="ip-motivo">
          {a}
        </span>
      ))}
    </div>
  );
}

export function TabelaPrevia({ linhas, sobrescrever, onSobrescrever }: TabelaPreviaProps) {
  return (
    <div
      className="ip-tabela-rolagem"
      role="region"
      aria-label="Linhas da prévia da importação"
      tabIndex={0}
    >
      <table className="ip-tabela">
        <thead>
          <tr>
            <th scope="col" className="ip-col-linha">
              Linha
            </th>
            <th scope="col">Loja</th>
            <th scope="col">Cidade/UF</th>
            <th scope="col">Projeto</th>
            <th scope="col">Inauguração</th>
            <th scope="col">Checklist</th>
            <th scope="col">Situação da importação</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => {
            const d = l.dados;
            return (
              <tr key={l.numeroLinha}>
                <td className="ip-col-linha">{l.numeroLinha}</td>
                <td>
                  {d ? (
                    <>
                      <b className="ip-loja__nome">{d.nome}</b>
                      <span className="ip-loja__chave">
                        {d.marca} · nº {d.numero}
                      </span>
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td>{d ? `${d.cidade} · ${d.uf}` : '—'}</td>
                <td>{d ? projetoParaTexto(d.tipo_projeto) : '—'}</td>
                <td>{d ? dataParaTexto(d.inauguracao) : '—'}</td>
                <td>{textoChecklist(l)}</td>
                <td>
                  <Situacao
                    linha={l}
                    marcado={sobrescrever[l.numeroLinha] === true}
                    onSobrescrever={(m) => onSobrescrever(l.numeroLinha, m)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TabelaPrevia;
