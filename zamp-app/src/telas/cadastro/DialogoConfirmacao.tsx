/**
 * Diálogo de confirmação reaproveitável do cadastro (D7), substituto do conf2() do protótipo.
 * Usado para remover passo e para descartar rascunho. Padrão de ConfirmarExclusaoLoja:
 * portal em body, fundo inerte (useBloqueioDeFundo), foco inicial em "Cancelar", Tab preso,
 * Esc cancela. Devolver o foco ao botão de origem é papel de quem abre (o editor), porque o
 * fundo só volta a aceitar foco depois que este diálogo é desmontado.
 */

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import { Tracos } from './Tracos.tsx';
import './confirmar-exclusao-passo.css';

interface Props {
  titulo: string;
  rotuloConfirmar: string;
  children: ReactNode;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

export function DialogoConfirmacao({
  titulo,
  rotuloConfirmar,
  children,
  aoConfirmar,
  aoCancelar,
}: Props) {
  const idTitulo = useId();
  const idDescricao = useId();
  const fundo = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const botaoCancelar = useRef<HTMLButtonElement>(null);

  useBloqueioDeFundo(fundo);

  useEffect(() => {
    botaoCancelar.current?.focus();
  }, []);

  const aoTeclar = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      aoCancelar();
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

  return createPortal(
    <div ref={fundo} className="cr-confirma" onMouseDown={(ev) => ev.preventDefault()}>
      <div
        ref={dialogo}
        className="cr-confirma__caixa"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idDescricao}
        onKeyDown={aoTeclar}
        onMouseDown={(ev) => ev.stopPropagation()}
      >
        <h2 id={idTitulo} className="cr-confirma__titulo">
          {titulo}
        </h2>
        <div id={idDescricao} className="cr-confirma__texto">
          {children}
        </div>
        <div className="cr-confirma__acoes">
          <button type="button" className="btn3 cr-confirma__remover" onClick={aoConfirmar}>
            <Tracos>
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
            </Tracos>
            {rotuloConfirmar}
          </button>
          <button ref={botaoCancelar} type="button" className="btn3" onClick={aoCancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
