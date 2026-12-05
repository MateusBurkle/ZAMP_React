/**
 * Lateral do editor (T2b): checklist recalculado a cada alteração e legenda de validação.
 * Textos e marcação do protótipo (procedimentos.referencia.js, linhas 207-208).
 */

import { calcularChecklist } from './checklist-utilitarios.ts';
import type { Rascunho } from './rascunho-tipos.ts';

export function LateralEditor({ rascunho }: { rascunho: Rascunho }) {
  return (
    <>
      <div className="ia-card">
        <h3>Checklist antes de enviar</h3>
        <ul className="ia-chk">
          {calcularChecklist(rascunho).map((i) => (
            <li key={i.chave} className={i.ok ? 'ok' : ''}>
              {i.texto}
            </li>
          ))}
        </ul>
      </div>
      <div className="ia-legend">
        <h3>Validação dos passos</h3>
        <p>
          <span className="b3d warn">Inferido</span> você escreveu, mas ainda não foi validado com
          quem executa.
        </p>
        <p>
          <span className="b3d bad">Pendente</span> falta confirmar este passo.
        </p>
        <p className="cap3">“Confirmado” só um revisor marca.</p>
      </div>
    </>
  );
}
