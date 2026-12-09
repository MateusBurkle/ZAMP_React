/** Modais: "Recalcular prazos?" (D) e "Restaurar prazo calculado" (E). */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import type { ContagemRecalculo } from '../../utilitarios/prazo-regras.ts';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';

interface BaseProps {
  /** Executa a ação; lançar erro mantém o modal aberto com aviso */
  onConfirmar: () => Promise<void>;
  onCancelar: () => void;
}

function Acoes({
  rotuloCancelar,
  rotuloConfirmar,
  ocupado,
  onCancelar,
  onConfirmar,
}: {
  rotuloCancelar: string;
  rotuloConfirmar: string;
  ocupado: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  return (
    <div className="ficha-dialogo__acoes">
      <button
        type="button"
        className="ficha-botao ficha-botao--secundario"
        disabled={ocupado}
        data-foco-inicial
        onClick={onCancelar}
      >
        {rotuloCancelar}
      </button>
      <button
        type="button"
        className="ficha-botao ficha-botao--primario"
        disabled={ocupado}
        onClick={onConfirmar}
      >
        {ocupado ? 'Aguarde…' : rotuloConfirmar}
      </button>
    </div>
  );
}

function useConfirmacao({ onConfirmar }: Pick<BaseProps, 'onConfirmar'>) {
  const [ocupado, setOcupado] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const confirmar = async () => {
    setOcupado(true);
    setFalhou(false);
    try {
      await onConfirmar();
    } catch {
      setFalhou(true);
      setOcupado(false);
    }
  };
  return { ocupado, falhou, confirmar };
}

export function ConfirmarRecalculo({
  contagem,
  tituloLoja,
  inauguracaoAntiga,
  inauguracaoNova,
  onConfirmar,
  onCancelar,
}: BaseProps & {
  contagem: ContagemRecalculo;
  tituloLoja: string;
  /** AAAA-MM-DD da inauguração usada no último cálculo (ausente = só a nova) */
  inauguracaoAntiga?: string;
  inauguracaoNova: string;
}) {
  const base = useId();
  const { ocupado, falhou, confirmar } = useConfirmacao({ onConfirmar });
  const { atualiza, preserva } = contagem;
  const mudou = inauguracaoAntiga && inauguracaoAntiga !== inauguracaoNova;
  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Recalcular prazos?"
      subtitulo={tituloLoja}
      classe="ck-dialogo rp-dialogo"
      focoInicial="[data-foco-inicial]"
      ocupado={ocupado}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <div className="rp-bloco-data">
          <small>{mudou ? 'A data de inauguração mudou' : 'Data de inauguração'}</small>
          <p>
            {mudou && (
              <>
                <s>{isoParaTexto(inauguracaoAntiga)}</s>
                <Icone name="arrow-right" tamanho={18} />
              </>
            )}
            <b>{isoParaTexto(inauguracaoNova)}</b>
          </p>
        </div>
        <div className="rp-contagem">
          <p className="rp-contagem__cartao rp-contagem__cartao--verde">
            <b>{atualiza}</b>{' '}
            <span>{atualiza === 1 ? 'prazo será atualizado' : 'prazos serão atualizados'}</span>
          </p>
          <p className="rp-contagem__cartao rp-contagem__cartao--ambar">
            <b>{preserva}</b>{' '}
            <span>
              {preserva === 1
                ? 'prazo preservado, ajustado à mão'
                : 'prazos preservados, ajustados à mão'}
            </span>
          </p>
        </div>
        <p className="ficha-dialogo__aviso">
          Os prazos ajustados à mão não mudam. Você pode restaurar cada um depois.
        </p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            Não foi possível recalcular os prazos. Tente novamente.
          </p>
        )}
        <Acoes
          rotuloCancelar="Agora não"
          rotuloConfirmar="Recalcular prazos"
          ocupado={ocupado}
          onCancelar={onCancelar}
          onConfirmar={() => void confirmar()}
        />
      </div>
    </ModalFicha>
  );
}

export function ConfirmarRestaurarPrazo({
  titulo,
  tituloLoja,
  prazoAtual,
  prazoCalculado,
  onConfirmar,
  onCancelar,
}: BaseProps & {
  titulo: string;
  tituloLoja: string;
  /** AAAA-MM-DD ajustado à mão */
  prazoAtual: string;
  /** AAAA-MM-DD calculado pela regra */
  prazoCalculado: string;
}) {
  const base = useId();
  const { ocupado, falhou, confirmar } = useConfirmacao({ onConfirmar });
  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Restaurar prazo calculado"
      subtitulo={`${titulo} · ${tituloLoja}`}
      classe="ck-dialogo rp-dialogo"
      focoInicial="[data-foco-inicial]"
      ocupado={ocupado}
      onFechar={onCancelar}
    >
      <div className="ficha-form">
        <div className="rp-contagem">
          <p className="rp-contagem__cartao rp-contagem__cartao--ambar">
            <b>{isoParaTexto(prazoAtual)}</b> <span>Prazo atual, ajustado à mão</span>
          </p>
          <p className="rp-contagem__cartao rp-contagem__cartao--roxo">
            <b>{isoParaTexto(prazoCalculado)}</b> <span>Prazo calculado pela regra</span>
          </p>
        </div>
        <p className="rp-nota">
          <Icone name="info" tamanho={16} />
          <span>O ajuste manual será descartado e o prazo voltará a ser calculado pela regra.</span>
        </p>
        {falhou && (
          <p role="alert" className="ficha-campo__erro">
            <Icone name="alert" tamanho={16} />
            Não foi possível restaurar o prazo. Tente novamente.
          </p>
        )}
        <Acoes
          rotuloCancelar="Cancelar"
          rotuloConfirmar="Restaurar"
          ocupado={ocupado}
          onCancelar={onCancelar}
          onConfirmar={() => void confirmar()}
        />
      </div>
    </ModalFicha>
  );
}
