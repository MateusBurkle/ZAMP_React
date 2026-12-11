/**
 * Modal de edição de uma regra (A: item do checklist; B: Prazo de envio da HORSE (e-Deploy);
 * C: Validade do cronograma). "Salvar" fica SEMPRE habilitado: a validação roda ao salvar e o erro
 * aparece no campo (inteiro, mínimo 0; validade, mínimo 1). Campo vazio não é erro: a regra volta
 * a "Não definido"; na HORSE, esvaziar o campo global volta ao padrão D-9 (sempre há valor). Com
 * loja selecionada, mostra a prévia da data, o escopo ("Para todas as lojas (padrão)" ou "Só para
 * esta loja") e, se ajustada, "Restaurar padrão" (remove só o ajuste local; vale o global vigente).
 */

import { useId, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import {
  ErroValidacaoRegras,
  definirRegra,
  restaurarPadrao,
} from '../../servicos/regras-prazo-servico.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import {
  CHAVE_EDEPLOY,
  CHAVE_VALIDADE,
  calcularPrazo,
  textoDiasUteis,
  validarDias,
} from '../../utilitarios/prazo-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import type { OrigemRegra } from '../../tipos/regras-prazo.ts';
import type { DefinicaoRegra } from './regras-prazo-utilitarios.ts';

interface FormularioRegraProps {
  regra: Pick<DefinicaoRegra, 'chave' | 'titulo'>;
  /** Fornecedor ou área da regra (subtítulo do modal) */
  area?: string;
  /** Dias atuais (ausente = não definido) */
  dias?: number;
  /** Origem da regra resolvida (ajustada nesta loja permite "Restaurar padrão") */
  origem?: OrigemRegra;
  /** Global vigente da HORSE (mostrado ao lado de "Restaurar padrão") */
  padraoVigente?: number;
  /** Loja selecionada (ausente = padrão global) */
  loja?: { id: string; titulo: string; inauguracao?: string };
  onSalvo: () => void;
  onCancelar: () => void;
}

