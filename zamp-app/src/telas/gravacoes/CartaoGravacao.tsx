/**
 * Cartão de uma gravação na lista (item de .gv4 em tabGravacoes4 do protótipo).
 * O cartão inteiro é um link para /gravacoes/:id. O botão "Assistir" (gvAssistir)
 * só aparece quando a gravação tem `url`, fora do link para não aninhar links.
 */

import { useId } from 'react';
import { Link } from 'react-router';
import type { Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo } from '../../servicos/gravacoes-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import ReguaCapitulos from './ReguaCapitulos.tsx';
import { formatarDataGravacao } from './gravacoes-utilitarios.ts';

interface CartaoGravacaoProps {
  gravacao: Gravacao;
  /** Procedimentos ligados à gravação (contarProcedimentosDaGravacao). */
  procedimentos: number;
}

function CartaoGravacao({ gravacao, procedimentos }: CartaoGravacaoProps) {
  const id = useId();
  const idTitulo = `${id}-titulo`;
  const idInfo = `${id}-info`;
  const legenda = gravacao.hasTranscript ? 'com legenda' : 'sem legenda';

  return (
    <li>
      <Link
        to={`/gravacoes/${encodeURIComponent(gravacao.id)}`}
        aria-labelledby={idTitulo}
        aria-describedby={idInfo}
      >
        <span className="gv-th">
          <Icone name="video" className="i3" />
          <i>{formatarTempo(gravacao.durationSeconds)}</i>
          <b>{gravacao.source}</b>
        </span>
        <span className="gv-b">
          <span className="lbl3">
            {formatarDataGravacao(gravacao.date)} · {legenda}
          </span>
          <b className="gv-t" id={idTitulo}>
            {gravacao.title}
          </b>
          <span className="gv-d">{gravacao.description}</span>
          <ReguaCapitulos gravacao={gravacao} />
          <span className="gv-s">
            <span>{gravacao.chapters.length} capítulos</span>
            <span>{procedimentos} procedimentos</span>
            <span>{gravacao.systems.length} sistemas</span>
          </span>
          <span className="sr3" id={idInfo}>
            {`Fonte ${gravacao.source}, ${formatarDataGravacao(gravacao.date)}, ${legenda}, duração ${formatarTempo(gravacao.durationSeconds)}. ${gravacao.chapters.length} capítulos, ${procedimentos} procedimentos, ${gravacao.systems.length} sistemas.`}
          </span>
        </span>
      </Link>
      {gravacao.url && (
        <a
          className="gv-ass"
          href={gravacao.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Assistir no SharePoint: ${gravacao.title}`}
        >
          <Icone name="video" className="i3" />
          <span>Assistir</span>
        </a>
      )}
    </li>
  );
}

export default CartaoGravacao;
