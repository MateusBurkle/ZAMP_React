/**
 * Régua de capítulos clicável do detalhe da gravação (chapterRuler com link, em tabGravacoes4).
 * Componente separado da ReguaCapitulos da lista para não mudar o HTML do cartão.
 * Cada faixa é um link para ?t=<início do capítulo>; o capítulo atual ganha `.on` e
 * `aria-current`, os ligados a procedimento ganham `.has`. Estilos .ru4 em css/style.css.
 * Sem capítulos (F-09) a régua fica vazia, sem quebrar.
 */

import { Link } from 'react-router';
import type { Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo } from '../../servicos/gravacoes-servico.ts';

interface ReguaCapitulosClicavelProps {
  gravacao: Pick<Gravacao, 'durationSeconds' | 'chapters'>;
  /** Id do capítulo atual (o último com início <= posição). */
  idAtual?: string;
}

function ReguaCapitulosClicavel({ gravacao, idAtual }: ReguaCapitulosClicavelProps) {
  const capitulos = gravacao.chapters;

  return (
    <div className="ru4" role="group" aria-label="Capítulos ao longo da gravação">
      {capitulos.map((c, i) => {
        const fim = capitulos[i + 1]?.startSeconds ?? gravacao.durationSeconds;
        const atual = c.id === idAtual;
        const classes = [atual ? 'on' : '', c.procedureId ? 'has' : ''].filter(Boolean).join(' ');
        const rotulo = `${formatarTempo(c.startSeconds)} · ${c.title}`;
        return (
          <Link
            key={c.id}
            to={{ search: `?t=${c.startSeconds}` }}
            className={classes || undefined}
            style={{ flex: Math.max(1, fim - c.startSeconds) }}
            title={rotulo}
            aria-current={atual ? 'true' : undefined}
          >
            <span className="sr3">{`${formatarTempo(c.startSeconds)} ${c.title}`}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default ReguaCapitulosClicavel;
