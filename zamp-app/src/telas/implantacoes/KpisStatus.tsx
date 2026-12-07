/**
 * Indicadores da tela Implantações: 6 cartões que também são filtros da lista.
 *
 * Em aberto, Ativas, Inauguram em (7/15/30 dias, botões segmentados), Em risco ou escaladas,
 * Pendências vencidas e Pendências pós-inaug. Clicar de novo desfaz o filtro. O estado
 * (aria-pressed) vem dos filtros da lista, então fica sincronizado com os selects.
 */

import Icone from '../../componentes/Icone.tsx';
import type { NomeIcone } from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import {
  contarLojasAbertas,
  contarLojasAtivas,
  contarLojasPorPrazo,
  contarPendenciasPosPosInauguracao,
  contarPendenciasVencidas,
  kpiAtivo,
  type ChaveKpi,
  type FiltrosImplantacoes,
} from './implantacoes-utilitarios.ts';
import './kpis-status.css';

export type KpiChave = Exclude<ChaveKpi, ''>;

interface KpisStatusProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
  filtros: FiltrosImplantacoes;
  onAlternar: (chave: KpiChave) => void;
}

interface Cartao {
  chave: KpiChave;
  icone: NomeIcone;
  titulo: string;
  valor: number;
  tom: string;
  classe: string;
}

export function KpisStatus({ lojas, pendencias, filtros, onAlternar }: KpisStatusProps) {
  const lojasAbertas = lojas.filter((l) => l.situacao === 'implantacao' && l.etapa);
  const vencidas = contarPendenciasVencidas(pendencias);

  const cartoes: Cartao[] = [
    {
      chave: 'abertas',
      icone: 'layers',
      titulo: 'Em aberto',
      valor: contarLojasAbertas(lojas),
      tom: 'primaria',
      classe: 'impl-kpi--aberto',
    },
    {
      chave: 'ativas',
      icone: 'play-circle',
      titulo: 'Ativas',
      valor: contarLojasAtivas(lojas),
      tom: 'sucesso',
      classe: 'impl-kpi--ativas',
    },
    {
      chave: 'risco',
      icone: 'shield-alert',
      titulo: 'Em risco ou escaladas',
      valor: lojasAbertas.filter((l) => l.risco === 'alto' || l.escalada).length,
      tom: 'perigo',
      classe: 'impl-kpi--risco',
    },
    {
      chave: 'vencidas',
      icone: 'clock',
      titulo: 'Pendências vencidas',
      valor: vencidas,
      tom: 'aviso',
      classe: 'impl-kpi--vencidas',
    },
    {
      chave: 'pos',
      icone: 'clipboard-check',
      titulo: 'Pendências pós-inaug.',
      valor: contarPendenciasPosPosInauguracao(pendencias, lojas),
      tom: 'neutro',
      classe: 'impl-kpi--pos',
    },
  ];

  const prazos: Array<{ chave: KpiChave; dias: number }> = [
    { chave: 'prazo7', dias: 7 },
    { chave: 'prazo15', dias: 15 },
    { chave: 'prazo30', dias: 30 },
  ];

  const renderCartao = (c: Cartao) => {
    const ativo = kpiAtivo(filtros, c.chave);
    return (
      <button
        key={c.chave}
        type="button"
        className={`impl-kpi rd-kpi rd-kpi-filtro impl-tom--${c.tom} ${c.classe}`}
        aria-pressed={ativo}
        aria-label={`${c.titulo}: ${c.valor}`}
        onClick={() => onAlternar(c.chave)}
      >
        <span className="impl-kpi__topo">
          <span className="impl-icone-caixa" aria-hidden="true">
            <Icone name={c.icone} tamanho={20} />
          </span>
          <Icone name="chevron-right" tamanho={18} className="impl-kpi__chevron" />
        </span>
        <span className="impl-kpi__rotulo" aria-hidden="true">
          {c.titulo}
        </span>
        <b className="impl-kpi__valor" aria-hidden="true">
          {c.valor}
        </b>
      </button>
    );
  };

  const [aberto, ativas, risco, vencidasCartao, pos] = cartoes as [
    Cartao,
    Cartao,
    Cartao,
    Cartao,
    Cartao,
  ];

  return (
    <section className="impl-kpis" aria-label="Indicadores das implantações">
      {renderCartao(aberto)}
      {renderCartao(ativas)}
      <div
        className="impl-kpi impl-kpi--prazo rd-kpi impl-tom--info"
        role="group"
        aria-label="Inauguram em"
      >
        <span className="impl-kpi__topo">
          <span className="impl-icone-caixa" aria-hidden="true">
            <Icone name="calendar" tamanho={20} />
          </span>
          <span className="impl-kpi__rotulo impl-kpi__rotulo--linha">Inauguram em</span>
        </span>
        <div className="impl-segmentos">
          {prazos.map(({ chave, dias }) => {
            const valor = contarLojasPorPrazo(lojasAbertas, dias);
            return (
              <button
                key={chave}
                type="button"
                className="impl-segmento"
                aria-pressed={kpiAtivo(filtros, chave)}
                aria-label={`Inauguram em ${dias} dias: ${valor}`}
                onClick={() => onAlternar(chave)}
              >
                <span aria-hidden="true">{dias} dias</span>
                <b aria-hidden="true">{valor}</b>
              </button>
            );
          })}
        </div>
      </div>
      {renderCartao(risco)}
      {renderCartao(vencidasCartao)}
      {renderCartao(pos)}
    </section>
  );
}
