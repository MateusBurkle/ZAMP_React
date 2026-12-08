/** Confirmação de "Excluir agendamento" (alertdialog). Foco inicial em "Cancelar". */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { excluirAgendamento } from '../../servicos/agenda-servico.ts';
import type { Agendamento } from '../../tipos/agenda.ts';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';

interface ConfirmarExclusaoAgendamentoProps {
  agendamento: Agendamento;
  tituloLoja: string;
  /** Para onde devolver o foco se o botão que abriu o diálogo deixar de existir */
  focoAlternativo?: () => HTMLElement | null;
  onExcluido: () => void;
  onCancelar: () => void;
}

export function ConfirmarExclusaoAgendamento({
  agendamento,
  tituloLoja,
  focoAlternativo,
  onExcluido,
  onCancelar,
}: ConfirmarExclusaoAgendamentoProps) {
  const base = useId();
  const [excluindo, setExcluindo] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const confirmar = async () => {
    setExcluindo(true);
    setFalhou(false);
    try {
      await excluirAgendamento(agendamento.id);
      onExcluido();
    } catch {
      setFalhou(true);
      setExcluindo(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo={
        <>
          <Icone name="alert" tamanho={20} /> Excluir agendamento
        </>
      }
      alerta
      classe="ck-dialogo ck-dialogo--alerta ag-dialogo ag-dialogo--alerta"
      focoInicial=".ficha-botao--secundario"
      focoAlternativo={focoAlternativo}
      ocupado={excluindo}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <p>
          Tem certeza que deseja excluir o agendamento "{agendamento.servico}" da loja "{tituloLoja}
          "?
        </p>
        <p className="ag-aviso-exclusao">Esta ação não pode ser desfeita.</p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            Não foi possível excluir o agendamento. Tente novamente.
          </p>
        )}
        <div className="ficha-dialogo__acoes">
          <button
            type="button"
            className="ficha-botao ficha-botao--secundario"
            disabled={excluindo}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="ficha-botao ficha-botao--perigo"
            disabled={excluindo}
            onClick={confirmar}
          >
            <Icone name="trash" tamanho={18} /> {excluindo ? 'Excluindo…' : 'Excluir agendamento'}
          </button>
        </div>
      </div>
    </ModalFicha>
  );
}

export default ConfirmarExclusaoAgendamento;
