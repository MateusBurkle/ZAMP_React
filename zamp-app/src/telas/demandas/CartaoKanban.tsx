/**
 * Cartão do Quadro (cartaoHtml do protótipo): etiquetas, botão de concluir, título,
 * selo de prazo, contadores (checklist, comentários, descrição, procedimento), membros e
 * a barra de movimento (setas, lista de destino, arquivar e excluir).
 *
 * Ponto de extensão (etapa 2): `onAbrir` é chamado ao clicar no título. Quando o modal do
 * cartão existir, a tela só precisa passar essa função.
 * Arrastar e soltar entra na etapa 3.
 */

import { useState } from 'react';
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
}: CartaoKanbanProps) {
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
    <article className={`dm-card ${cartao.concluida ? 'feito' : ''}`}>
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
          {cartao.concluida && <Icone name="check" className="i3" />}
        </button>
        <button type="button" className="dm-t" onClick={() => onAbrir?.(cartao.id)}>
          {cartao.titulo}
        </button>
      </div>
      <div className="dm-bd">
        {cartao.prazo && (
          <span className={`dm-prazo ${classe}`}>
            <Icone name="clock" className="i3" />
            {estaAtrasado(cartao) ? 'Atrasado · ' : ''}
            {formatarData(cartao.prazo)}
          </span>
        )}
        {cartao.checklist.length > 0 && (
          <span
            className={`dm-b ${feitos === cartao.checklist.length ? 'ok' : ''}`}
            title="Itens da checklist concluídos"
          >
            <Icone name="check" className="i3" />
            {feitos}/{cartao.checklist.length}
          </span>
        )}
        {cartao.comentarios.length > 0 && (
          <span className="dm-b" title="Comentários">
            <Icone name="chat" className="i3" />
            {cartao.comentarios.length}
          </span>
        )}
        {cartao.descricao && (
          <span className="dm-b" title="Tem descrição">
            <Icone name="edit" className="i3" />
          </span>
        )}
        {procedimento && (
          <span className="dm-b" title={procedimento.name}>
            <Icone name="list" className="i3" />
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
          aria-label="Mover para a lista anterior"
          onClick={() => anterior && onMoverParaLista(cartao, anterior.id)}
        >
          <Icone name="left" className="i3" />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={!proxima}
          aria-label="Mover para a próxima lista"
          onClick={() => proxima && onMoverParaLista(cartao, proxima.id)}
        >
          <Icone name="right" className="i3" />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={indiceNaLista <= 0}
          aria-label="Mover para cima"
          onClick={() => onMoverNaLista(cartao, -1)}
        >
          <Icone name="up" className="i3" />
        </button>
        <button
          type="button"
          className="fx-tool"
          disabled={indiceNaLista >= totalNaLista - 1}
          aria-label="Mover para baixo"
          onClick={() => onMoverNaLista(cartao, 1)}
        >
          <Icone name="down" className="i3" />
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
          <Icone name="arch" className="i3" />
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
          <Icone name="trash" className="i3" />
          {confirmandoExclusao && <span>Confirmar</span>}
        </button>
      </div>
    </article>
  );
}

export default CartaoKanban;
