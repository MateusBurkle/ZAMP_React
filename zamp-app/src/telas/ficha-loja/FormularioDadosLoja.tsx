/**
 * Diálogo "Editar dados da loja": marca, número, cidade, UF, tipo de projeto, data de
 * inauguração e montadora (opcional). Ao salvar, o `nome` da loja é regerado (marca + número)
 * para o Mapa e Implantações seguirem sem mudança; a situação não é alterada.
 */

import { useId, useState } from 'react';
import {
  atualizarLoja,
  CAMPOS_OPCIONAIS_HORSE,
  LIMITES_LOJA,
  type CampoOpcionalHorse,
} from '../../servicos/lojas-servico.ts';
import { TIPOS_PROJETO, UFS_BRASIL, type Loja } from '../../tipos/loja.ts';
import CampoFicha from './CampoFicha.tsx';
import ModalFicha from './ModalFicha.tsx';
import {
  errosDoServico,
  idErroCampo,
  montarDadosLoja,
  tituloDaLoja,
  validarCamposLoja,
  type CamposFormularioLoja,
  type ChaveCampoLoja,
  type ErrosFormularioLoja,
} from './ficha-loja-utilitarios.ts';

interface FormularioDadosLojaProps {
  loja: Loja;
  /** Marcas já usadas nas lojas, para o select */
  marcas: readonly string[];
  onSalvo: (loja: Loja) => void;
  onCancelar: () => void;
}

const ROTULOS_OPCIONAIS: Record<CampoOpcionalHorse, string> = {
  razao_social: 'Razão social',
  nome_fantasia: 'Nome fantasia',
  cnpj: 'CNPJ',
  inscricao_estadual: 'Inscrição estadual',
  divisao: 'Divisão',
};

