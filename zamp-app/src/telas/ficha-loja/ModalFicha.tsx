/**
 * Casca dos diálogos da ficha da loja (padrão de FormularioPendencia e ConfirmarExclusaoPendencia).
 *
 * - Portal em document.body, role dialog ou alertdialog, aria-modal e aria-labelledby.
 * - useBloqueioDeFundo: fundo inerte e sem rolagem.
 * - Foco inicial no elemento indicado (seletor); ao fechar, volta ao elemento que abriu o
 *   diálogo, ou ao `focoAlternativo` se aquele deixou de existir (ex.: linha excluída).
 * - Escape e clique no fundo fecham, exceto enquanto `ocupado` (gravando).
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Icone from '../../componentes/Icone.tsx';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';

interface ModalFichaProps {
  idTitulo: string;
  titulo: ReactNode;
  subtitulo?: string;
  alerta?: boolean;
  /** Classe extra no diálogo (escopo de estilos de uma tela; o portal fica fora dela) */
  classe?: string;
  /** Seletor do elemento que recebe o foco ao abrir */
  focoInicial: string;
  /** Elemento que recebe o foco se o que abriu o diálogo deixou de existir */
  focoAlternativo?: () => HTMLElement | null;
  ocupado?: boolean;
  onFechar: () => void;
  children: ReactNode;
}

export function ModalFicha({
  idTitulo,
  titulo,
  subtitulo,
  alerta = false,
  classe,
  focoInicial,
  focoAlternativo,
  ocupado = false,
  onFechar,
  children,
}: ModalFichaProps) {
  const dialogoRef = useRef<HTMLDivElement>(null);
  const origemRef = useRef<Element | null>(document.activeElement);
  const alternativoRef = useRef(focoAlternativo);
  const aoFecharRef = useRef(onFechar);
  const ocupadoRef = useRef(ocupado);

  useBloqueioDeFundo(dialogoRef);

  useEffect(() => {
    alternativoRef.current = focoAlternativo;
    aoFecharRef.current = onFechar;
    ocupadoRef.current = ocupado;
  });

  // Escape fecha, mesmo com o foco no body (ex.: depois de o botão de envio ficar bloqueado).
  // O hook de bloqueio impede que as teclas cheguem ao document na fase de propagação, por isso
  // o ouvinte fica na fase de captura, que roda antes.
  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape' || ocupadoRef.current) return;
      evento.stopPropagation();
      aoFecharRef.current();
    };
    document.addEventListener('keydown', aoTeclar, true);
    return () => document.removeEventListener('keydown', aoTeclar, true);
  }, []);

  useEffect(() => {
    const origem = origemRef.current;
    dialogoRef.current?.querySelector<HTMLElement>(focoInicial)?.focus();
    return () => {
      if (origem instanceof HTMLElement && origem.isConnected) origem.focus();
      else alternativoRef.current?.()?.focus();
    };
  }, [focoInicial]);

  const fecharPeloFundo = () => {
    if (!ocupado) onFechar();
  };

  return createPortal(
    <div className="ficha-fundo" onClick={fecharPeloFundo}>
      <div
        ref={dialogoRef}
        className={`ficha-dialogo${alerta ? ' ficha-dialogo--alerta' : ''}${classe ? ` ${classe}` : ''}`}
        role={alerta ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ficha-dialogo__cab">
          <div className="ficha-dialogo__titulos">
            <h2 id={idTitulo} className="ficha-dialogo__titulo">
              {titulo}
            </h2>
            {subtitulo && <p className="ficha-dialogo__subtitulo">{subtitulo}</p>}
          </div>
          {!alerta && (
            <button
              type="button"
              className="ficha-botao-icone"
              aria-label="Fechar"
              disabled={ocupado}
              onClick={onFechar}
            >
              <Icone name="x" tamanho={20} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export default ModalFicha;
