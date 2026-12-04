/**
 * Passeio rápido (tutorial). Referência: tutRender/tutIr em telas_zamp/00-compartilhado e
 * telas_zamp/00-compartilhado/tutorial.html.
 *
 * Cartão com "Passo N de 8", título, textos, indicador de progresso e botões
 * Voltar / Próximo / Pular tutorial; no último passo, "Abrir o guia completo" e "Concluir".
 * Cada passo leva à rota da área apresentada e pede ao layout para destacar o item do menu.
 *
 * Acessibilidade: role="dialog" com nome (título do passo), foco no botão principal a cada
 * passo, Tab preso no cartão, Esc fecha. Renderizado em document.body (portal); enquanto
 * aberto, o resto da página fica inerte e sem rolagem (useBloqueioDeFundo). Ao fechar, o
 * passeio é marcado como visto. O destino do foco ao fechar é decidido por quem abriu.
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router';
import { marcarPasseioVisto } from '../servicos/passeio-servico.ts';
import type { PassoPasseio } from '../tipos/passeio.ts';
import { useBloqueioDeFundo } from '../utilitarios/usar-bloqueio-de-fundo.ts';
import Icone from './Icone.tsx';
import TextoComNegrito from './TextoComNegrito.tsx';
import './PasseioRapido.css';

interface PasseioRapidoProps {
  passos: PassoPasseio[];
  /** Rota do item de menu a destacar no passo atual (null ao fechar). */
  onDestaque: (rota: string | null) => void;
  /** Chamado ao fechar por qualquer caminho. */
  onFechar: () => void;
}

function PasseioRapido({ passos, onDestaque, onFechar }: PasseioRapidoProps) {
  const idTitulo = useId();
  const fundo = useRef<HTMLDivElement>(null);
  const cartao = useRef<HTMLElement>(null);
  const botaoPrincipal = useRef<HTMLButtonElement>(null);
  const [indice, setIndice] = useState(0);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;

  useBloqueioDeFundo(fundo);

  // A cada passo: vai para a área, destaca o item do menu e leva o foco ao botão principal.
  useEffect(() => {
    if (!passo) return;
    if (pathname !== passo.rota) navigate(passo.rota);
    onDestaque(passo.rota);
    botaoPrincipal.current?.focus();
    // pathname fica de fora de propósito: só reage à troca de passo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice]);

  useEffect(() => () => onDestaque(null), [onDestaque]);

  if (!passo) return null;

  const fechar = (depois?: () => void) => {
    marcarPasseioVisto();
    depois?.();
    onFechar();
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLElement>) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      fechar();
      return;
    }
    if (ev.key !== 'Tab' || !cartao.current) return;
    const focaveis = Array.from(
      cartao.current.querySelectorAll<HTMLElement>('button:not([disabled])'),
    );
    const primeiro = focaveis[0];
    const final = focaveis[focaveis.length - 1];
    if (!primeiro || !final) {
      ev.preventDefault();
      return;
    }
    const atual = document.activeElement;
    if (ev.shiftKey && (atual === primeiro || atual === cartao.current)) {
      ev.preventDefault();
      final.focus();
    } else if (!ev.shiftKey && (atual === final || !cartao.current.contains(atual))) {
      ev.preventDefault();
      primeiro.focus();
    }
  };

  return createPortal(
    <div ref={fundo}>
      <section
        ref={cartao}
        className="tut-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        onKeyDown={aoTeclar}
      >
        <div className="tut-top">
          <span className="cap3">
            Passo {indice + 1} de {passos.length}
          </span>
          <button
            type="button"
            className="fx-tool"
            aria-label="Fechar o tutorial"
            onClick={() => fechar()}
          >
            <Icone name="x" className="i3" />
          </button>
        </div>

        <div aria-live="polite">
          <h2 id={idTitulo}>{passo.titulo}</h2>
          {passo.paragrafos.map((p, i) => (
            <p key={i}>
              <TextoComNegrito trechos={p} />
            </p>
          ))}
        </div>

        <div className="tut-dots" aria-hidden="true">
          {passos.map((_, k) => (
            <i key={k} className={k === indice ? 'on' : k < indice ? 'ok' : ''} />
          ))}
        </div>

        <div className="fx-acts">
          <button
            type="button"
            className="btn3 sm"
            disabled={indice === 0}
            onClick={() => setIndice(indice - 1)}
          >
            Voltar
          </button>
          {ultimo ? (
            <>
              <button
                ref={botaoPrincipal}
                type="button"
                className="btn3 pri sm"
                onClick={() => fechar(() => navigate('/ajuda'))}
              >
                Abrir o guia completo
              </button>
              <button type="button" className="btn3 sm" onClick={() => fechar()}>
                Concluir
              </button>
            </>
          ) : (
            <>
              <button
                ref={botaoPrincipal}
                type="button"
                className="btn3 pri sm"
                onClick={() => setIndice(indice + 1)}
              >
                Próximo
              </button>
              <button type="button" className="btn3 sm" onClick={() => fechar()}>
                Pular tutorial
              </button>
            </>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}

export default PasseioRapido;
