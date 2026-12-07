/**
 * Componente: Cartão de procedimento
 * Exibe informações resumidas de um procedimento na lista da Biblioteca.
 * Markup e classes do protótipo (telas_zamp/03-procedimentos/lista.html): .pc2, .pc2-m,
 * .pc2-t, .pc2-sys, .pc2-st, .pc2-n, .pc2-o, .pc2-f, .pc2-go. Estilos vêm de css/style.css.
 */

import Icone from './Icone.tsx';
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
            <Icone name="align-left" tamanho={16} />
            {total} {total === 1 ? 'passo' : 'passos'}
          </span>
          {ehTime && (
            <span>
              <Icone name="video" tamanho={16} />
              {procedimento.codigo || 'do time'}
            </span>
          )}
          <span className="pc2-go" aria-hidden="true">
            <Icone name="arrow" tamanho={16} />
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
          <Icone name="estrela" tamanho={20} className={favorito ? 'star-on' : undefined} />
        </button>
      )}
    </li>
  );
}
