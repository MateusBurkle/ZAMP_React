/**
 * Componente ConfirmarExclusaoPendencia: Diálogo para confirmar exclusão
 *
 * Funcionalidade:
 * - Exibe título da pendência
 * - Aviso especial se pendência é crítica
 * - Botões: Excluir, Cancelar
 * - Modal com bloqueio de fundo
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icone from '../../componentes/Icone.tsx';
import type { PendenciaImplantacao } from '../../tipos/loja.ts';
import { excluirPendencia } from '../../servicos/lojas-servico.ts';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import './confirmar-exclusao-pendencia.css';

interface ConfirmarExclusaoPendenciaProps {
  pendencia: PendenciaImplantacao;
  onConfirmar?: () => void;
  onCancelar?: () => void;
}

export function ConfirmarExclusaoPendencia({
  pendencia,
  onConfirmar,
  onCancelar,
}: ConfirmarExclusaoPendenciaProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [excluindo, setExcluindo] = useState(false);

  useBloqueioDeFundo(dialogRef);

  // Foco em "Cancelar" (ação segura) ao abrir; ao fechar, volta ao botão de origem.
  const origemRef = useRef<Element | null>(document.activeElement);
  useEffect(() => {
    const origem = origemRef.current;
    dialogRef.current?.querySelector<HTMLElement>('.confirmar-exclusao__btn-cancelar')?.focus();
    return () => {
      if (origem instanceof HTMLElement && origem.isConnected) origem.focus();
    };
  }, []);

  const aoConfirmar = async () => {
    setExcluindo(true);
    try {
      await excluirPendencia(pendencia.id);
      onConfirmar?.();
    } catch {
      setExcluindo(false);
    }
  };

  const aoFechar = () => {
    if (!excluindo) {
      onCancelar?.();
    }
  };

  return createPortal(
    <div className="confirmar-exclusao-backdrop" onClick={aoFechar}>
      <div
        ref={dialogRef}
        className="confirmar-exclusao-dialogo"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmar-exclusao-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirmar-exclusao__header">
          <h2 id="confirmar-exclusao-titulo" className="confirmar-exclusao__titulo">
            <Icone name="alert" /> Excluir pendência
          </h2>
        </div>

        <div className="confirmar-exclusao__conteudo">
          <p className="confirmar-exclusao__mensagem">
            Tem certeza que deseja excluir a pendência <strong>"{pendencia.titulo}"</strong>?
          </p>

          {pendencia.critica && (
            <div className="confirmar-exclusao__aviso-critica">
              <Icone name="alert" />
              <div>
                <strong>Atenção!</strong>
                <p>
                  Esta pendência é marcada como crítica. Excluir pode impactar o cronograma da
                  implantação.
                </p>
              </div>
            </div>
          )}

          <p className="confirmar-exclusao__aviso">Esta ação não pode ser desfeita.</p>
        </div>

        <div className="confirmar-exclusao__acoes">
          <button
            type="button"
            className="confirmar-exclusao__btn confirmar-exclusao__btn-cancelar"
            onClick={aoFechar}
            disabled={excluindo}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="confirmar-exclusao__btn confirmar-exclusao__btn-excluir"
            onClick={aoConfirmar}
            disabled={excluindo}
          >
            {excluindo ? <>⟳ Excluindo…</> : <>🗑️ Excluir</>}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default ConfirmarExclusaoPendencia;
