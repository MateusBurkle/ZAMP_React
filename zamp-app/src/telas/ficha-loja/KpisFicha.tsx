/** Quatro indicadores da ficha (padrão .rd-kpi): inauguração, chamados, checklist e fornecedores. */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { ItemChecklist, FornecedorDaLoja } from '../../tipos/ficha-loja.ts';
import { calcularIndicadores } from '../../utilitarios/checklist-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { diasAte, formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import { valorKpiInauguracao } from './ficha-loja-utilitarios.ts';

interface KpisFichaProps {
  inauguracao?: string;
  totalChamados: number;
  checklist: readonly ItemChecklist[];
  fornecedores: readonly FornecedorDaLoja[];
  /** Data de hoje (AAAA-MM-DD); injetável nos testes */
  hoje?: string;
}

interface Kpi {
  icone: NomeIcone;
  tom: string;
  rotulo: string;
  valor: string;
  detalhe: string;
}

export function KpisFicha({
  inauguracao,
  totalChamados,
  checklist,
  fornecedores,
  hoje,
}: KpisFichaProps) {
  // Mesma regra do checklist (5.2): conta só itens aplicáveis, sem "Não necessário"
  const { concluidos, total: aplicaveis } = calcularIndicadores(checklist, hoje ?? hojeISOLocal());
  const agendados = fornecedores.filter(
    (f) => f.situacao === 'agendado' || f.situacao === 'concluido',
  ).length;
  const dias = inauguracao ? diasAte(inauguracao, hoje) : null;

  const kpis: Kpi[] = [
    {
      icone: 'calendar',
      tom: 'azul',
      rotulo: 'Inauguração',
      valor: valorKpiInauguracao(dias),
      detalhe: inauguracao ? formatarData(inauguracao) : 'não informada',
    },
    {
      icone: 'inbox',
      tom: 'ambar',
      rotulo: 'Chamados',
      valor: String(totalChamados),
      detalhe: 'nesta loja',
    },
    {
      icone: 'clipboard-check',
      tom: 'verde',
      rotulo: 'Checklist',
      valor: checklist.length > 0 ? `${concluidos} de ${aplicaveis}` : '—',
      detalhe: checklist.length > 0 ? 'itens concluídos' : 'não gerado',
    },
    {
      icone: 'users',
      tom: 'roxo',
      rotulo: 'Fornecedores',
      valor: fornecedores.length > 0 ? `${agendados} de ${fornecedores.length}` : '0',
      detalhe: fornecedores.length > 0 ? 'agendados ou concluídos' : 'vinculados',
    },
  ];

  return (
    <section className="ficha-kpis" aria-label="Resumo da loja">
      {kpis.map((k) => (
        <div key={k.rotulo} className="rd-kpi ficha-kpi">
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
        </div>
      ))}
    </section>
  );
}

export default KpisFicha;
