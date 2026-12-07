/**
 * Pipeline de implantações: rosca com o total e uma linha por etapa.
 *
 * Conta as lojas em aberto (com etapa e situação diferente de "concluída"). Linhas e
 * segmentos da rosca são botões (aria-pressed) que filtram a lista por etapa; clicar de
 * novo desfaz. A etapa escolhida vem dos filtros da lista (sincronizada com o select Etapa).
 */

import { useMemo, type KeyboardEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { ETAPAS_IMPLANTACAO } from '../../tipos/loja.ts';
import { IMP_COR, pluralizar } from './implantacoes-utilitarios.ts';
import './pipeline-implantacao.css';

interface PipelineImplantacaoProps {
  lojas: Loja[];
  /** Etapa filtrada na lista ('' para nenhuma). */
  etapaSelecionada?: string;
  /** Alterna o filtro por etapa. */
  onEscolherEtapa?: (etapa: string) => void;
}

const RAIO = 52;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

export function PipelineImplantacao({
  lojas,
  etapaSelecionada = '',
  onEscolherEtapa,
}: PipelineImplantacaoProps) {
  const abertas = useMemo(
    () => lojas.filter((l) => l.etapa && l.situacao_impl !== 'concluida'),
    [lojas],
  );

  const pipe = useMemo(
    () =>
      ETAPAS_IMPLANTACAO.map(([chave, nome]) => ({
        chave,
        nome,
        cor: IMP_COR[chave],
        q: abertas.filter((l) => l.etapa === chave).length,
      })),
    [abertas],
  );

  const total = abertas.length;
  const divisor = total || 1;

  const segmentos = pipe
    .map((x, i) => ({
      ...x,
      inicio: pipe.slice(0, i).reduce((soma, y) => soma + y.q, 0),
    }))
    .filter((x) => x.q > 0)
    .map((x) => {
      const comprimento = (x.q / divisor) * CIRCUNFERENCIA;
      const visivel = Math.max(0, comprimento - 2);
      return {
        chave: x.chave,
        nome: x.nome,
        q: x.q,
        cor: x.cor,
        tracejado: `${visivel.toFixed(2)} ${(CIRCUNFERENCIA - visivel).toFixed(2)}`,
        deslocamento: -(x.inicio / divisor) * CIRCUNFERENCIA,
      };
    });

  const aoTeclar = (e: KeyboardEvent<SVGCircleElement>, chave: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onEscolherEtapa?.(chave);
    }
  };

  const descricao = (nome: string, q: number) => `${nome}: ${q} ${pluralizar(q, 'loja', 'lojas')}`;

  return (
    <section className="impl-cartao impl-pipeline" aria-labelledby="impl-pipeline-titulo">
      <div className="impl-cartao__cab">
        <span className="impl-icone-caixa impl-tom--primaria" aria-hidden="true">
          <Icone name="bar-chart" tamanho={20} />
        </span>
        <div className="impl-cartao__titulos">
          <h2 id="impl-pipeline-titulo" className="impl-h2">
            Pipeline de implantações
          </h2>
          <p className="impl-sub">Lojas por etapa · clique para filtrar a lista</p>
        </div>
      </div>

      <div className="impl-pipeline__corpo">
        <svg
          className="impl-rosca"
          viewBox="0 0 140 140"
          role="group"
          aria-label={`Lojas por etapa: ${total} ${pluralizar(total, 'loja', 'lojas')} no total`}
          data-filtrando={etapaSelecionada ? 'true' : 'false'}
        >
          <circle cx="70" cy="70" r={RAIO} fill="none" stroke="var(--muted)" strokeWidth="16" />
          {segmentos.map((s) => (
            <circle
              key={s.chave}
              className="impl-rosca__segmento"
              cx="70"
              cy="70"
              r={RAIO}
              fill="none"
              stroke={s.cor}
              strokeWidth={etapaSelecionada === s.chave ? 20 : 16}
              strokeDasharray={s.tracejado}
              strokeDashoffset={s.deslocamento.toFixed(2)}
              transform="rotate(-90 70 70)"
              role="button"
              tabIndex={0}
              aria-pressed={etapaSelecionada === s.chave}
              aria-label={`Rosca, ${descricao(s.nome, s.q)}`}
              data-ativo={etapaSelecionada === s.chave ? 'true' : 'false'}
              onClick={() => onEscolherEtapa?.(s.chave)}
              onKeyDown={(e) => aoTeclar(e, s.chave)}
            />
          ))}
          <text x="70" y="68" textAnchor="middle" className="impl-rosca__total">
            {total}
          </text>
          <text x="70" y="86" textAnchor="middle" className="impl-rosca__rotulo">
            {pluralizar(total, 'loja', 'lojas')}
          </text>
        </svg>

        <ul className="impl-etapas">
          {pipe.map((x) => {
            const pct = Math.round((x.q / divisor) * 100);
            return (
              <li key={x.chave}>
                <button
                  type="button"
                  className="impl-etapa"
                  aria-pressed={etapaSelecionada === x.chave}
                  aria-label={`${descricao(x.nome, x.q)} (${pct}%)`}
                  onClick={() => onEscolherEtapa?.(x.chave)}
                >
                  <i
                    className="impl-etapa__ponto"
                    style={{ background: x.cor }}
                    aria-hidden="true"
                  />
                  <span className="impl-etapa__nome">{x.nome}</span>
                  <span className="impl-etapa__trilha" aria-hidden="true">
                    <i style={{ width: `${x.q ? Math.max(3, pct) : 0}%`, background: x.cor }} />
                  </span>
                  <b className="impl-etapa__qtd" aria-hidden="true">
                    {x.q} <small>({pct}%)</small>
                  </b>
                  <Icone name="chevron-right" tamanho={16} className="impl-etapa__chevron" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
