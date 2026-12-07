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
  tom: 'primaria' | 'sucesso' | 'info' | 'perigo' | 'neutro';
}

function KpisDemandas({ resumo }: KpisDemandasProps) {
  const concluidas = resumo.total - resumo.abertos;
  const itens: ItemKpi[] = [
    {
      icone: 'layers',
      titulo: 'Demandas',
      valor: resumo.total,
      detalhe: 'neste quadro',
      tom: 'primaria',
    },
    {
      icone: 'check-circle',
      titulo: 'Concluídas',
      valor: concluidas,
      detalhe: resumo.total ? `${Math.round((concluidas / resumo.total) * 100)}% do total` : '',
      tom: 'sucesso',
    },
    {
      icone: 'circle-dot',
      titulo: 'Em aberto',
      valor: resumo.abertos,
      detalhe: 'ainda sem conclusão',
      tom: 'info',
    },
    {
      icone: 'clock',
      titulo: 'Atrasadas',
      valor: resumo.atrasados,
      detalhe: 'prazo vencido',
      tom: resumo.atrasados ? 'perigo' : 'neutro',
    },
  ];

  return (
    <div className="rd-kpis">
      {itens.map((k) => (
        <div className="rd-kpi" key={k.titulo}>
          <span className={`dm-icone-caixa dm-tom--${k.tom}`} aria-hidden="true">
            <Icone name={k.icone} tamanho={20} />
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
