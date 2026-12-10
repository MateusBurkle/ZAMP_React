/**
 * Modal Novo/Editar agendamento: Loja*, Fornecedor*, Montadora (opcional), Serviço / item*,
 * Data (opcional), Situação e Observação (opcional, até 200 caracteres, com contador e aviso
 * para não registrar senhas, tokens ou dados pessoais). Informar a data em "A agendar" passa a
 * situação a "Agendado"; escolher "A agendar" limpa a data. Agendado e Concluído exigem data.
 * "Salvar agendamento" fica desabilitado (aria-disabled, ainda focável) com erro visível.
 * Até 560px o modal ocupa a tela toda, com cabeçalho e rodapé fixos.
 */

import { useEffect, useId, useState } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import {
  ErroValidacaoAgenda,
  atualizarAgendamento,
  criarAgendamento,
} from '../../servicos/agenda-servico.ts';
import type { Agendamento, CatalogoAgenda, ErrosAgendamento } from '../../tipos/agenda.ts';
import {
  obterPrazosDaLoja,
  prazoDaChave,
  type PrazoCalculado,
} from '../../servicos/regras-prazo-servico.ts';
import type { SituacaoFornecedor } from '../../tipos/ficha-loja.ts';
import type { Loja } from '../../tipos/loja.ts';
import { MENSAGEM_DATA_INVALIDA, validarAgendamento } from '../../utilitarios/agenda-regras.ts';
import {
  LIMITE_OBSERVACAO,
  isoParaTexto,
  limitarObservacao,
  mascararData,
  textoParaIso,
} from '../../utilitarios/checklist-regras.ts';
import { chaveFornecedor, textoDiasUteis } from '../../utilitarios/prazo-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { idErroCampo } from '../ficha-loja/ficha-loja-utilitarios.ts';
import CampoLoja from './CampoLoja.tsx';
import ControleSituacaoAgenda from './ControleSituacaoAgenda.tsx';

export const AVISO_AGENDA = 'Não registre senhas, tokens ou dados pessoais nas observações.';
export const MENSAGEM_LIMITE = 'limite atingido';

interface FormularioAgendamentoProps {
  /** Ausente = novo agendamento */
  agendamento?: Agendamento;
  lojas: readonly Loja[];
  catalogo: CatalogoAgenda;
  onSalvo: (agendamento: Agendamento) => void;
  onCancelar: () => void;
}

