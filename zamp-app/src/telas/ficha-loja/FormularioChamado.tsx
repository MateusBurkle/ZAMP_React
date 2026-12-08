/**
 * Diálogo para adicionar ou editar um chamado da loja (número, data e item do checklist).
 * Editar reabre o formulário preenchido. O número é digitado (vem de outro sistema) e é único
 * por loja; o item vem do checklist da loja.
 */

import { useId, useState } from 'react';
import {
  atualizarChamado,
  criarChamado,
  ErroValidacaoChamado,
  LIMITES_CHAMADO,
  validarChamado,
  type ErrosValidacaoChamado,
} from '../../servicos/chamados-servico.ts';
import type { Chamado } from '../../tipos/chamado.ts';
import { hojeISOLocal } from '../implantacoes/implantacoes-utilitarios.ts';
import CampoFicha from './CampoFicha.tsx';
import ModalFicha from './ModalFicha.tsx';
import { idErroCampo } from './ficha-loja-utilitarios.ts';

type CampoChamado = 'numero' | 'data' | 'item';

interface FormularioChamadoProps {
  lojaId: string;
  /** Título da loja, mostrado abaixo do título do diálogo */
  tituloLoja: string;
  /** Itens do checklist da loja */
  itens: readonly string[];
  /** Chamado em edição; sem ele, cria um novo */
  chamado?: Chamado;
  onSalvo: () => void;
  onCancelar: () => void;
}

export function FormularioChamado({
  lojaId,
  tituloLoja,
  itens,
  chamado,
  onSalvo,
  onCancelar,
}: FormularioChamadoProps) {
  const base = useId();
  const editando = Boolean(chamado);
  const [numero, setNumero] = useState(chamado?.numero ?? '');
  const [data, setData] = useState(chamado?.data ?? hojeISOLocal());
  const [item, setItem] = useState(chamado?.item ?? '');
  const [erros, setErros] = useState<ErrosValidacaoChamado>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const opcoesItem = chamado && !itens.includes(chamado.item) ? [...itens, chamado.item] : itens;
  const idCampo = (c: CampoChamado) => `${base}-${c}`;
  const camposComErro = (['numero', 'data', 'item'] as const).filter((c) => erros[c]);
  const temErro = camposComErro.length > 0;

  const limpar = (campo: CampoChamado) => {
    if (erros[campo]) setErros((anterior) => ({ ...anterior, [campo]: undefined }));
    setErroGeral('');
  };

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || temErro) return;
    const dados = { numero, data, item };
    const encontrados = validarChamado({ ...dados, loja_id: lojaId }, chamado?.id);
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados);
      return;
    }
    setSalvando(true);
    try {
      if (chamado) await atualizarChamado(chamado.id, dados);
      else await criarChamado(lojaId, dados);
      onSalvo();
    } catch (erro) {
      if (erro instanceof ErroValidacaoChamado) setErros(erro.campos);
      else setErroGeral('Não foi possível salvar o chamado. Tente novamente.');
      setSalvando(false);
    }
  };

  const rotuloEnvio = editando ? 'Salvar alterações' : 'Adicionar chamado';

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo={editando ? 'Editar chamado' : 'Adicionar chamado'}
      subtitulo={editando && chamado ? `${tituloLoja} · ${chamado.numero}` : tituloLoja}
      focoInicial={`[id="${idCampo('numero')}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <div className="ficha-form__grade">
          <CampoFicha
            id={idCampo('numero')}
            rotulo="Número do chamado"
            obrigatorio
            erro={erros.numero}
          >
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                placeholder="CH-0000"
                autoComplete="off"
                value={numero}
                maxLength={LIMITES_CHAMADO.numero}
                disabled={salvando}
                onChange={(e) => {
                  setNumero(e.target.value);
                  limpar('numero');
                }}
              />
            )}
          </CampoFicha>
          <CampoFicha id={idCampo('data')} rotulo="Data do chamado" obrigatorio erro={erros.data}>
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="date"
                value={data}
                disabled={salvando}
                onChange={(e) => {
                  setData(e.target.value);
                  limpar('data');
                }}
              />
            )}
          </CampoFicha>
          <CampoFicha
            id={idCampo('item')}
            rotulo="Item ao qual pertence"
            obrigatorio
            erro={erros.item}
            ajuda="Os itens vêm do checklist da loja."
            largura="inteira"
          >
            {(attrs) => (
              <select
                {...attrs}
                className="ficha-controle"
                value={item}
                disabled={salvando}
                onChange={(e) => {
                  setItem(e.target.value);
                  limpar('item');
                }}
              >
                <option value="">Selecione um item do checklist</option>
                {opcoesItem.map((nome) => (
                  <option key={nome} value={nome}>
                    {nome}
                  </option>
                ))}
              </select>
            )}
          </CampoFicha>
        </div>

        <p className="ficha-legenda">
          <span className="ficha-obrigatorio" aria-hidden="true">
            *
          </span>{' '}
          Campo obrigatório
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
            aria-describedby={
              temErro ? camposComErro.map((c) => idErroCampo(idCampo(c))).join(' ') : undefined
            }
          >
            {salvando ? 'Salvando…' : rotuloEnvio}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioChamado;
