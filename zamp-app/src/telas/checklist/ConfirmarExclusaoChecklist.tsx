/**
 * Confirmação de "Excluir checklist" (alertdialog). Os chamados ligados são excluídos junto,
 * com aviso conforme a quantidade (N, 1 ou nenhum aviso). Foco inicial em "Cancelar".
 */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { excluirChecklist } from '../../servicos/checklist-servico.ts';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { avisoChamadosLigados } from './checklist-utilitarios.ts';

interface ConfirmarExclusaoChecklistProps {
  lojaId: string;
  tituloLoja: string;
  chamadosLigados: number;
  /** Para onde devolver o foco se o botão que abriu o diálogo deixar de existir */
  focoAlternativo?: () => HTMLElement | null;
  onExcluido: () => void;
  onCancelar: () => void;
}

export function ConfirmarExclusaoChecklist({
  lojaId,
  tituloLoja,
  chamadosLigados,
  focoAlternativo,
  onExcluido,
  onCancelar,
}: ConfirmarExclusaoChecklistProps) {
  const base = useId();
  const [excluindo, setExcluindo] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const aviso = avisoChamadosLigados(chamadosLigados);

  const confirmar = async () => {
    setExcluindo(true);
    setFalhou(false);
    try {
      await excluirChecklist(lojaId);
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
          <Icone name="alert" tamanho={20} /> Excluir checklist
        </>
      }
      alerta
      classe="ck-dialogo ck-dialogo--alerta"
      focoInicial=".ficha-botao--secundario"
      focoAlternativo={focoAlternativo}
      ocupado={excluindo}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <p>Tem certeza que deseja excluir o checklist da loja "{tituloLoja}"?</p>
        {aviso && (
          <p className="ck-aviso-chamados">
            <Icone name="alert" tamanho={16} />
            {aviso}
          </p>
        )}
        <p className="ficha-dialogo__aviso">
          Esta ação não pode ser desfeita. Depois de excluir, a tela volta ao estado vazio, com a
          ação Gerar checklist.
        </p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            Não foi possível excluir o checklist. Tente novamente.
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
            <Icone name="trash" tamanho={18} /> {excluindo ? 'Excluindo…' : 'Excluir checklist'}
          </button>
        </div>
      </div>
    </ModalFicha>
  );
}

export default ConfirmarExclusaoChecklist;