export function FormularioAgendamento({
  agendamento,
  lojas,
  catalogo,
  onSalvo,
  onCancelar,
}: FormularioAgendamentoProps) {
  const base = useId();
  const id = (campo: string) => `${base}-${campo}`;
  const edicao = agendamento !== undefined;
  const [lojaId, setLojaId] = useState(agendamento?.lojaId ?? '');
  const [fornecedor, setFornecedor] = useState(agendamento?.fornecedor ?? '');
  const [montadora, setMontadora] = useState(agendamento?.montadora ?? '');
  const [servico, setServico] = useState(agendamento?.servico ?? '');
  const [data, setData] = useState(isoParaTexto(agendamento?.data));
  const [situacao, setSituacao] = useState<SituacaoFornecedor>(
    agendamento?.situacao ?? 'a_agendar',
  );
  const [observacao, setObservacao] = useState(agendamento?.observacao ?? '');
  const [erros, setErros] = useState<ErrosAgendamento>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [sugestao, setSugestao] = useState<{ chave: string; prazo: PrazoCalculado } | null>(null);
  const inauguracaoDaLoja = lojas.find((l) => l.id === lojaId)?.inauguracao;

  // Sugestão de data pela regra do fornecedor (5.6): inauguração menos N dias úteis
  useEffect(() => {
    if (!lojaId || !fornecedor) return;
    let ativo = true;
    const chave = `${lojaId}|${fornecedor}`;
    obterPrazosDaLoja(lojaId, inauguracaoDaLoja)
      .then((prazos) => {
        if (ativo) setSugestao({ chave, prazo: prazoDaChave(prazos, chaveFornecedor(fornecedor)) });
      })
      .catch(() => {
        if (ativo) setSugestao(null);
      });
    return () => {
      ativo = false;
    };
  }, [lojaId, fornecedor, inauguracaoDaLoja]);
  const sugestaoAtual =
    lojaId && fornecedor && sugestao?.chave === `${lojaId}|${fornecedor}` ? sugestao.prazo : null;

  const usarSugestao = (dataIso: string) => {
    setData(isoParaTexto(dataIso));
    limpar('data');
    if (situacao === 'a_agendar') setSituacao('agendado');
  };

  const temErro = Object.keys(erros).length > 0;
  const noLimite = observacao.length >= LIMITE_OBSERVACAO;
  const limpar = (campo: keyof ErrosAgendamento) => {
    setErros((e) => {
      if (!(campo in e)) return e;
      const { [campo]: _removido, ...resto } = e;
      void _removido;
      return resto;
    });
    setErroGeral('');
  };

  const montarDados = () => ({
    lojaId,
    fornecedor,
    montadora,
    servico,
    data: textoParaIso(data) ?? '__invalida__',
    situacao,
    observacao,
  });

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || temErro) return;
    const dados = montarDados();
    const novos = validarAgendamento(dados);
    if (Object.keys(novos).length > 0) {
      setErros(novos);
      return;
    }
    setSalvando(true);
    try {
      const gravado = edicao
        ? await atualizarAgendamento(agendamento.id, dados)
        : await criarAgendamento(dados);
      onSalvo(gravado);
    } catch (erro) {
      if (erro instanceof ErroValidacaoAgenda) setErros(erro.campos);
      else setErroGeral('Não foi possível salvar o agendamento. Tente novamente.');
      setSalvando(false);
    }
  };

  const primeiroErro = (['lojaId', 'fornecedor', 'servico', 'data', 'observacao'] as const).find(
    (c) => erros[c],
  );
  const idPrimeiroErro =
    primeiroErro === 'lojaId'
      ? id('loja')
      : primeiroErro
        ? id(primeiroErro === 'fornecedor' ? 'fornecedor' : primeiroErro)
        : undefined;

  return (
    <ModalFicha
      idTitulo={id('titulo')}
      titulo={edicao ? 'Editar agendamento' : 'Novo agendamento'}
      classe="ck-dialogo ag-dialogo ag-dialogo--form"
      focoInicial={`[id="${id('loja')}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form ag-form" onSubmit={salvar} noValidate>
        <div className="ag-form__corpo">
          <CampoFicha
            id={id('loja')}
            rotulo="Loja"
            obrigatorio
            erro={erros.lojaId}
            largura="inteira"
          >
            {(attrs) => (
              <CampoLoja
                id={attrs.id}
                lojas={lojas}
                valor={lojaId}
                atributos={attrs}
                disabled={salvando}
                onChange={(v) => {
                  setLojaId(v);
                  if (v) limpar('lojaId');
                }}
              />
            )}
          </CampoFicha>

          <div className="ficha-form__grade">
            <CampoFicha
              id={id('fornecedor')}
              rotulo="Fornecedor"
              obrigatorio
              erro={erros.fornecedor}
            >
              {(attrs) => (
                <span className="ag-select ag-select--modal">
                  <select
                    {...attrs}
                    className="ficha-controle"
                    value={fornecedor}
                    disabled={salvando}
                    onChange={(e) => {
                      setFornecedor(e.target.value);
                      limpar('fornecedor');
                    }}
                  >
                    <option value="">Selecione o fornecedor</option>
                    {catalogo.fornecedores.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <Icone name="chevron-down" tamanho={16} />
                </span>
              )}
            </CampoFicha>
            <CampoFicha id={id('montadora')} rotulo="Montadora (opcional)">
              {(attrs) => (
                <span className="ag-select ag-select--modal">
                  <select
                    {...attrs}
                    className="ficha-controle"
                    value={montadora}
                    disabled={salvando}
                    onChange={(e) => setMontadora(e.target.value)}
                  >
                    <option value="">Sem montadora</option>
                    {catalogo.montadoras.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <Icone name="chevron-down" tamanho={16} />
                </span>
              )}
            </CampoFicha>
          </div>

          <CampoFicha
            id={id('servico')}
            rotulo="Serviço / item"
            obrigatorio
            erro={erros.servico}
            largura="inteira"
          >
            {(attrs) => (
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                maxLength={120}
                placeholder="Ex.: montagem de mobiliário"
                value={servico}
                disabled={salvando}
                onChange={(e) => {
                  setServico(e.target.value);
                  limpar('servico');
                }}
              />
            )}
          </CampoFicha>

          <div className="ficha-form__grade">
            <CampoFicha
              id={id('data')}
              rotulo="Data (opcional)"
              erro={erros.data}
              ajuda="Formato DD/MM/AAAA."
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
                    value={data}
                    disabled={salvando}
                    onChange={(e) => {
                      const texto = mascararData(e.target.value);
                      setData(texto);
                      limpar('data');
                      // Data informada em "A agendar" passa a situação a "Agendado"
                      if (textoParaIso(texto) && situacao === 'a_agendar') setSituacao('agendado');
                    }}
                    onBlur={() => {
                      if (textoParaIso(data) === null)
                        setErros((e) => ({ ...e, data: MENSAGEM_DATA_INVALIDA }));
                    }}
                  />
                  <BotaoCalendario
                    valor={data}
                    onEscolher={(t) => {
                      setData(t);
                      limpar('data');
                      if (textoParaIso(t) && situacao === 'a_agendar') setSituacao('agendado');
                    }}
                    disabled={salvando}
                  />
                </span>
              )}
            </CampoFicha>
            <CampoFicha id={id('situacao')} rotulo="Situação">
              {(attrs) => (
                <ControleSituacaoAgenda
                  id={attrs.id}
                  rotulo="Situação"
                  valor={situacao}
                  disabled={salvando}
                  onChange={(s) => {
                    setSituacao(s);
                    if (s === 'a_agendar') setData('');
                    limpar('data');
                  }}
                />
              )}
            </CampoFicha>
          </div>

          {sugestaoAtual && sugestaoAtual.dias !== undefined && (
            <div className="ag-sugestao" role="status">
              <Icone name="calendar" tamanho={18} />
              {sugestaoAtual.data ? (
                <>
                  <span>
                    Sugestão: {isoParaTexto(sugestaoAtual.data)} ·{' '}
                    {textoDiasUteis(sugestaoAtual.dias)} antes da inauguração (
                    {isoParaTexto(inauguracaoDaLoja)}). Você pode confirmar ou ajustar a data.
                  </span>
                  <button
                    type="button"
                    className="ficha-botao ficha-botao--secundario ag-sugestao__botao"
                    disabled={salvando}
                    onClick={() => usarSugestao(sugestaoAtual.data ?? '')}
                  >
                    Usar sugestão
                  </button>
                </>
              ) : (
                <span>Defina a inauguração da loja para calcular a sugestão de data.</span>
              )}
            </div>
          )}

          <CampoFicha id={id('observacao')} rotulo="Observação (opcional)" erro={erros.observacao}>
            {(attrs) => (
              <>
                <textarea
                  {...attrs}
                  className="ficha-controle ck-observacao"
                  rows={3}
                  maxLength={LIMITE_OBSERVACAO}
                  placeholder="Ex.: levar kit de fixação."
                  value={observacao}
                  disabled={salvando}
                  aria-describedby={[attrs['aria-describedby'], id('contador'), id('aviso')]
                    .filter(Boolean)
                    .join(' ')}
                  onChange={(e) => {
                    setObservacao(limitarObservacao(e.target.value));
                    limpar('observacao');
                  }}
                />
                <p
                  id={id('contador')}
                  className={`ck-contador${noLimite ? ' ck-contador--limite' : ''}`}
                  aria-live="polite"
                >
                  <span className="ck-contador__valor">
                    {observacao.length}/{LIMITE_OBSERVACAO}
                    {noLimite ? ` · ${MENSAGEM_LIMITE}` : ''}
                  </span>
                </p>
              </>
            )}
          </CampoFicha>

          <p className="ficha-legenda">* Campo obrigatório</p>
          <p id={id('aviso')} className="ck-aviso-dados">
            <Icone name="info" tamanho={16} />
            {AVISO_AGENDA}
          </p>
          {erroGeral && (
            <p role="alert" className="ficha-campo__erro">
              {erroGeral}
            </p>
          )}
        </div>

        <div className="ficha-dialogo__acoes ag-form__rodape">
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
            aria-describedby={temErro && idPrimeiroErro ? idErroCampo(idPrimeiroErro) : undefined}
          >
            {salvando ? 'Salvando…' : 'Salvar agendamento'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioAgendamento;