export function FormularioRegra({
  regra,
  area,
  dias,
  origem,
  padraoVigente,
  loja: lojaRecebida,
  onSalvo,
  onCancelar,
}: FormularioRegraProps) {
  const base = useId();
  const idDias = `${base}-dias`;
  const validade = regra.chave === CHAVE_VALIDADE;
  const edeploy = regra.chave === CHAVE_EDEPLOY;
  const minimo = validade ? 1 : 0;
  // A validade é global: nunca há escopo, prévia por loja nem ajuste por loja
  const loja = validade ? undefined : lojaRecebida;
  const ajustada = Boolean(loja) && origem === 'loja';
  const [texto, setTexto] = useState(dias === undefined ? '' : String(dias));
  const [escopo, setEscopo] = useState<'todas' | 'loja'>(ajustada ? 'loja' : 'todas');
  const [erro, setErro] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const { valor } = validarDias(texto, minimo);

  const executar = async (acao: () => Promise<void>) => {
    setSalvando(true);
    try {
      await acao();
      onSalvo();
    } catch (e) {
      if (e instanceof ErroValidacaoRegras) setErro(e.mensagem);
      else setErroGeral('Não foi possível salvar a regra. Tente novamente.');
      setSalvando(false);
    }
  };

  const salvar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando) return;
    // Campo vazio é válido: a regra volta a "Não definido" (ver definirRegra)
    const resultado = texto.trim() === '' ? { erro: '' } : validarDias(texto, minimo);
    if (resultado.erro) {
      setErro(resultado.erro);
      return;
    }
    void executar(async () => {
      if (loja && escopo === 'loja') {
        await definirRegra(regra.chave, texto, loja.id);
        return;
      }
      await definirRegra(regra.chave, texto);
      // Valendo para todas as lojas, o ajuste antigo desta loja deixa de existir
      if (loja && ajustada) await restaurarPadrao(loja.id, regra.chave);
    });
  };

  const restaurar = () => {
    if (!loja || salvando) return;
    void executar(async () => {
      await restaurarPadrao(loja.id, regra.chave);
    });
  };

  const botaoRestaurar = (
    <button
      type="button"
      className="rp-link-acao rp-restaurar-padrao"
      disabled={salvando}
      onClick={restaurar}
    >
      <Icone name="undo" tamanho={16} />
      Restaurar padrão
    </button>
  );

  let previa: React.ReactNode = null;
  let dica = false;
  if (loja && !validade) {
    const data = valor === undefined ? null : calcularPrazo(loja.inauguracao, valor);
    if (data && loja.inauguracao) {
      previa = (
        <>
          Para inauguração em {isoParaTexto(loja.inauguracao)}, o prazo seria {isoParaTexto(data)}.
        </>
      );
    } else if (loja.inauguracao) {
      dica = true;
    }
  }

  const titulo = validade
    ? `${dias === undefined ? 'Definir' : 'Editar'} validade do cronograma`
    : edeploy
      ? `${dias === undefined ? 'Definir' : 'Editar'} prazo de envio da HORSE`
      : 'Editar regra';
  const subtitulo = validade
    ? 'Vale para todas as lojas'
    : edeploy
      ? 'e-Deploy · Burger King e Subway'
      : area
        ? `${regra.titulo} · ${area}`
        : regra.titulo;
  const rotulo = validade ? 'Validade em dias' : 'Dias úteis antes da inauguração';
  const ajuda = validade
    ? 'Número inteiro, mínimo 1. Deixe vazio para voltar a Não definido.'
    : edeploy
      ? 'Número inteiro, mínimo 0. Contamos só dias úteis, sem sábados, domingos e feriados nacionais.'
      : 'Número inteiro, mínimo 0. Contamos só dias úteis, sem sábados, domingos e feriados nacionais. Deixe vazio para voltar a Não definido.';

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo={titulo}
      subtitulo={subtitulo}
      classe="ck-dialogo rp-dialogo"
      focoInicial={`[id="${idDias}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <CampoFicha id={idDias} rotulo={rotulo} erro={erro} ajuda={ajuda}>
          {(attrs) => (
            <span className="rp-campo-sufixo">
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                placeholder="Ex.: 5"
                value={texto}
                disabled={salvando}
                onChange={(e) => {
                  setTexto(e.target.value);
                  setErro('');
                  setErroGeral('');
                }}
              />
              <span className="rp-campo-sufixo__texto" aria-hidden="true">
                {validade ? 'dias' : 'dias úteis'}
              </span>
            </span>
          )}
        </CampoFicha>

        {validade && (
          <p className="rp-previa rp-previa--info">
            <Icone name="info" tamanho={18} />
            <span>
              Depois desse período o cronograma aparece como Cronograma desatualizado e é preciso
              recalcular.
            </span>
          </p>
        )}
        {previa && (
          <p className="rp-previa" role="status">
            <Icone name="calendar" tamanho={18} />
            <span>{previa}</span>
          </p>
        )}
        {dica && (
          <p className="rp-previa rp-previa--neutra" role="status">
            <Icone name="info" tamanho={18} />
            <span>Informe os dias para ver o exemplo do prazo.</span>
          </p>
        )}

        {loja && (
          <fieldset className="rp-escopo">
            <legend>Onde esta regra vale</legend>
            {(
              [
                ['todas', 'Para todas as lojas (padrão)'],
                ['loja', 'Só para esta loja'],
              ] as const
            ).map(([id, rotuloRadio]) => (
              <label key={id} className="rp-radio">
                <input
                  type="radio"
                  name={`${base}-escopo`}
                  value={id}
                  checked={escopo === id}
                  disabled={salvando}
                  onChange={() => setEscopo(id)}
                />
                <span>{rotuloRadio}</span>
              </label>
            ))}
          </fieldset>
        )}
        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}

        {ajustada && edeploy && (
          <div className="rp-restaurar-linha">
            {padraoVigente !== undefined && (
              <p className="rp-padrao-vigente">
                Padrão vigente: {textoDiasUteis(padraoVigente)} (D-{padraoVigente})
              </p>
            )}
            {botaoRestaurar}
          </div>
        )}

        <div className="ficha-dialogo__acoes rp-acoes-modal">
          {ajustada && !edeploy && botaoRestaurar}
          <button
            type="button"
            className="ficha-botao ficha-botao--secundario"
            disabled={salvando}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button type="submit" className="ficha-botao ficha-botao--primario" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioRegra;
