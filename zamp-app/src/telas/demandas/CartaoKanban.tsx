/**
 * Cartão do Quadro (cartaoHtml do protótipo): etiquetas, botão de concluir, título,
 * selo de prazo, contadores (checklist, comentários, descrição, procedimento), membros e
 * a barra de movimento (setas, lista de destino, arquivar e excluir).
 *
 * `onAbrir` é chamado ao clicar no título (a tela abre o modal do cartão). O botão do título
 * leva `data-cartao-id` para o modal devolver o foco a ele ao fechar.
 *
 * Arrastar e soltar (HTML5 nativo): o cartão inteiro é arrastável, menos quando o toque
 * começa na barra de movimento ou em campos (select, input), para não atrapalhar os controles.
 * O estado do arrasto e o indicador de destino são geridos por QuadroKanban.
 */

import { useRef, useState, type DragEvent, type PointerEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { obterProcedimentoPorId } from '../../servicos/procedimentos-servico.ts';
import { estaAtrasado } from '../../servicos/demandas-servico.ts';
import type { Demanda, Lista, Quadro } from '../../tipos/demanda.ts';
import { classePrazo, estiloEtiqueta, formatarData, iniciais } from './demandas-utilitarios.ts';

interface CartaoKanbanProps {
  cartao: Demanda;
  quadro: Quadro;
  listas: readonly Lista[];
  /** Posição do cartão entre todos os cartões da lista (sem filtro) e o total. */
  indiceNaLista: number;
  totalNaLista: number;
  onAbrir?: (id: string) => void;
  onAlternar: (cartao: Demanda) => void;
  onMoverParaLista: (cartao: Demanda, listaId: string) => void;
  onMoverNaLista: (cartao: Demanda, passo: -1 | 1) => void;
  onArquivar: (cartao: Demanda) => void;
  onExcluir: (cartao: Demanda) => void;
  /** Arrastar e soltar: false quando há modal ou diálogo aberto. */
  arrastavel?: boolean;
  arrastando?: boolean;
  onArrastarInicio?: (ev: DragEvent<HTMLElement>, cartao: Demanda) => void;
  onArrastarFim?: () => void;
}

function CartaoKanban({
  cartao,
  quadro,
  listas,
  indiceNaLista,
  totalNaLista,
  onAbrir,
  onAlternar,
  onMoverParaLista,
  onMoverNaLista,
  onArquivar,
  onExcluir,
  arrastavel = false,
  arrastando = false,
  onArrastarInicio,
  onArrastarFim,
}: CartaoKanbanProps) {
  // O arrasto não pode nascer nos controles da barra de movimento nem em campos.
  const origemBloqueada = useRef(false);
  // Exclusão em dois toques: o primeiro arma, o segundo confirma; sair do botão desarma.
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  const indiceLista = listas.findIndex((l) => l.id === cartao.lista_id);
  const feitos = cartao.checklist.filter((i) => i.feito).length;
  const etiquetas = cartao.etiquetas
    .map((id) => quadro.etiquetas.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => e !== undefined);
  const procedimento = cartao.procedimento_ref
    ? obterProcedimentoPorId(cartao.procedimento_ref)
    : undefined;
  const classe = classePrazo(cartao);
  const anterior = listas[indiceLista - 1];
  const proxima = listas[indiceLista + 1];

  const aoExcluir = () => {
    if (!confirmandoExclusao) {
      setConfirmandoExclusao(true);
      return;
    }
    setConfirmandoExclusao(false);
    onExcluir(cartao);
  };

  return (
    <article
      className={`dm-card ${cartao.concluida ? 'feito' : ''} ${arrastando ? 'arrastando' : ''}`}
      data-dm-card={cartao.id}
      draggable={arrastavel}
      onPointerDown={(ev: PointerEvent<HTMLElement>) => {
        origemBloqueada.current =
          ev.target instanceof Element && !!ev.target.closest('.dm-mv, input, textarea, select');
      }}
      onDragStart={(ev) => {
        if (origemBloqueada.current || !arrastavel) {
          ev.preventDefault();
          return;
        }
        onArrastarInicio?.(ev, cartao);
      }}
      onDragEnd={() => onArrastarFim?.()}
    >
      {etiquetas.length > 0 && (
        <div className="dm-etqs">
          {etiquetas.map((e) => (
            <span key={e.id} className="dm-etq" style={estiloEtiqueta(e)}>
              {e.nome}
            </span>
          ))}
        </div>
      )}
      <div className="dm-tr">
        <button
          type="button"
          className={`dm-ck ${cartao.concluida ? 'on' : ''}`}
          aria-pressed={cartao.concluida}
          aria-label={`${cartao.concluida ? 'Reabrir' : 'Concluir'}: ${cartao.titulo}`}
          onClick={() => onAlternar(cartao)}
        >
          {cartao.concluida && <Icone name="check" tamanho={16} />}
        </button>
        <button
          type="button"
          className="dm-t"
          data-cartao-id={cartao.id}
          onClick={() => onAbrir?.(cartao.id)}
        >
          {cartao.titulo}
        </button>
      </div>
      <div className="dm-bd">
        {cartao.prazo && (
          <span className={`dm-prazo ${classe}`}>
            <Icone name="calendar" tamanho={16} />
            {estaAtrasado(cartao) ? 'Atrasado · ' : ''}
            {formatarData(cartao.prazo)}
          </span>
        )}
        {cartao.checklist.length > 0 && (
          <span
            className={`dm-b ${feitos === cartao.checklist.length ? 'ok' : ''}`}
            title="Itens da checklist concluídos"
            role="img"
            aria-label={`Checklist: ${feitos} de ${cartao.checklist.length} itens concluídos`}
          >
            <Icone name="task" tamanho={16} />
            {feitos}/{cartao.checklist.length}
          </span>
        )}
        {cartao.comentarios.length > 0 && (
          <span
            className="dm-b"
            title="Comentários"
            role="img"
            aria-label={`Comentários: ${cartao.comentarios.length}`}
          >
            <Icone name="message" tamanho={16} />
            {cartao.comentarios.length}
          </span>
        )}
        {cartao.descricao && (
          <span className="dm-b" title="Tem descrição" role="img" aria-label="Tem descrição">
            <Icone name="align-left" tamanho={16} />
          </span>
        )}
        {procedimento && (
          <span
            className="dm-b"
            title={procedimento.name}
            role="img"
            aria-label={`Procedimento: ${procedimento.name}`}
          >
            <Icone name="book" tamanho={16} />
          </span>
        )}
        <span className="grow" />
        {cartao.responsaveis.slice(0, 3).map((r) => (
          <span key={r} className="dm-av" title={r} role="img" aria-label={r}>
            {iniciais(r)}
          </span>
        ))}
        {cartao.responsaveis.length > 3 && (
          <span className="dm-av">+{cartao.responsaveis.length - 3}</span>
        )}
      </div>
      <div className="dm-mv">
        <button
          type="button"
          className="fx-tool"
          disabled={!anterior}
          title="Mover para a lista anterior"
          aria-label="Mover para a lista anterior"
          onClick={() => anterior && onMoverParaLista(cartao, anterior.id)}
        >
          <Icone name="back" tamanho={18} />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={!proxima}
          title="Mover para a próxima lista"
          aria-label="Mover para a próxima lista"
          onClick={() => proxima && onMoverParaLista(cartao, proxima.id)}
        >
          <Icone name="arrow" tamanho={18} />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={indiceNaLista <= 0}
          title="Mover para cima"
          aria-label="Mover para cima"
          onClick={() => onMoverNaLista(cartao, -1)}
        >
          <Icone name="arrow-up" tamanho={18} />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={indiceNaLista >= totalNaLista - 1}
          title="Mover para baixo"
          aria-label="Mover para baixo"
          onClick={() => onMoverNaLista(cartao, 1)}
        >
          <Icone name="arrow-down" tamanho={18} />
        </button>
        <select
          className="sel4 sm dm-mvsel"
          aria-label={`Mover para a lista: ${cartao.titulo}`}
          value={cartao.lista_id}
          onChange={(e) => onMoverParaLista(cartao, e.target.value)}
        >
          {listas.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nome}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="fx-tool"
          title="Arquivar cartão"
          aria-label={`Arquivar cartão: ${cartao.titulo}`}
          onClick={() => onArquivar(cartao)}
        >
          <Icone name="arch" tamanho={18} />
        </button>
        <button
          type="button"
          className={`fx-tool dm-exc ${confirmandoExclusao ? 'conf' : ''}`}
          title={confirmandoExclusao ? 'Toque de novo para excluir' : 'Excluir cartão'}
          aria-label={
            confirmandoExclusao
              ? `Confirmar exclusão do cartão: ${cartao.titulo}`
              : `Excluir cartão: ${cartao.titulo}`
          }
          onClick={aoExcluir}
          onBlur={() => setConfirmandoExclusao(false)}
        >
          <Icone name="trash" tamanho={18} />
          {confirmandoExclusao && <span>Confirmar</span>}
        </button>
      </div>
    </article>
  );
}

export default CartaoKanban;
