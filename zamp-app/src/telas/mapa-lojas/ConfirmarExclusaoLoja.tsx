/**
 * Diálogo de confirmação para excluir uma loja (tela Mapa de lojas).
 * Referência: data-lj="excluir" e excluirLoja em backup/prototipo_v1_funcionando.html.
 * O protótipo pedia um segundo toque ("Excluir esta loja? Esta ação não pode ser desfeita.");
 * aqui a confirmação é um diálogo modal acessível.
 *
 * - Mostra o nome da loja e, se houver, quantas pendências também serão apagadas.
 * - Foco inicial em "Cancelar"; Tab fica preso no diálogo; Esc cancela.
 * - Renderizado em document.body (portal); enquanto aberto, o resto da página fica inerte
 *   e sem rolagem (useBloqueioDeFundo).
 * - Exclui com excluirLoja (que apaga também as pendências da loja). Erro do serviço
 *   aparece como alerta e o diálogo continua aberto.
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { excluirLoja } from '../../servicos/lojas-servico.ts';
import type { Loja } from '../../tipos/loja.ts';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import { IconeLixeira } from './IconesLoja.tsx';
import './confirmar-exclusao-loja.css';

interface ConfirmarExclusaoLojaProps {
  loja: Loja;
  /** Quantidade de pendências da loja; null quando não foi possível contar. */
  pendencias: number | null;
  onExcluida: (loja: Loja) => void;
  onCancelar: () => void;
}

function textoPendencias(quantidade: number | null): string {
  if (quantidade === null) return 'As pendências desta loja, se houver, também serão excluídas.';
  if (quantidade === 0) return '';
  if (quantidade === 1) return 'A pendência desta loja também será excluída.';
  return `As ${quantidade} pendências desta loja também serão excluídas.`;
}

export function ConfirmarExclusaoLoja({
  loja,
  pendencias,
  onExcluida,
  onCancelar,
}: ConfirmarExclusaoLojaProps) {
  const idTitulo = useId();
  const idDescricao = useId();
  const fundo = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const botaoCancelar = useRef<HTMLButtonElement>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');

  useBloqueioDeFundo(fundo);

  useEffect(() => {
    botaoCancelar.current?.focus();
  }, []);

  const cancelar = () => {
    if (!excluindo) onCancelar();
  };

  const confirmar = async () => {
    if (excluindo) return;
    setErro('');
    setExcluindo(true);
    try {
      await excluirLoja(loja.id);
      onExcluida(loja);
    } catch (falha) {
      setExcluindo(false);
      const detalhe = falha instanceof Error && falha.message ? ` ${falha.message}` : '';
      setErro(`Não foi possível excluir a loja.${detalhe} Tente de novo.`);
    }
  };

  // Esc cancela; Tab e Shift+Tab circulam só entre os botões do diálogo.
  const aoTeclar = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      cancelar();
      return;
    }
    if (ev.key !== 'Tab' || !dialogo.current) return;
    const focaveis = Array.from(
      dialogo.current.querySelectorAll<HTMLElement>('button:not([disabled])'),
    );
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) {
      ev.preventDefault();
      return;
    }
    const atual = document.activeElement;
    if (ev.shiftKey && (atual === primeiro || !dialogo.current.contains(atual))) {
      ev.preventDefault();
      ultimo.focus();
    } else if (!ev.shiftKey && (atual === ultimo || !dialogo.current.contains(atual))) {
      ev.preventDefault();
      primeiro.focus();
    }
  };

  const local = [loja.cidade, loja.uf].filter(Boolean).join(' · ');
  const avisoPendencias = textoPendencias(pendencias);

  return createPortal(
    // Clique no fundo não fecha nem tira o foco do diálogo.
    <div ref={fundo} className="confirmar-exclusao" onMouseDown={(ev) => ev.preventDefault()}>
      <div
        ref={dialogo}
        className="confirmar-exclusao__caixa"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idDescricao}
        onKeyDown={aoTeclar}
        onMouseDown={(ev) => ev.stopPropagation()}
      >
        <div className="confirmar-exclusao__topo">
          <span className="confirmar-exclusao__selo" aria-hidden="true">
            <IconeLixeira />
          </span>
          <h2 id={idTitulo} className="confirmar-exclusao__titulo">
            Excluir loja?
          </h2>
        </div>
        <div id={idDescricao} className="confirmar-exclusao__texto">
          <p>
            A loja <b>{loja.nome}</b>
            {local ? ` (${local})` : ''} será excluída.
          </p>
          {avisoPendencias && <p>{avisoPendencias}</p>}
          <p className="confirmar-exclusao__irreversivel">Esta ação não pode ser desfeita.</p>
        </div>

        {erro && (
          <p className="confirmar-exclusao__alerta" role="alert">
            {erro}
          </p>
        )}

        <div className="confirmar-exclusao__acoes">
          <button
            type="button"
            className="confirmar-exclusao__excluir"
            // aria-disabled em vez de disabled: o foco não se perde durante a exclusão.
            aria-disabled={excluindo || undefined}
            onClick={confirmar}
          >
            <IconeLixeira />
            {excluindo ? 'Excluindo…' : 'Excluir loja'}
          </button>
          <button
            ref={botaoCancelar}
            type="button"
            className="mapa-lojas__botao confirmar-exclusao__cancelar"
            aria-disabled={excluindo || undefined}
            onClick={cancelar}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
