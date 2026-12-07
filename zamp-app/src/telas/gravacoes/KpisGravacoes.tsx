/**
 * Indicadores do topo da lista de gravações (rdKpisGrav + rdKpis do protótipo).
 * Estilos .rd-kpi em css/style.css. Cada indicador é um botão: "Gravações" limpa o filtro e
 * os demais alternam o filtro da lista (aria-pressed). A duração total é só informativa
 * (subtítulo do primeiro indicador), pois não há critério natural de filtro.
 */

import type { IndicadoresGravacoes } from '../../tipos/gravacao.ts';
import { formatarDuracaoTotal } from '../../servicos/gravacoes-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import type { NomeIcone } from '../../componentes/Icone.tsx';
import type { FiltroGravacoes } from './gravacoes-utilitarios.ts';

interface KpisGravacoesProps {
  indicadores: IndicadoresGravacoes;
  filtro: FiltroGravacoes;
  /** Quantas gravações entram em cada filtro (contagem de cartões). */
  gravacoesPorFiltro: Record<Exclude<FiltroGravacoes, ''>, number>;
  aoAlternar: (filtro: Exclude<FiltroGravacoes, ''>) => void;
  aoLimpar: () => void;
}

interface ItemKpi {
  i: NomeIcone;
  t: string;
  n: number;
  s: string;
  c: string;
  filtro?: Exclude<FiltroGravacoes, ''>;
}

function KpisGravacoes({
  indicadores,
  filtro,
  gravacoesPorFiltro,
  aoAlternar,
  aoLimpar,
}: KpisGravacoesProps) {
  const duracao = formatarDuracaoTotal(indicadores.duracaoTotalSegundos);
  const itens: ItemKpi[] = [
    {
      i: 'video',
      t: 'Gravações',
      n: indicadores.total,
      s: duracao ? `${duracao} de conteúdo` : '',
      c: 'v',
    },
    {
      i: 'check',
      t: 'Com legenda',
      n: indicadores.comLegenda,
      s: indicadores.total ? `${indicadores.percentualComLegenda}% do total` : '',
      c: 'g',
      filtro: 'legenda',
    },
    {
      i: 'lista-marcadores',
      t: 'Capítulos mapeados',
      n: indicadores.capitulos,
      s: 'com horário e procedimento',
      c: 'b',
      filtro: 'capitulos',
    },
    {
      i: 'tpl',
      t: 'Procedimentos',
      n: indicadores.procedimentos,
      s: 'gerados pelas gravações',
      c: 'm',
      filtro: 'procedimentos',
    },
  ];

  return (
    <div className="rd-kpis">
      {itens.map((k) => {
        const conteudo = (
          <>
            <span className={`rd-ki ${k.c}`}>
              <Icone name={k.i} className="i3" />
            </span>
            <div className="rd-kt">
              <small>{k.t}</small>
              <b>{k.n}</b>
              {k.s && <em>{k.s}</em>}
            </div>
          </>
        );
        if (!k.filtro) {
          return (
            <button
              type="button"
              className="rd-kpi rd-kpi-acao"
              key={k.t}
              aria-label={`Mostrar todas as gravações, ${k.n}${duracao ? `, ${duracao} de conteúdo` : ''}`}
              onClick={aoLimpar}
            >
              {conteudo}
            </button>
          );
        }
        const f = k.filtro;
        return (
          <button
            type="button"
            className="rd-kpi rd-kpi-filtro"
            key={k.t}
            aria-pressed={filtro === f}
            aria-label={`Filtrar: ${k.t}, ${k.n}, ${gravacoesPorFiltro[f]} gravações`}
            onClick={() => aoAlternar(f)}
          >
            {conteudo}
          </button>
        );
      })}
    </div>
  );
}

export default KpisGravacoes;
