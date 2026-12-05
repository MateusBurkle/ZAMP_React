/**
 * Região dos avisos rápidos (toast). Fica sempre no DOM (role="status", aria-live="polite")
 * para o leitor de tela anunciar o texto quando ele entra. Montada uma vez no layout.
 * Posição: topo à direita, para nunca cobrir o rodapé fixo do editor.
 */

import { useSyncExternalStore } from 'react';
import { assinarAvisos, lerAvisos } from './avisos.ts';
import './RegiaoAvisos.css';

function RegiaoAvisos() {
  const avisos = useSyncExternalStore(assinarAvisos, lerAvisos, lerAvisos);
  return (
    <div className="avisos" role="status" aria-live="polite" aria-atomic="true">
      {avisos.map((a) => (
        <p key={a.id} className={`aviso aviso--${a.tipo}`}>
          {a.texto}
        </p>
      ))}
    </div>
  );
}

export default RegiaoAvisos;
