/**
 * Régua de capítulos da gravação (chapterRuler do protótipo), versão não clicável da lista.
 * Cada faixa ocupa espaço proporcional à duração do capítulo; capítulos com procedimento
 * ganham a classe `.has`. Na lista é decorativa (a contagem de capítulos fica no cartão),
 * por isso fica oculta dos leitores de tela. Estilos .ru4 em css/style.css.
 * Sem capítulos (gravação pendente, como a F-09) a régua fica vazia, sem faixas, mas mantém
 * o espaço que ocupa no protótipo.
 */

import type { Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo } from '../../servicos/gravacoes-servico.ts';

interface ReguaCapitulosProps {
  gravacao: Pick<Gravacao, 'durationSeconds' | 'chapters'>;
}

function ReguaCapitulos({ gravacao }: ReguaCapitulosProps) {
  const capitulos = gravacao.chapters;

  return (
    <span className="ru4" aria-hidden="true">
      {capitulos.map((c, i) => {
        const fim = capitulos[i + 1]?.startSeconds ?? gravacao.durationSeconds;
        return (
          <span
            key={c.id}
            className={c.procedureId ? 'has' : undefined}
            style={{ flex: Math.max(1, fim - c.startSeconds) }}
            title={`${formatarTempo(c.startSeconds)} · ${c.title}`}
          />
        );
      })}
    </span>
  );
}

export default ReguaCapitulos;
