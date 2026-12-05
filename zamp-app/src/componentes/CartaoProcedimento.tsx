/**
 * Componente: Cartão de procedimento
 * Exibe informações resumidas de um procedimento na lista da Biblioteca.
 * Markup e classes do protótipo (telas_zamp/03-procedimentos/lista.html): .pc2, .pc2-m,
 * .pc2-t, .pc2-sys, .pc2-st, .pc2-n, .pc2-o, .pc2-f, .pc2-go. Estilos vêm de css/style.css.
 */

import { STATUS_TIME } from './status-time.ts';
import { Link } from 'react-router';
import type { Procedimento } from '../tipos/procedimento.ts';
import { estadoValidacao } from '../servicos/procedimentos-servico.ts';
import { obterNomeSistema } from '../servicos/sistemas-servico.ts';

interface CartaoProcedimentoProps {
  procedimento: Procedimento;
  favorito?: boolean;
  aoAlternarFavorito?: (id: string) => void;
}

type Situacao = 'ok' | 'warn' | 'bad';

interface Selo {
  situacao: Situacao;
  texto: string;
  dica: string;
  classes: string;
}

/** Cor do selo do sistema: sempre o mesmo tom (sc0 a sc5) para o mesmo sistema. */
function corSistema(sistema: string): number {
  let h = 0;
  for (const ch of String(sistema)) h = (h * 31 + ch.charCodeAt(0)) % 6;
  return h;
}

function seloDe(p: Procedimento): Selo {
  const estado = estadoValidacao(p);
  if (estado === 'PENDENTE') {
    return {
      situacao: 'bad',
      texto: 'Pendente de validação',
      dica: 'Informação incompleta ou ainda não confirmada.',
      classes: 'bg-danger-subtle text-danger',
    };
  }
  if (estado === 'INFERIDO') {
    return {
      situacao: 'warn',
      texto: 'Inferido',
      dica: 'Deduzido do contexto, mas não demonstrado por inteiro. Confirme antes de seguir.',
      classes: 'bg-warning-subtle text-warning',
    };
  }
  return {
    situacao: 'ok',
    texto: 'Confirmado',
    dica: 'Observado diretamente em evidência visual da reunião.',
    classes: 'bg-success-subtle text-success',
  };
}

/** Chip de status de um procedimento do time (também usado no Detalhe). */
export function ChipStatusTime({ status }: { status?: string }) {
  const s = (status && STATUS_TIME[status]) || { texto: status ?? '', cor: 'mute' as const };
  return <span className={`b3d ${s.cor}`}>{s.texto}</span>;
}

const traco = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function CartaoProcedimento({
  procedimento,
  favorito = false,
  aoAlternarFavorito,
}: CartaoProcedimentoProps) {
  const ehTime = procedimento.time === true;
  const selo = seloDe(procedimento);
  const total = procedimento.steps.length;

  return (
    <li className={`pc2 ${ehTime ? 'time' : selo.situacao}`}>
      <Link to={`/biblioteca/${procedimento.id}`} className="pc2-m">
        <span className="pc2-t">
          <span className={`pc2-sys sc${corSistema(procedimento.system)}`}>
            {obterNomeSistema(procedimento.system)}
          </span>
          <span className="pc2-st">
            {ehTime ? (
              <ChipStatusTime status={procedimento.status} />
            ) : (
              <span
                title={selo.dica}
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${selo.classes}`}
              >
                {selo.texto}
              </span>
            )}
          </span>
        </span>
        <span className="pc2-n">{procedimento.name}</span>
        <span className="pc2-o">{procedimento.objective}</span>
        <span className="pc2-f">
          <span>
            <svg className="i3" viewBox="0 0 24 24" {...traco} aria-hidden="true" focusable="false">
              <path d="M8 6h13M8 12h13M8 18h13" />
              <circle cx="3.5" cy="6" r="1" />
              <circle cx="3.5" cy="12" r="1" />
              <circle cx="3.5" cy="18" r="1" />
            </svg>
            {total} {total === 1 ? 'passo' : 'passos'}
          </span>
          {ehTime && (
            <span>
              <svg
                className="i3"
                viewBox="0 0 24 24"
                {...traco}
                aria-hidden="true"
                focusable="false"
              >
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m10 9 5 3-5 3z" />
              </svg>
              {procedimento.codigo || 'do time'}
            </span>
          )}
          <span className="pc2-go" aria-hidden="true">
            <svg className="i3" viewBox="0 0 24 24" {...traco} aria-hidden="true" focusable="false">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </span>
      </Link>
      {aoAlternarFavorito && (
        <button
          type="button"
          className="star-btn"
          aria-pressed={favorito}
          aria-label={`${favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}: ${procedimento.name}`}
          title={favorito ? 'Remover dos favoritos' : 'Favoritar'}
          onClick={() => aoAlternarFavorito(procedimento.id)}
        >
          <span aria-hidden="true">{favorito ? '★' : '☆'}</span>
        </button>
      )}
    </li>
  );
}
