/**
 * PipelineImplantacao: pipeline de implantação do protótipo (versão antiga).
 *
 * Origem: telas_zamp/10-implantacoes/com-exemplos.html e
 * implantacoes.referencia.js (impView: `pipe`, `pip`, `impDonut`).
 * Estilos: classes do protótipo já importadas por src/estilos/global.css
 * (.rd-box, .rd-bars, .rd-bn, .rd-bt, .imp-pipe, .imp-don, .imp-dn, .imp-dl).
 *
 * Conta as lojas em aberto (com etapa e situação diferente de "concluída")
 * por etapa e exibe barras horizontais mais a rosca com o total.
 */

import { useMemo } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { ETAPAS_IMPLANTACAO } from '../../tipos/loja.ts';
import { IMP_COR } from './implantacoes-utilitarios.ts';

interface PipelineImplantacaoProps {
  lojas: Loja[];
}

const RAIO = 52;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

export function PipelineImplantacao({ lojas }: PipelineImplantacaoProps) {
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
      // soma das etapas anteriores = ponto onde o segmento começa
      inicio: pipe.slice(0, i).reduce((soma, y) => soma + y.q, 0),
    }))
    .filter((x) => x.q > 0)
    .map((x) => {
      const comprimento = (x.q / divisor) * CIRCUNFERENCIA;
      const visivel = Math.max(0, comprimento - 2);
      return {
        chave: x.chave,
        cor: x.cor,
        tracejado: `${visivel.toFixed(2)} ${(CIRCUNFERENCIA - visivel).toFixed(2)}`,
        deslocamento: -(x.inicio / divisor) * CIRCUNFERENCIA,
      };
    });

  return (
    <section className="rd-box imp-pipeline" aria-label="Pipeline de implantação">
      <h2>
        <Icone name="sys" /> Pipeline de implantação
      </h2>
      <div className="imp-pipe">
        <ul className="rd-bars">
          {pipe.map((x) => {
            const pct = Math.round((x.q / divisor) * 100);
            return (
              <li key={x.chave}>
                <span className="rd-bn">{x.nome}</span>
                <span className="rd-bt">
                  <i style={{ width: `${x.q ? Math.max(3, pct) : 0}%`, background: x.cor }} />
                </span>
                <b>
                  {x.q} <small>({pct}%)</small>
                </b>
              </li>
            );
          })}
        </ul>
        <svg
          className="imp-don"
          viewBox="0 0 140 140"
          role="img"
          aria-label={`${total} lojas no total`}
        >
          <circle cx="70" cy="70" r={RAIO} fill="none" stroke="var(--muted)" strokeWidth="16" />
          {segmentos.map((s) => (
            <circle
              key={s.chave}
              cx="70"
              cy="70"
              r={RAIO}
              fill="none"
              stroke={s.cor}
              strokeWidth="16"
              strokeDasharray={s.tracejado}
              strokeDashoffset={s.deslocamento.toFixed(2)}
              transform="rotate(-90 70 70)"
            />
          ))}
          <text x="70" y="68" textAnchor="middle" className="imp-dn">
            {total}
          </text>
          <text x="70" y="86" textAnchor="middle" className="imp-dl">
            lojas
          </text>
        </svg>
      </div>
    </section>
  );
}
