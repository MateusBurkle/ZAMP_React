/**
 * Quatro indicadores do Painel HORSE, clicáveis como filtro (padrão .rd-kpi-filtro, aria-pressed).
 * Mostram o total do painel, não o da lista filtrada. Clicar de novo no ativo remove o filtro.
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { SituacaoHorse } from '../../tipos/horse.ts';
import type { ContagemPainelHorse } from '../../utilitarios/horse-painel-regras.ts';

interface KpisHorsePainelProps {
  contagem: ContagemPainelHorse;
  situacao: SituacaoHorse | '';
  atrasadas: boolean;
  onSituacao: (situacao: SituacaoHorse | '') => void;
  onAtrasadas: () => void;
}

interface Kpi {
  chave: keyof ContagemPainelHorse;
  situacao?: SituacaoHorse;
  rotulo: string;
  apoio: string;
  icone: NomeIcone;
  tom: string;
}

const KPIS: readonly Kpi[] = [
  {
    chave: 'aguardando',
    situacao: 'aguardando',
    rotulo: 'Aguardando dados',
    apoio: 'Com itens por conferir',
    icone: 'clock',
    tom: 'ambar',
  },
  {
    chave: 'pronta',
    situacao: 'pronta',
    rotulo: 'Pronta para envio',
    apoio: 'Com conferência concluída',
    icone: 'clipboard-check',
    tom: 'verde',
  },
  {
    chave: 'enviada',
    situacao: 'enviada',
    rotulo: 'Enviada',
    apoio: 'Com envio registrado',
    icone: 'calendar-check',
    tom: 'azul',
  },
  {
    chave: 'atrasadas',
    rotulo: 'Atrasadas',
    apoio: 'Prazo de envio vencido',
    icone: 'alert-circle',
    tom: 'perigo',
  },
];

export function KpisHorsePainel({
  contagem,
  situacao,
  atrasadas,
  onSituacao,
  onAtrasadas,
}: KpisHorsePainelProps) {
  return (
    <section className="hp-kpis" aria-label="Resumo das HORSEs">
      {KPIS.map((k) => {
        const ativo = k.situacao ? situacao === k.situacao : atrasadas;
        return (
          <button
            key={k.chave}
            type="button"
            className="rd-kpi rd-kpi-filtro lj-kpi hp-kpi"
            aria-pressed={ativo}
            onClick={() => (k.situacao ? onSituacao(ativo ? '' : k.situacao) : onAtrasadas())}
          >
            <span className={`ficha-icone lj-kpi__icone hp-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={18} />
            </span>
            <span className="rd-kt">
              <small>{k.rotulo}</small>
              <b>{contagem[k.chave]}</b>
              <span className="hp-kpi__apoio">{k.apoio}</span>
            </span>
          </button>
        );
      })}
    </section>
  );
}

export default KpisHorsePainel;
