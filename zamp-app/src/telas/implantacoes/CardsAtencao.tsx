/**
 * Componente que exibe até 3 cards para lojas com risco alto ou score de atenção alto
 *
 * Funcionalidade:
 * - Calcula score de atenção para cada loja
 * - Ordena por score descendente
 * - Exibe até 3 lojas com score > 0
 * - Se nenhuma loja tem atenção, retorna null (não renderiza seção)
 * - Clique em um card seleciona a loja
 */

import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import { calcularScoreAtencao } from './implantacoes-utilitarios.ts';
import './cards-atencao.css';

interface CardsAtencaoProps {
  lojas: Loja[];
  pendencias: PendenciaImplantacao[];
  onSelecionar?: (lojaId: string) => void;
}

export function CardsAtencao({ lojas, pendencias, onSelecionar }: CardsAtencaoProps) {
  // Calcula score de atenção para cada loja com etapa
  const lojasComScore = lojas
    .filter((l) => l.etapa)
    .map((l) => ({
      loja: l,
      scoreInfo: calcularScoreAtencao(l, pendencias),
    }))
    .filter((x) => x.scoreInfo.score > 0)
    .sort((a, b) => b.scoreInfo.score - a.scoreInfo.score)
    .slice(0, 3);

  // Se não há lojas em atenção, não renderiza nada
  if (lojasComScore.length === 0) {
    return null;
  }

  return (
    <section className="cards-atencao">
      <h2 className="cards-atencao__titulo">
        <Icone name="alert" /> Exige atenção agora
      </h2>
      <div className="cards-atencao__grid">
        {lojasComScore.map(({ loja, scoreInfo }) => (
          <button
            key={loja.id}
            type="button"
            className={`cards-atencao__card ${
              scoreInfo.mensagens.some((m) => m.includes('Risco'))
                ? 'cards-atencao__card--critical'
                : 'cards-atencao__card--warning'
            }`}
            onClick={() => onSelecionar?.(loja.id)}
            aria-label={`Selecionar ${loja.nome}`}
          >
            <div className="cards-atencao__marca">{loja.marca?.substring(0, 2).toUpperCase() || '—'}</div>
            <div className="cards-atencao__content">
              <div className="cards-atencao__nome">{loja.nome}</div>
              <div className="cards-atencao__mensagens">
                {scoreInfo.mensagens.slice(0, 3).map((msg, idx) => (
                  <span key={idx} className="cards-atencao__tag">
                    {msg}
                  </span>
                ))}
              </div>
            </div>
            <div className="cards-atencao__seta">
              <Icone name="arrow-right" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