export function FormularioDadosLoja({
  loja,
  marcas,
  onSalvo,
  onCancelar,
}: FormularioDadosLojaProps) {
  const base = useId();
  const [campos, setCampos] = useState<CamposFormularioLoja>({
    marca: loja.marca ?? '',
    numero: loja.numero ?? '',
    cidade: loja.cidade,
    uf: loja.uf,
    tipo_projeto: loja.tipo_projeto ?? '',
    inauguracao: loja.inauguracao ?? '',
    montadora: loja.montadora ?? '',
    razao_social: loja.razao_social ?? '',
    nome_fantasia: loja.nome_fantasia ?? '',
    cnpj: loja.cnpj ?? '',
    inscricao_estadual: loja.inscricao_estadual ?? '',
    divisao: loja.divisao ?? '',
  });
  const [erros, setErros] = useState<ErrosFormularioLoja>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const opcoesMarca = Array.from(new Set([...marcas, ...(loja.marca ? [loja.marca] : [])])).sort(
    (a, b) => a.localeCompare(b, 'pt-BR'),
  );
  const idCampo = (c: ChaveCampoLoja) => `${base}-${c}`;
  const camposComErro = (Object.keys(erros) as ChaveCampoLoja[]).filter((c) => erros[c]);
  const temErro = camposComErro.length > 0;

  const alterar = (campo: ChaveCampoLoja, valor: string) => {
    setCampos((anterior) => ({ ...anterior, [campo]: valor }));
    if (erros[campo]) setErros((anterior) => ({ ...anterior, [campo]: undefined }));
    setErroGeral('');
  };

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || temErro) return;
    const encontrados = validarCamposLoja(loja, campos);
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados);
      return;
    }
    setSalvando(true);
    try {
      const atualizada = await atualizarLoja(loja.id, montarDadosLoja(loja, campos));
      onSalvo(atualizada);
    } catch (erro) {
      const doServico = errosDoServico(erro);
      if (doServico) setErros(doServico);
      else setErroGeral('Não foi possível salvar os dados. Tente novamente.');
      setSalvando(false);
    }
  };

  const idTitulo = `${base}-titulo`;

  return (
    <ModalFicha
      idTitulo={idTitulo}
      titulo="Editar dados da loja"
      subtitulo={tituloDaLoja(loja)}
      focoInicial={`[id="${idCampo('marca')}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <div className="ficha-form__grade">
          <CampoFicha id={idCampo('marca')} rotulo="Marca" obrigatorio erro={erros.marca}>
            {(attrs) => (
              <select
                {...attrs}
                className="ficha-controle"
                value={campos.marca}
                disabled={salvando}
                onChange={(e) => alterar('marca', e.target.value)}
              >
                <option value="">Selecione a marca</option>
                {opcoesMarca.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
          </CampoFicha>
          <CampoFicha
            id={idCampo('numero')}
            rotulo="Número da loja"
            obrigatorio
            erro={erros.numero}
          >
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                value={campos.numero}
                maxLength={LIMITES_LOJA.numero}
                disabled={salvando}
                onChange={(e) => alterar('numero', e.target.value)}
              />
            )}
          </CampoFicha>
          <CampoFicha id={idCampo('cidade')} rotulo="Cidade" obrigatorio erro={erros.cidade}>
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                value={campos.cidade}
                maxLength={LIMITES_LOJA.cidade}
                disabled={salvando}
                onChange={(e) => alterar('cidade', e.target.value)}
              />
            )}
          </CampoFicha>
          <CampoFicha id={idCampo('uf')} rotulo="UF" obrigatorio erro={erros.uf}>
            {(attrs) => (
              <select
                {...attrs}
                className="ficha-controle"
                value={campos.uf}
                disabled={salvando}
                onChange={(e) => alterar('uf', e.target.value)}
              >
                <option value="">Selecione</option>
                {UFS_BRASIL.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            )}
          </CampoFicha>
          <CampoFicha
            id={idCampo('tipo_projeto')}
            rotulo="Tipo de projeto"
            obrigatorio
            erro={erros.tipo_projeto}
          >
            {(attrs) => (
              <select
                {...attrs}
                className="ficha-controle"
                value={campos.tipo_projeto}
                disabled={salvando}
                onChange={(e) => alterar('tipo_projeto', e.target.value)}
              >
                <option value="">Selecione o tipo</option>
                {TIPOS_PROJETO.map(([valor, rotulo]) => (
                  <option key={valor} value={valor}>
                    {rotulo}
                  </option>
                ))}
              </select>
            )}
          </CampoFicha>
          <CampoFicha
            id={idCampo('inauguracao')}
            rotulo="Data de inauguração"
            obrigatorio
            erro={erros.inauguracao}
          >
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="date"
                value={campos.inauguracao}
                disabled={salvando}
                onChange={(e) => alterar('inauguracao', e.target.value)}
              />
            )}
          </CampoFicha>
          <CampoFicha
            id={idCampo('montadora')}
            rotulo="Montadora"
            erro={erros.montadora}
            largura="inteira"
          >
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                value={campos.montadora}
                maxLength={LIMITES_LOJA.montadora}
                disabled={salvando}
                onChange={(e) => alterar('montadora', e.target.value)}
              />
            )}
          </CampoFicha>
        </div>

        <fieldset className="ficha-form__grupo">
          <legend className="ficha-form__grupo-titulo">Dados opcionais</legend>
          <div className="ficha-form__grade">
            {CAMPOS_OPCIONAIS_HORSE.map((c) => (
              <CampoFicha key={c} id={idCampo(c)} rotulo={ROTULOS_OPCIONAIS[c]} erro={erros[c]}>
                {(attrs) => (
                  <input
                    {...attrs}
                    className="ficha-controle"
                    type="text"
                    autoComplete="off"
                    inputMode={c === 'cnpj' ? 'numeric' : undefined}
                    placeholder="Não informado"
                    value={campos[c]}
                    maxLength={c === 'cnpj' ? 18 : LIMITES_LOJA[c]}
                    disabled={salvando}
                    onChange={(e) => alterar(c, e.target.value)}
                  />
                )}
              </CampoFicha>
            ))}
          </div>
        </fieldset>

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
            {salvando ? 'Salvando…' : 'Salvar dados'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioDadosLoja;
