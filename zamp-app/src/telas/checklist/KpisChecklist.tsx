/**
 * Quatro indicadores do checklist (padrão .rd-kpi da ficha): Total, Concluídos, Em aberto e
 * Vencidos. Todos contam só itens aplicáveis (sem "Não necessário"). Sem checklist: "—".
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { ItemChecklist } from '../../tipos/ficha-loja.ts';
import { calcularIndicadores, subtextoTotal } from '../../utilitarios/checklist-regras.ts';

interface KpisChecklistProps {
  /** Sem itens = checklist não gerado */
  itens: readonly ItemChecklist[];
  /** Data de hoje (AAAA-MM-DD) */
  hoje: string;
}

interface Kpi {
  icone: NomeIcone;
  tom: string;
  rotulo: string;
  valor: string;
  detalhe: string;
  perigo?: boolean;
}

export function KpisChecklist({ itens, hoje }: KpisChecklistProps) {
  const gerado = itens.length > 0;
  const ind = calcularIndicadores(itens, hoje);

  const kpis: Kpi[] = [
    {
      icone: 'list',
      tom: 'roxo',
      rotulo: 'Total',
      valor: gerado ? String(ind.total) : '—',
      detalhe: gerado ? subtextoTotal(ind.naoNecessarios) : 'não gerado',
    },
    {
      icone: 'clipboard-check',
      tom: 'verde',
      rotulo: 'Concluídos',
      valor: gerado ? `${ind.concluidos} de ${ind.total}` : '—',
      detalhe: gerado ? 'itens concluídos' : 'não gerado',
    },
    {
      icone: 'clock',
      tom: 'ambar',
      rotulo: 'Em aberto',
      valor: gerado ? String(ind.emAberto) : '—',
      detalhe: gerado ? 'pendentes ou solicitados' : 'não gerado',
    },
    {
      icone: 'alert',
      tom: 'perigo',
      rotulo: 'Vencidos',
      valor: gerado ? String(ind.vencidos) : '—',
      detalhe: gerado ? 'itens com prazo vencido' : 'não gerado',
      perigo: gerado && ind.vencidos > 0,
    },
  ];

  return (
    <section className="ficha-kpis ck-kpis" aria-label="Resumo do checklist">
      {kpis.map((k) => (
        <div key={k.rotulo} className="rd-kpi ficha-kpi">
          <div className="ficha-kpi__topo">
            <span className={`ficha-icone ficha-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={18} />
            </span>
            <small>{k.rotulo}</small>
          </div>
          <div className="rd-kt">
            <b className={k.perigo ? 'ck-kpi__perigo' : undefined}>{k.valor}</b>
            <em>{k.detalhe}</em>
          </div>
        </div>
      ))}
    </section>
  );
}

export default KpisChecklist;
