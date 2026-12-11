/**
 * Cinco indicadores da tela Lojas, clicáveis como filtro de situação (padrão .rd-kpi-filtro).
 * Mostram o cadastro inteiro. "Todas as lojas" limpa só a situação; clicar de novo no indicador
 * ativo também volta para "Todas as lojas".
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { SituacaoLoja } from '../../tipos/loja.ts';

interface KpisLojasProps {
  contagem: Record<SituacaoLoja | 'todas', number>;
  situacao: SituacaoLoja | '';
  onEscolher: (situacao: SituacaoLoja | '') => void;
}

interface Kpi {
  valor: SituacaoLoja | '';
  chave: SituacaoLoja | 'todas';
  rotulo: string;
  icone: NomeIcone;
  tom: string;
}

const KPIS: readonly Kpi[] = [
  { valor: '', chave: 'todas', rotulo: 'Todas as lojas', icone: 'store', tom: 'roxo' },
  { valor: 'ativa', chave: 'ativa', rotulo: 'Ativa', icone: 'check', tom: 'verde' },
  {
    valor: 'implantacao',
    chave: 'implantacao',
    rotulo: 'Em implantação',
    icone: 'store',
    tom: 'roxo',
  },
  { valor: 'pausada', chave: 'pausada', rotulo: 'Pausada', icone: 'pause', tom: 'ambar' },
  { valor: 'encerrada', chave: 'encerrada', rotulo: 'Encerrada', icone: 'x', tom: 'neutro' },
];

export function KpisLojas({ contagem, situacao, onEscolher }: KpisLojasProps) {
  return (
    <section className="lj-kpis" aria-label="Resumo das lojas por situação">
      {KPIS.map((k) => (
        <button
          key={k.chave}
          type="button"
          className="rd-kpi rd-kpi-filtro lj-kpi"
          aria-pressed={situacao === k.valor}
          onClick={() => onEscolher(situacao === k.valor ? '' : k.valor)}
        >
          <span className={`ficha-icone lj-kpi__icone ficha-tom--${k.tom}`} aria-hidden="true">
            <Icone name={k.icone} tamanho={18} />
          </span>
          <span className="rd-kt">
            <small>{k.rotulo}</small>
            <b>{contagem[k.chave]}</b>
          </span>
        </button>
      ))}
    </section>
  );
}

export default KpisLojas;
