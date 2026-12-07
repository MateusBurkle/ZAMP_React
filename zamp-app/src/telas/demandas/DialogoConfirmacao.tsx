/**
 * Diálogo de confirmação das Demandas (arquivar ou excluir quadro, arquivar lista).
 * Segue o padrão de ConfirmarExclusaoLoja (Mapa de lojas): role alertdialog, foco inicial
 * em "Cancelar", Tab preso no diálogo, Esc cancela, portal em document.body e fundo
 * inerte e sem rolagem (useBloqueioDeFundo). Reaproveita as classes .confirmar-exclusao*.
 * O protótipo usava confirm() do navegador (conf2).
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import '../mapa-lojas/confirmar-exclusao-loja.css';

interface DialogoConfirmacaoProps {
  titulo: string;
  children: ReactNode;
  rotuloConfirmar: string;
  icone: NomeIcone;
  /** Executa a ação; deve lançar se falhar (o diálogo continua aberto com o erro). */
  onConfirmar: () => Promise<void>;
  onCancelar: () => void;
}

function DialogoConfirmacao({
  titulo,
  children,
  rotuloConfirmar,
  icone,
  onConfirmar,
  onCancelar,
}: DialogoConfirmacaoProps) {
  const idTitulo = useId();
  const idDescricao = useId();
  const fundo = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const botaoCancelar = useRef<HTMLButtonElement>(null);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState('');

  useBloqueioDeFundo(fundo);

  useEffect(() => {
    botaoCancelar.current?.focus();
  }, []);

  const cancelar = () => {
    if (!processando) onCancelar();
  };

  const confirmar = async () => {
    if (processando) return;
    setErro('');
    setProcessando(true);
    try {
      await onConfirmar();
    } catch (falha) {
      setProcessando(false);
      const detalhe = falha instanceof Error && falha.message ? ` ${falha.message}` : '';
      setErro(`Não foi possível concluir a ação.${detalhe} Tente de novo.`);
    }
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      cancelar();
      return;
    }
    if (ev.key !== 'Tab' || !dialogo.current) return;
    const focaveis = Array.from(dialogo.current.querySelectorAll<HTMLElement>('button'));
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

  return createPortal(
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
            <Icone name={icone} tamanho={20} />
          </span>
          <h2 id={idTitulo} className="confirmar-exclusao__titulo">
            {titulo}
          </h2>
        </div>
        <div id={idDescricao} className="confirmar-exclusao__texto">
          {children}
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
            aria-disabled={processando || undefined}
            onClick={confirmar}
          >
            <Icone name={icone} tamanho={18} />
            {processando ? 'Aguarde…' : rotuloConfirmar}
          </button>
          <button
            ref={botaoCancelar}
            type="button"
            className="btn3 confirmar-exclusao__cancelar"
            aria-disabled={processando || undefined}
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

export default DialogoConfirmacao;
