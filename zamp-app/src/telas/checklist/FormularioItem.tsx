/**
 * Modal "Editar item": prazo (DD/MM/AAAA, opcional) e observação (até 200 caracteres, opcional).
 * Nenhum campo é obrigatório, então não há asterisco nem legenda. "Salvar item" fica desabilitado
 * (aria-disabled, ainda focável) enquanto houver erro visível, como nos diálogos da ficha.
 * O contador da observação é uma região aria-live="polite"; no limite mostra ícone e texto.
 */

import { useId, useState } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import {
  atualizarItemChecklist,
  ErroValidacaoChecklist,
} from '../../servicos/checklist-servico.ts';
import type { ItemChecklist } from '../../tipos/ficha-loja.ts';
import {
  LIMITE_OBSERVACAO,
  isoParaTexto,
  limitarObservacao,
  mascararData,
  textoParaIso,
  validarPrazoTexto,
} from '../../utilitarios/checklist-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { idErroCampo } from '../ficha-loja/ficha-loja-utilitarios.ts';

export const AVISO_DADOS_SENSIVEIS = 'Não registre senhas, tokens ou dados pessoais.';
export const MENSAGEM_LIMITE = 'Limite de 200 caracteres atingido. Não é possível digitar mais.';

interface FormularioItemProps {
  lojaId: string;
  tituloLoja: string;
  item: ItemChecklist;
  /** Chamado com o item já gravado */
  onSalvo: (item: ItemChecklist) => void;
  onCancelar: () => void;
}

export function FormularioItem({
  lojaId,
  tituloLoja,
  item,
  onSalvo,
  onCancelar,
}: FormularioItemProps) {
  const base = useId();
  const idPrazo = `${base}-prazo`;
  const idObs = `${base}-observacao`;
  const idContador = `${base}-contador`;
  const idAviso = `${base}-aviso`;
  const [prazo, setPrazo] = useState(isoParaTexto(item.prazo));
  const [observacao, setObservacao] = useState(item.observacao ?? '');
  const [erroPrazo, setErroPrazo] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const noLimite = observacao.length >= LIMITE_OBSERVACAO;
  const temErro = Boolean(erroPrazo);

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || temErro) return;
    const mensagem = validarPrazoTexto(prazo);
    if (mensagem) {
      setErroPrazo(mensagem);
      return;
    }
    setSalvando(true);
    try {
      const gravado = await atualizarItemChecklist(lojaId, item.id, {
        prazo: textoParaIso(prazo) ?? '',
        observacao,
      });
      onSalvo(gravado);
    } catch (erro) {
      if (erro instanceof ErroValidacaoChecklist && erro.campos.prazo) {
        setErroPrazo(erro.campos.prazo);
      } else {
        setErroGeral('Não foi possível salvar o item. Tente novamente.');
      }
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Editar item"
      classe="ck-dialogo"
      subtitulo={`${item.titulo} · ${tituloLoja}`}
      focoInicial={`[id="${idPrazo}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <CampoFicha
          id={idPrazo}
          rotulo="Prazo (opcional)"
          erro={erroPrazo}
          ajuda="Formato DD/MM/AAAA. Deixe em branco se não houver prazo."
        >
          {(attrs) => (
            <span className="ck-campo-data">
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="DD/MM/AAAA"
                maxLength={10}
                value={prazo}
                disabled={salvando}
                onChange={(e) => {
                  setPrazo(mascararData(e.target.value));
                  setErroPrazo('');
                  setErroGeral('');
                }}
                onBlur={() => setErroPrazo(validarPrazoTexto(prazo))}
              />
              <BotaoCalendario
                valor={prazo}
                onEscolher={(t) => {
                  setPrazo(t);
                  setErroPrazo('');
                  setErroGeral('');
                }}
                disabled={salvando}
              />
            </span>
          )}
        </CampoFicha>

        <CampoFicha id={idObs} rotulo="Observação (opcional)">
          {(attrs) => (
            <>
              <textarea
                {...attrs}
                className="ficha-controle ck-observacao"
                rows={3}
                maxLength={LIMITE_OBSERVACAO}
                value={observacao}
                disabled={salvando}
                aria-describedby={`${idContador} ${idAviso}`}
                onChange={(e) => {
                  setObservacao(limitarObservacao(e.target.value));
                  setErroGeral('');
                }}
              />
              <p
                id={idContador}
                className={`ck-contador${noLimite ? ' ck-contador--limite' : ''}`}
                aria-live="polite"
              >
                {noLimite && (
                  <span className="ck-contador__aviso">
                    <Icone name="alert" tamanho={16} />
                    {MENSAGEM_LIMITE}
                  </span>
                )}
                <span className="ck-contador__valor">
                  {observacao.length}/{LIMITE_OBSERVACAO}
                </span>
              </p>
            </>
          )}
        </CampoFicha>

        <p id={idAviso} className="ck-aviso-dados">
          <Icone name="info" tamanho={16} />
          {AVISO_DADOS_SENSIVEIS}
        </p>

        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}

        <div className="ficha-dialogo__acoes">
          <button
            type="button"
            className="ficha-botao ficha-botao--secundario"
            disabled={salvando}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="ficha-botao ficha-botao--primario"
            disabled={salvando}
            aria-disabled={temErro ? true : undefined}
            aria-describedby={temErro ? idErroCampo(idPrazo) : undefined}
          >
            {salvando ? 'Salvando…' : 'Salvar item'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioItem;
