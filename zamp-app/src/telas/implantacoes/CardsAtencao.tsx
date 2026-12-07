/**
 * Componente que exibe cards (todos, em faixa horizontal rolável) para lojas com risco alto ou score de atenção alto
 *
 * Funcionalidade:
 * - Calcula score de atenção para cada loja
 * - Ordena por score descendente
 * - Exibe todas as lojas com score > 0 em faixa rolável horizontalmente
 * - Se nenhuma loja tem atenção, retorna null (não renderiza seção)
 * - Clique em um card seleciona a loja
 */

import Icone from '../../componentes/Icone.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';
import { calcularScoreAtencao, ini, rdCor } from './implantacoes-utilitarios.ts';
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
    .sort((a, b) => b.scoreInfo.score - a.scoreInfo.score);

  // Se não há lojas em atenção, não renderiza nada
  if (lojasComScore.length === 0) {
    return null;
  }

  // Determina se tem mensagens críticas (bad) para definir classe do card
  const temMensagensCriticas = (msgs: Array<[string, string]>) =>
    msgs.some(([tipo]) => tipo === 'bad');

  return (
    <section aria-label="Exige atenção agora">
      <h2 className="imp-h">
        <Icone name="alert" /> Exige atenção agora
      </h2>
      <div
        className="imp-ats"
        role="region"
        aria-label="Lojas que exigem atenção, role horizontalmente para ver mais"
        tabIndex={0}
      >
        {lojasComScore.map(({ loja, scoreInfo }) => (
          <button
            key={loja.id}
            type="button"
            className={`imp-at ${temMensagensCriticas(scoreInfo.mensagens) ? 'bad' : 'info'}`}
            onClick={() => onSelecionar?.(loja.id)}
            aria-label={`Selecionar ${loja.nome}`}
          >
            <div
              className={`imp-br sc${rdCor(loja.marca || '')}`}
              title={loja.marca || 'Sem marca'}
            >
              {ini(loja.marca || '') || '—'}
            </div>
            <div className="imp-at-t">
              <b>{loja.nome}</b>
              <div className="imp-at-m">
                {scoreInfo.mensagens.slice(0, 3).map(([tipo, msg], idx) => (
                  <span key={idx} className={`imp-tag ${tipo}`}>
                    {msg}
                  </span>
                ))}
              </div>
            </div>
            <Icone name="right" />
          </button>
        ))}
      </div>
    </section>
  );
}
