/**
 * Resultado do filtro de situação dos KPIs: anúncio para leitores de tela (região aria-live, "N cartões")
 * e, quando nenhum cartão sobra na visão, a mensagem vazia com a ação "Remover situação".
 */

import Icone from '../../componentes/Icone.tsx';
import type { Demanda, FiltroDemandas } from '../../tipos/demanda.ts';
import { SITUACOES, contarVisiveis } from './demandas-utilitarios.ts';
import type { Vista } from './vistas.ts';

interface ResultadoSituacaoProps {
  vista: Vista;
  /** Cartões do quadro escolhido e de todos os quadros. */
  cartoes: readonly Demanda[];
  todosCartoes: readonly Demanda[];
  filtro: FiltroDemandas;
  hoje: string;
  /** Já houve clique em um KPI: anuncia também a remoção do filtro. */
  anunciar: boolean;
  onLimpar: () => void;
}

function ResultadoSituacao({
  vista,
  cartoes,
  todosCartoes,
  filtro,
  hoje,
  anunciar,
  onLimpar,
}: ResultadoSituacaoProps) {
  const { situacao } = filtro;
  const total = contarVisiveis(vista, cartoes, todosCartoes, filtro, hoje);
  const contagem = `${total} ${total === 1 ? 'cartão' : 'cartões'}.`;
  const anuncio = situacao
    ? `Situação: ${SITUACOES[situacao].rotulo}. ${contagem}`
    : anunciar
      ? `Filtro de situação removido. ${contagem}`
      : '';
  const combinado = !!(filtro.texto?.trim() || filtro.etiqueta || filtro.membro);
  const onde = combinado
    ? 'neste filtro'
    : vista === 'quadro'
      ? 'neste quadro'
      : vista === 'minhas'
        ? 'nas suas tarefas'
        : 'no calendário';

  return (
    <>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {anuncio}
      </p>
      {situacao && total === 0 && (
        <p className="empty4 dm-vazio dm-vazio--situacao">
          <span className="dm-icone-caixa dm-tom--neutro" aria-hidden="true">
            <Icone name="filter" tamanho={20} />
          </span>
          <span>
            {SITUACOES[situacao].vazio} {onde}.
          </span>
          <button type="button" className="btn3 sm" onClick={onLimpar}>
            Remover situação
          </button>
        </p>
      )}
    </>
  );
}

export default ResultadoSituacao;
