/**
 * Quatro indicadores da agenda, clicáveis como filtro de situação (padrão .rd-kpi-filtro).
 * Contam o período visível mais os itens sem data. O KPI ativo tem contorno primário; clicar
 * de novo no ativo volta para "Total".
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { FiltroSituacao, IndicadoresAgenda } from '../../utilitarios/agenda-regras.ts';

interface KpisAgendaProps {
  indicadores: IndicadoresAgenda;
  ativo: FiltroSituacao;
  onFiltrar: (filtro: FiltroSituacao) => void;
}

interface Kpi {
  filtro: FiltroSituacao;
  icone: NomeIcone;
  tom: string;
  rotulo: string;
  valor: number;
  detalhe: string;
}

export function KpisAgenda({ indicadores, ativo, onFiltrar }: KpisAgendaProps) {
  const kpis: Kpi[] = [
    {
      filtro: 'total',
      icone: 'list',
      tom: 'roxo',
      rotulo: 'Total',
      valor: indicadores.total,
      detalhe: 'no período',
    },
    {
      filtro: 'a_agendar',
      icone: 'clock',
      tom: 'ambar',
      rotulo: 'A agendar',
      valor: indicadores.aAgendar,
      detalhe: 'sem data definida',
    },
    {
      filtro: 'agendado',
      icone: 'calendar',
      tom: 'azul',
      rotulo: 'Agendados',
      valor: indicadores.agendados,
      detalhe: 'com data marcada',
    },
    {
      filtro: 'concluido',
      icone: 'clipboard-check',
      tom: 'verde',
      rotulo: 'Concluídos',
      valor: indicadores.concluidos,
      detalhe: 'realizados',
    },
  ];
  return (
    <section className="ficha-kpis ag-kpis" aria-label="Resumo da agenda">
      {kpis.map((k) => (
        <button
          key={k.filtro}
          type="button"
          className="rd-kpi rd-kpi-filtro ficha-kpi"
          aria-pressed={ativo === k.filtro}
          onClick={() => onFiltrar(ativo === k.filtro ? 'total' : k.filtro)}
        >
          <div className="ficha-kpi__topo">
            <span className={`ficha-icone ficha-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={18} />
            </span>
            <small>{k.rotulo}</small>
          </div>
          <div className="rd-kt">
            <b>{k.valor}</b>
            <em>{k.detalhe}</em>
          </div>
        </button>
      ))}
    </section>
  );
}

export default KpisAgenda;
