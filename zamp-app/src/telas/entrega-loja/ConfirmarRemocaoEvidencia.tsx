/** Confirmação de remoção de evidência (alertdialog). O foco inicial fica em "Cancelar". */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { removerEvidencia } from '../../servicos/entrega-servico.ts';
import type { EntregaDaLoja, Evidencia } from '../../tipos/entrega.ts';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';

interface ConfirmarRemocaoEvidenciaProps {
  lojaId: string;
  evidencia: Evidencia;
  /** Se a evidência é a última, a entrega deixa de estar pronta e a validação cai */
  ultima: boolean;
  focoAlternativo?: () => HTMLElement | null;
  onRemovida: (entrega: EntregaDaLoja) => void;
  onCancelar: () => void;
}

export function ConfirmarRemocaoEvidencia({
  lojaId,
  evidencia,
  ultima,
  focoAlternativo,
  onRemovida,
  onCancelar,
}: ConfirmarRemocaoEvidenciaProps) {
  const base = useId();
  const [removendo, setRemovendo] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const confirmar = async () => {
    setRemovendo(true);
    setFalhou(false);
    try {
      onRemovida(await removerEvidencia(lojaId, evidencia.id));
    } catch {
      setFalhou(true);
      setRemovendo(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo={
        <>
          <Icone name="alert" tamanho={20} /> Remover link
        </>
      }
      alerta
      focoInicial=".ficha-botao--secundario"
      focoAlternativo={focoAlternativo}
      ocupado={removendo}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <p>Tem certeza que deseja remover o link "{evidencia.titulo}"?</p>
        {ultima && (
          <p className="ficha-dialogo__aviso">
            É a única evidência: sem ela, a entrega deixa de estar pronta para validar e uma
            validação já registrada será removida.
          </p>
        )}
        <p className="ficha-dialogo__aviso">Esta ação não pode ser desfeita.</p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            Não foi possível remover o link. Tente novamente.
          </p>
        )}
        <div className="ficha-dialogo__acoes">
          <button
            type="button"
            className="ficha-botao ficha-botao--secundario"
            disabled={removendo}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="ficha-botao ficha-botao--perigo"
            disabled={removendo}
            onClick={confirmar}
          >
            <Icone name="trash" tamanho={18} /> {removendo ? 'Removendo…' : 'Remover'}
          </button>
        </div>
      </div>
    </ModalFicha>
  );
}

export default ConfirmarRemocaoEvidencia;
