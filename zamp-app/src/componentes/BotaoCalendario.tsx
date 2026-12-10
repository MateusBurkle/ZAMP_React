/**
 * Botão de calendário dos campos de data digitados (DD/MM/AAAA). Fica dentro de `.ck-campo-data`,
 * ao lado do campo de texto: ao clicar abre o seletor de data do navegador (input type="date"
 * escondido + showPicker()); o dia escolhido volta como texto DD/MM/AAAA. A digitação manual
 * continua sendo o caminho principal e não é alterada.
 */

import { useRef } from 'react';
import { isoParaTexto, textoParaIso } from '../utilitarios/checklist-regras.ts';
import Icone from './Icone.tsx';
import './BotaoCalendario.css';

interface BotaoCalendarioProps {
  /** Texto atual do campo (DD/MM/AAAA, pode estar incompleto ou vazio) */
  valor: string;
  /** Recebe a data escolhida no calendário, em DD/MM/AAAA */
  onEscolher: (texto: string) => void;
  disabled?: boolean;
}

export default function BotaoCalendario({ valor, onEscolher, disabled }: BotaoCalendarioProps) {
  const nativo = useRef<HTMLInputElement>(null);

  function abrir() {
    const campo = nativo.current;
    if (!campo) return;
    try {
      if (typeof campo.showPicker === 'function') campo.showPicker();
      else campo.click();
    } catch {
      // showPicker pode recusar (ex.: sem gesto do usuário); tenta o clique comum
      campo.click();
    }
  }

  return (
    <>
      <button
        type="button"
        className="ck-campo-data__icone botao-calendario"
        aria-label="Abrir calendário"
        disabled={disabled}
        onClick={abrir}
      >
        <Icone name="calendar" tamanho={18} />
      </button>
      <input
        ref={nativo}
        className="botao-calendario__nativo"
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={textoParaIso(valor) || ''}
        onChange={(e) => {
          const texto = isoParaTexto(e.target.value);
          if (texto) onEscolher(texto);
        }}
      />
    </>
  );
}
