/**
 * Diálogo de remoção de passo com título preenchido (D7). Usa DialogoConfirmacao.
 * Devolver o foco ao botão de origem é papel de quem abre (o editor).
 */

import { DialogoConfirmacao } from './DialogoConfirmacao.tsx';

interface Props {
  numero: number;
  titulo: string;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

export function ConfirmarRemocaoPasso({ numero, titulo, aoConfirmar, aoCancelar }: Props) {
  return (
    <DialogoConfirmacao
      titulo={`Remover o passo ${numero}?`}
      rotuloConfirmar="Remover passo"
      aoConfirmar={aoConfirmar}
      aoCancelar={aoCancelar}
    >
      <p>
        O passo <b>{titulo}</b> será removido deste rascunho.
      </p>
    </DialogoConfirmacao>
  );
}
