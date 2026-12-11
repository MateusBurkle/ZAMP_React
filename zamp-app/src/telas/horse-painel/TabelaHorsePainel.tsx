/**
 * Tabela do Painel HORSE: marca, número, loja, UF, inauguração, situação, itens que faltam,
 * prazo de envio (data + selo) e a ação Abrir (leva à HORSE da loja).
 */

import { Link } from 'react-router';
import { SITUACOES_HORSE } from '../../tipos/horse.ts';
import {
  textoItensQueFaltam,
  type LinhaPainelHorse,
} from '../../utilitarios/horse-painel-regras.ts';
import { formatarData } from '../implantacoes/implantacoes-utilitarios.ts';

const ROTULO_SITUACAO = Object.fromEntries(SITUACOES_HORSE) as Record<string, string>;

function CelulaPrazo({ linha }: { linha: LinhaPainelHorse }) {
  if (linha.destino === 'netlogic') {
    return (
      <div className="hp-destino">
        <b>Netlogic</b>
        <span>Sem prazo e-Deploy</span>
      </div>
    );
  }
  if (linha.estadoPrazo === 'sem_inauguracao') {
    return <span className="hp-defina">Defina a inauguração</span>;
  }
  if (!linha.prazo) return <span className="lj-data">—</span>;
  return (
    <div className="hp-prazo">
      <span className="lj-data">{formatarData(linha.prazo)}</span>
      {linha.estadoPrazo === 'vencido' && <span className="hp-selo hp-selo--vencido">Vencido</span>}
      {linha.estadoPrazo === 'vence_em_breve' && (
        <span className="hp-selo hp-selo--breve">Vence em breve</span>
      )}
    </div>
  );
}

export function TabelaHorsePainel({ linhas }: { linhas: readonly LinhaPainelHorse[] }) {
  return (
    <div className="lj-tabela-caixa">
      <table className="lj-tabela hp-tabela">
        <colgroup>
          <col className="hp-col-marca" />
          <col className="hp-col-numero" />
          <col className="hp-col-nome" />
          <col className="hp-col-uf" />
          <col className="hp-col-inauguracao" />
          <col className="hp-col-situacao" />
          <col className="hp-col-itens" />
          <col className="hp-col-prazo" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Marca</th>
            <th scope="col">Número</th>
            <th scope="col">Loja</th>
            <th scope="col">UF</th>
            <th scope="col">Inauguração</th>
            <th scope="col">Situação</th>
            <th scope="col">Itens que faltam</th>
            <th scope="col">Prazo de envio</th>
            <th scope="col" className="hp-th-acao">
              Ação
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.id}>
              <td className="hp-marca">{l.marca}</td>
              <td className="lj-data">{l.numero || '—'}</td>
              <td className="lj-nome">{l.nome}</td>
              <td className="hp-uf">{l.uf}</td>
              <td className="lj-data">{l.inauguracao ? formatarData(l.inauguracao) : '—'}</td>
              <td>
                <span className={`lj-situacao hp-situacao--${l.situacao}`}>
                  {ROTULO_SITUACAO[l.situacao]}
                </span>
              </td>
              <td
                className={
                  l.situacao === 'aguardando' && l.faltam ? 'hp-itens hp-itens--faltam' : 'hp-itens'
                }
              >
                {textoItensQueFaltam(l)}
              </td>
              <td>
                <CelulaPrazo linha={l} />
              </td>
              <td className="hp-td-acao">
                <Link
                  to={`/lojas/${encodeURIComponent(l.id)}/horse`}
                  className="lj-botao lj-botao--ficha"
                  aria-label={`Abrir HORSE de ${l.nome}`}
                >
                  Abrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TabelaHorsePainel;
