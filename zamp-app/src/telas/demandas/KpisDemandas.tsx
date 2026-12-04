/**
 * Quatro indicadores do topo (rdKpisDem do protótipo): Demandas, Concluídas, Em aberto e
 * Atrasadas, sempre sobre todos os cartões do quadro (os filtros não alteram os números).
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { ResumoDemandas } from '../../tipos/demanda.ts';

interface KpisDemandasProps {
  resumo: ResumoDemandas;
}

interface ItemKpi {
  icone: NomeIcone;
  titulo: string;
  valor: number;
  detalhe: string;
  cor: string;
}

function KpisDemandas({ resumo }: KpisDemandasProps) {
  const concluidas = resumo.total - resumo.abertos;
  const itens: ItemKpi[] = [
    { icone: 'task', titulo: 'Demandas', valor: resumo.total, detalhe: 'neste quadro', cor: 'v' },
    {
      icone: 'check',
      titulo: 'Concluídas',
      valor: concluidas,
      detalhe: resumo.total ? `${Math.round((concluidas / resumo.total) * 100)}% do total` : '',
      cor: 'g',
    },
    {
      icone: 'clock',
      titulo: 'Em aberto',
      valor: resumo.abertos,
      detalhe: 'ainda sem conclusão',
      cor: 'b',
    },
    {
      icone: 'flag',
      titulo: 'Atrasadas',
      valor: resumo.atrasados,
      detalhe: 'prazo vencido',
      cor: resumo.atrasados ? 'r' : 'o',
    },
  ];

  return (
    <div className="rd-kpis">
      {itens.map((k) => (
        <div className="rd-kpi" key={k.titulo}>
          <span className={`rd-ki ${k.cor}`}>
            <Icone name={k.icone} className="i3" />
          </span>
          <div className="rd-kt">
            <small>{k.titulo}</small>
            <b>{k.valor}</b>
            {k.detalhe && <em>{k.detalhe}</em>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default KpisDemandas;
