/**
 * Quatro indicadores do topo (rdKpisDem do protótipo): Demandas, Concluídas, Em aberto e
 * Atrasadas, sempre sobre todos os cartões do quadro (os filtros não alteram os números).
 * Cada um é um botão que filtra por situação (aria-pressed), no padrão de Implantações.
 * "Demandas" limpa o filtro; clicar no indicador ativo também desfaz o filtro.
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { ResumoDemandas, SituacaoDemanda } from '../../tipos/demanda.ts';

interface KpisDemandasProps {
  resumo: ResumoDemandas;
  /** Filtro de situação ligado (undefined = todos). */
  situacao: SituacaoDemanda | undefined;
  onAlterarSituacao: (situacao: SituacaoDemanda | undefined) => void;
}

interface ItemKpi {
  /** Situação que o indicador liga; undefined = limpa o filtro. */
  situacao: SituacaoDemanda | undefined;
  icone: NomeIcone;
  titulo: string;
  valor: number;
  detalhe: string;
  tom: 'primaria' | 'sucesso' | 'info' | 'perigo' | 'neutro';
}

function KpisDemandas({ resumo, situacao, onAlterarSituacao }: KpisDemandasProps) {
  const concluidas = resumo.total - resumo.abertos;
  const itens: ItemKpi[] = [
    {
      icone: 'layers',
      situacao: undefined,
      titulo: 'Demandas',
      valor: resumo.total,
      detalhe: 'neste quadro',
      tom: 'primaria',
    },
    {
      icone: 'check-circle',
      situacao: 'concluidas',
      titulo: 'Concluídas',
      valor: concluidas,
      detalhe: resumo.total ? `${Math.round((concluidas / resumo.total) * 100)}% do total` : '',
      tom: 'sucesso',
    },
    {
      icone: 'circle-dot',
      situacao: 'abertas',
      titulo: 'Em aberto',
      valor: resumo.abertos,
      detalhe: 'ainda sem conclusão',
      tom: 'info',
    },
    {
      icone: 'clock',
      situacao: 'atrasadas',
      titulo: 'Atrasadas',
      valor: resumo.atrasados,
      detalhe: 'prazo vencido',
      tom: resumo.atrasados ? 'perigo' : 'neutro',
    },
  ];

  return (
    <div className="rd-kpis" role="group" aria-label="Indicadores das demandas">
      {itens.map((k) => {
        const ativo = k.situacao === situacao;
        return (
          <button
            type="button"
            className="rd-kpi rd-kpi-filtro"
            key={k.titulo}
            aria-pressed={k.situacao ? ativo : undefined}
            onClick={() => onAlterarSituacao(ativo ? undefined : k.situacao)}
          >
            <span className={`dm-icone-caixa dm-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={20} />
            </span>
            <span className="rd-kt">
              <small>{k.titulo}</small>
              <b>{k.valor}</b>
              {k.detalhe && <em>{k.detalhe}</em>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default KpisDemandas;
