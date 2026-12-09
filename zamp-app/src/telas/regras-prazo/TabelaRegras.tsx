/**
 * Tabela "Regras por item e fornecedor": Regra/item, Fornecedor ou área, Dias úteis antes da
 * inauguração, Origem e Ações, com subcabeçalhos por grupo. Em telas estreitas vira cartões com
 * pares rótulo/valor (o CSS escolhe a apresentação).
 */

import Icone from '../../componentes/Icone.tsx';
import type { RegraResolvida } from '../../tipos/regras-prazo.ts';
import { textoDiasUteis } from '../../utilitarios/prazo-regras.ts';
import { DiasDaRegra, Selo } from './PartesRegras.tsx';
import { areaDaRegra, type DefinicaoRegra, type TipoRegra } from './regras-prazo-utilitarios.ts';

export interface LinhaRegra {
  definicao: DefinicaoRegra;
  regra: RegraResolvida;
  /** Dias do padrão global, mostrados quando a regra está ajustada na loja */
  padrao?: number;
}

const GRUPOS: ReadonlyArray<{
  tipo: TipoRegra;
  titulo: string;
  icone: 'list' | 'users';
  unidade: [string, string];
}> = [
  { tipo: 'item', titulo: 'Itens do checklist', icone: 'list', unidade: ['item', 'itens'] },
  {
    tipo: 'fornecedor',
    titulo: 'Fornecedores da agenda',
    icone: 'users',
    unidade: ['regra', 'regras'],
  },
];

export function TabelaRegras({
  linhas,
  onEditar,
}: {
  linhas: readonly LinhaRegra[];
  onEditar: (definicao: DefinicaoRegra, regra: RegraResolvida) => void;
}) {
  return (
    <table className="rp-tabela">
      <caption className="somente-leitor">Regras por item e fornecedor</caption>
      <thead>
        <tr>
          <th scope="col">Regra / item</th>
          <th scope="col">Fornecedor ou área</th>
          <th scope="col">Dias úteis antes da inauguração</th>
          <th scope="col">Origem</th>
          <th scope="col" className="rp-col-acoes">
            Ações
          </th>
        </tr>
      </thead>
      {GRUPOS.map((g) => {
        const doGrupo = linhas.filter((l) => l.definicao.tipo === g.tipo);
        if (doGrupo.length === 0) return null;
        return (
          <tbody key={g.tipo}>
            <tr className="rp-grupo">
              <th scope="colgroup" colSpan={5}>
                <div className="rp-grupo__conteudo">
                  <Icone name={g.icone} tamanho={16} />
                  <span>{g.titulo}</span>
                  <small>
                    {doGrupo.length} {doGrupo.length === 1 ? g.unidade[0] : g.unidade[1]}
                  </small>
                </div>
              </th>
            </tr>
            {doGrupo.map(({ definicao: d, regra, padrao }) => (
              <tr key={d.chave} className="rp-linha">
                <th scope="row" className="rp-col-nome">
                  {d.titulo}
                </th>
                <td className="rp-col-area" data-rotulo="Fornecedor ou área">
                  {areaDaRegra(d)}
                </td>
                <td data-rotulo="Dias úteis antes da inauguração">
                  <DiasDaRegra regra={regra} />
                  {regra.origem === 'loja' && (
                    <small className="rp-padrao">
                      Padrão: {padrao === undefined ? 'não definido' : textoDiasUteis(padrao)}
                    </small>
                  )}
                </td>
                <td data-rotulo="Origem">
                  {regra.origem === 'loja' ? (
                    <Selo tom="roxo" icone="pencil">
                      Ajustada nesta loja
                    </Selo>
                  ) : (
                    <Selo tom="cinza">Padrão</Selo>
                  )}
                </td>
                <td className="rp-col-acoes">
                  <button
                    type="button"
                    className="ficha-botao-icone rp-editar"
                    aria-label={`${regra.dias === undefined ? 'Definir' : 'Editar'} regra de ${d.titulo}`}
                    onClick={() => onEditar(d, regra)}
                  >
                    <Icone name="pencil" tamanho={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        );
      })}
    </table>
  );
}

export default TabelaRegras;
