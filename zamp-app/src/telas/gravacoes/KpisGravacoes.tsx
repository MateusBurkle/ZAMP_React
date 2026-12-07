/**
 * Indicadores do topo da lista de gravações (rdKpisGrav + rdKpis do protótipo).
 * Estilos .rd-kpi em css/style.css.
 */

import type { IndicadoresGravacoes } from '../../tipos/gravacao.ts';
import { formatarDuracaoTotal } from '../../servicos/gravacoes-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import type { NomeIcone } from '../../componentes/Icone.tsx';

interface ItemKpi {
  i: NomeIcone;
  t: string;
  n: number;
  s: string;
  c: string;
}

function KpisGravacoes({ indicadores }: { indicadores: IndicadoresGravacoes }) {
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
    },
    {
      i: 'lista-marcadores',
      t: 'Capítulos mapeados',
      n: indicadores.capitulos,
      s: 'com horário e procedimento',
      c: 'b',
    },
    {
      i: 'tpl',
      t: 'Procedimentos',
      n: indicadores.procedimentos,
      s: 'gerados pelas gravações',
      c: 'm',
    },
  ];

  return (
    <div className="rd-kpis">
      {itens.map((k) => (
        <div className="rd-kpi" key={k.t}>
          <span className={`rd-ki ${k.c}`}>
            <Icone name={k.i} className="i3" />
          </span>
          <div className="rd-kt">
            <small>{k.t}</small>
            <b>{k.n}</b>
            {k.s && <em>{k.s}</em>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default KpisGravacoes;
