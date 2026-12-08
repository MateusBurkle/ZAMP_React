/**
 * Confirmação de exclusão de chamado (alertdialog, padrão de ConfirmarExclusaoPendencia).
 * O foco inicial fica em "Cancelar", a ação segura.
 */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { excluirChamado } from '../../servicos/chamados-servico.ts';
import type { Chamado } from '../../tipos/chamado.ts';
import ModalFicha from './ModalFicha.tsx';

interface ConfirmarExclusaoChamadoProps {
  chamado: Chamado;
  /** Para onde devolver o foco se a linha do chamado deixar de existir */
  focoAlternativo?: () => HTMLElement | null;
  onExcluido: () => void;
  onCancelar: () => void;
}

export function ConfirmarExclusaoChamado({
  chamado,
  focoAlternativo,
  onExcluido,
  onCancelar,
}: ConfirmarExclusaoChamadoProps) {
  const base = useId();
  const [excluindo, setExcluindo] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const confirmar = async () => {
    setExcluindo(true);
    setFalhou(false);
    try {
      await excluirChamado(chamado.id);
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
          <Icone name="alert" tamanho={20} /> Excluir chamado
        </>
      }
      alerta
      focoInicial=".ficha-botao--secundario"
      focoAlternativo={focoAlternativo}
      ocupado={excluindo}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <p>
          Tem certeza que deseja excluir o chamado "{chamado.numero}" (item {chamado.item})?
        </p>
        <p className="ficha-dialogo__aviso">Esta ação não pode ser desfeita.</p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            Não foi possível excluir o chamado. Tente novamente.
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
            <Icone name="trash" tamanho={18} /> {excluindo ? 'Excluindo…' : 'Excluir'}
          </button>
        </div>
      </div>
    </ModalFicha>
  );
}

export default ConfirmarExclusaoChamado;
