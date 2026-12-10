/**
 * Formulário de cadastro e edição de loja (tela Mapa de lojas).
 * Referência: formLoja (referencia/compartilhado.js) e o envio de data-lj-form="loja"
 * em backup/prototipo_v1_funcionando.html.
 *
 * - Valida com validarLoja antes de gravar; os erros ficam junto a cada campo e o
 *   foco vai ao primeiro campo com erro.
 * - Grava com criarLoja ou atualizarLoja; erro do serviço aparece como alerta e o
 *   formulário continua aberto.
 * - A situação da implantação só é gravada quando há etapa.
 */

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { nomeDoEstado, siglasPorNome } from '../../componentes/mapa-brasil-contornos.ts';
import {
  atualizarLoja,
  criarLoja,
  ErroValidacaoLoja,
  LIMITES_LOJA,
  validarLoja,
  type DadosLoja,
  type ErrosValidacaoLoja,
} from '../../servicos/lojas-servico.ts';
import {
  ETAPAS_IMPLANTACAO,
  RISCOS_IMPLANTACAO,
  SITUACOES_IMPLANTACAO,
  SITUACOES_LOJA,
  type EtapaImplantacao,
  type Loja,
  type RiscoImplantacao,
  type SituacaoImplantacao,
  type SituacaoLoja,
} from '../../tipos/loja.ts';
import { mascararCep } from '../../utilitarios/cep.ts';
import { IconeBandeira } from './IconesLoja.tsx';
import './formulario-loja.css';

/** Valores do formulário, todos como o usuário digita. */
interface CamposLoja {
  nome: string;
  uf: string;
  cidade: string;
  endereco: string;
  cep: string;
  codigo: string;
  situacao: string;
  observacao: string;
  etapa: string;
  inauguracao: string;
  cliente: string;
  marca: string;
  montadora: string;
  risco: string;
  situacao_impl: string;
  escalada: boolean;
}

type Campo = keyof CamposLoja;

/** Ordem dos campos na tela: o foco vai ao primeiro com erro nesta ordem. */
const ORDEM_CAMPOS: readonly Campo[] = [
  'nome',
  'uf',
  'cidade',
  'endereco',
  'cep',
  'codigo',
  'situacao',
  'observacao',
  'etapa',
  'inauguracao',
  'cliente',
  'marca',
  'montadora',
  'risco',
  'situacao_impl',
  'escalada',
];

const SITUACAO_IMPL_PADRAO: SituacaoImplantacao = 'aberto';

function camposIniciais(loja: Loja | null, ufInicial: string): CamposLoja {
  return {
    nome: loja?.nome ?? '',
    uf: loja?.uf ?? ufInicial,
    cidade: loja?.cidade ?? '',
    endereco: loja?.endereco ?? '',
    cep: loja?.cep ?? '',
    codigo: loja?.codigo ?? '',
    situacao: loja?.situacao ?? 'ativa',
    observacao: loja?.observacao ?? '',
    etapa: loja?.etapa ?? '',
    inauguracao: loja?.inauguracao ?? '',
    cliente: loja?.cliente ?? '',
    marca: loja?.marca ?? '',
    montadora: loja?.montadora ?? '',
    risco: loja?.risco ?? '',
    situacao_impl: loja?.situacao_impl ?? SITUACAO_IMPL_PADRAO,
    escalada: loja?.escalada ?? false,
  };
}

/**
 * Converte os campos para o formato do serviço. Opcionais vazios ficam de fora;
 * os valores das listas são conferidos por validarLoja.
 */
function paraDadosLoja(c: CamposLoja): DadosLoja {
  const dados: DadosLoja = {
    nome: c.nome,
    uf: c.uf,
    cidade: c.cidade,
    situacao: c.situacao as SituacaoLoja,
  };
  if (c.endereco.trim()) dados.endereco = c.endereco;
  if (c.cep.trim()) dados.cep = c.cep;
  if (c.codigo.trim()) dados.codigo = c.codigo;
  if (c.observacao.trim()) dados.observacao = c.observacao;
  if (c.inauguracao) dados.inauguracao = c.inauguracao;
  if (c.cliente.trim()) dados.cliente = c.cliente;
  if (c.marca.trim()) dados.marca = c.marca;
  if (c.montadora.trim()) dados.montadora = c.montadora;
  if (c.risco) dados.risco = c.risco as RiscoImplantacao;
  if (c.etapa) {
    dados.etapa = c.etapa as EtapaImplantacao;
    // Sem etapa a loja não é acompanhada; a situação da implantação não se aplica.
    dados.situacao_impl = (c.situacao_impl || SITUACAO_IMPL_PADRAO) as SituacaoImplantacao;
  }
  if (c.escalada) dados.escalada = true;
  return dados;
}

/**
 * Na edição, copia para os dados os campos da loja que o formulário não controla
 * (ex.: numero, tipo_projeto), pois atualizarLoja substitui a loja inteira.
 * Campos que o formulário controla seguem só o que foi digitado (vazio = removido).
 */
function preservarCamposNaoEditados(loja: Loja, dados: DadosLoja): DadosLoja {
  const controlados = new Set<string>(ORDEM_CAMPOS);
  const preservados: Record<string, unknown> = {};
  for (const [chave, valor] of Object.entries(loja)) {
    if (chave !== 'id' && !controlados.has(chave)) preservados[chave] = valor;
  }
  return { ...preservados, ...dados } as DadosLoja;
}

/** Valores já usados num campo, sem repetição, para sugestões (datalist). */
function valoresUsados(lojas: readonly Loja[], campo: 'cliente' | 'marca' | 'montadora') {
  const valores = lojas.map((l) => l[campo]?.trim()).filter((v): v is string => Boolean(v));
  return [...new Set(valores)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

interface FormularioLojaProps {
  /** Loja em edição; null = cadastro novo. */
  loja: Loja | null;
  /** Estado já escolhido para um cadastro novo ('' = nenhum). */
  ufInicial?: string;
  /** Lojas existentes, para as sugestões de cliente, marca e montadora. */
  lojas: readonly Loja[];
  onSalvar: (loja: Loja) => void;
  onCancelar: () => void;
}

export function FormularioLoja({
  loja,
  ufInicial = '',
  lojas,
  onSalvar,
  onCancelar,
}: FormularioLojaProps) {
  const id = useId();
  const [campos, setCampos] = useState<CamposLoja>(() => camposIniciais(loja, ufInicial));
  const [erros, setErros] = useState<ErrosValidacaoLoja>({});
  const [erroServico, setErroServico] = useState('');
  const [salvando, setSalvando] = useState(false);
  const refs = useRef<Partial<Record<Campo, HTMLElement | null>>>({});
  const editando = loja !== null;

  const sugestoes = useMemo(
    () => ({
      cliente: valoresUsados(lojas, 'cliente'),
      marca: valoresUsados(lojas, 'marca'),
      montadora: valoresUsados(lojas, 'montadora'),
    }),
    [lojas],
  );

  // Ao abrir, o foco vai para o nome (como no protótipo).
  useEffect(() => {
    refs.current.nome?.focus();
  }, []);

  const idDe = (campo: Campo) => `${id}-${campo}`;
  const idErro = (campo: Campo) => `${id}-${campo}-erro`;
  const erroDe = (campo: Campo): string | undefined => erros[campo];

  const mudar = <C extends Campo>(campo: C, valor: CamposLoja[C]) => {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
    if (erroDe(campo)) {
      setErros((atual) => ({ ...atual, [campo]: undefined }));
    }
  };

  const registrar = (campo: Campo) => (el: HTMLElement | null) => {
    refs.current[campo] = el;
  };

  /** Atributos comuns: id, ligação ao erro (e à ajuda, se houver) e estado inválido. */
  const atributos = (campo: Campo, ajuda?: string) => {
    const erro = erroDe(campo);
    const descricoes = [ajuda, erro ? idErro(campo) : undefined].filter(Boolean).join(' ');
    return {
      id: idDe(campo),
      ref: registrar(campo),
      'aria-invalid': erro ? true : undefined,
      'aria-describedby': descricoes || undefined,
    } as const;
  };

  const mensagemErro = (campo: Campo) => {
    const erro = erroDe(campo);
    return erro ? (
      <p id={idErro(campo)} className="formulario-loja__erro">
        {erro}
      </p>
    ) : null;
  };

  const focarPrimeiroErro = (lista: ErrosValidacaoLoja) => {
    const primeiro = ORDEM_CAMPOS.find((c) => c in lista);
    if (primeiro) refs.current[primeiro]?.focus();
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (salvando) return;
    setErroServico('');

    const dados = paraDadosLoja(campos);
    const encontrados = validarLoja(dados);
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados);
      focarPrimeiroErro(encontrados);
      return;
    }
    setErros({});

    setSalvando(true);
    try {
      const salva = editando
        ? await atualizarLoja(loja.id, preservarCamposNaoEditados(loja, dados))
        : await criarLoja(dados);
      onSalvar(salva);
    } catch (erro) {
      setSalvando(false);
      if (erro instanceof ErroValidacaoLoja) {
        setErros(erro.campos);
        focarPrimeiroErro(erro.campos);
        return;
      }
      const detalhe = erro instanceof Error && erro.message ? ` ${erro.message}` : '';
      setErroServico(`Não foi possível salvar a loja.${detalhe} Tente de novo.`);
    }
  };

  const texto = (
    campo: 'nome' | 'cidade' | 'endereco' | 'codigo' | 'cliente' | 'marca' | 'montadora',
    rotulo: string,
    extra: { placeholder?: string; lista?: readonly string[] } = {},
  ): ReactNode => (
    <div className="formulario-loja__campo">
      <label className="formulario-loja__rotulo" htmlFor={idDe(campo)}>
        {rotulo}
      </label>
      <input
        {...atributos(campo)}
        className="mapa-lojas__campo"
        type="text"
        value={campos[campo]}
        maxLength={LIMITES_LOJA[campo]}
        autoComplete="off"
        placeholder={extra.placeholder}
        list={extra.lista && extra.lista.length > 0 ? `${id}-${campo}-sugestoes` : undefined}
        onChange={(ev) => mudar(campo, ev.target.value)}
      />
      {extra.lista && extra.lista.length > 0 && (
        <datalist id={`${id}-${campo}-sugestoes`}>
          {extra.lista.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      )}
      {mensagemErro(campo)}
    </div>
  );

  const selecao = (
    campo: 'uf' | 'situacao' | 'etapa' | 'risco' | 'situacao_impl',
    rotulo: string,
    opcoes: ReadonlyArray<readonly [string, string]>,
    ajuda?: string,
  ): ReactNode => (
    <div className="formulario-loja__campo">
      <label className="formulario-loja__rotulo" htmlFor={idDe(campo)}>
        {rotulo}
      </label>
      <select
        {...atributos(campo, ajuda)}
        className="mapa-lojas__campo"
        value={campos[campo]}
        onChange={(ev) => mudar(campo, ev.target.value)}
      >
        {opcoes.map(([valor, nome]) => (
          <option key={valor} value={valor}>
            {nome}
          </option>
        ))}
      </select>
      {mensagemErro(campo)}
    </div>
  );

  const opcoesUf: Array<readonly [string, string]> = [
    ['', 'Escolha…'],
    ...siglasPorNome().map((uf) => [uf, `${nomeDoEstado(uf)} (${uf})`] as const),
  ];
  const idAjudaSituacaoImpl = `${id}-situacao_impl-ajuda`;
  const titulo = editando ? 'Editar loja' : 'Cadastrar loja';

  return (
    <form
      className="formulario-loja"
      aria-labelledby={`${id}-titulo`}
      noValidate
      onSubmit={(e) => void enviar(e)}
    >
      <h2 id={`${id}-titulo`} className="formulario-loja__titulo">
        {titulo}
      </h2>

      <div className="formulario-loja__dados">
        {texto('nome', 'Nome da loja', { placeholder: 'Ex.: Loja Centro' })}
        <div className="formulario-loja__dupla">
          {selecao('uf', 'Estado', opcoesUf)}
          {texto('cidade', 'Cidade')}
        </div>
        {texto('endereco', 'Endereço (opcional)', { placeholder: 'Rua, número e bairro' })}
        <div className="formulario-loja__dupla">
          <div className="formulario-loja__campo">
            <label className="formulario-loja__rotulo" htmlFor={idDe('cep')}>
              CEP (opcional)
            </label>
            <input
              {...atributos('cep')}
              className="mapa-lojas__campo"
              type="text"
              inputMode="numeric"
              value={campos.cep}
              maxLength={9}
              autoComplete="off"
              placeholder="00000-000"
              onChange={(ev) => mudar('cep', mascararCep(ev.target.value))}
            />
            {mensagemErro('cep')}
          </div>
          {texto('codigo', 'Código (opcional)')}
        </div>
        {selecao('situacao', 'Situação', SITUACOES_LOJA)}
        <div className="formulario-loja__campo">
          <label className="formulario-loja__rotulo" htmlFor={idDe('observacao')}>
            Observação (opcional)
          </label>
          <textarea
            {...atributos('observacao')}
            className="mapa-lojas__campo formulario-loja__texto-longo"
            rows={2}
            value={campos.observacao}
            maxLength={LIMITES_LOJA.observacao}
            onChange={(ev) => mudar('observacao', ev.target.value)}
          />
          {mensagemErro('observacao')}
        </div>
      </div>

      <fieldset className="formulario-loja__implantacao">
        <legend>Implantação (opcional)</legend>
        <p className="mapa-lojas__detalhe">
          Escolha uma etapa para a loja aparecer na aba Implantações. Sem etapa, ela só aparece no
          Mapa.
        </p>
        <div className="formulario-loja__dupla">
          {selecao('etapa', 'Etapa', [['', 'Não acompanhada'], ...ETAPAS_IMPLANTACAO])}
          <div className="formulario-loja__campo">
            <label className="formulario-loja__rotulo" htmlFor={idDe('inauguracao')}>
              Inauguração
            </label>
            <input
              {...atributos('inauguracao')}
              className="mapa-lojas__campo"
              type="date"
              value={campos.inauguracao}
              onChange={(ev) => mudar('inauguracao', ev.target.value)}
            />
            {mensagemErro('inauguracao')}
          </div>
        </div>
        <div className="formulario-loja__dupla">
          {texto('cliente', 'Cliente', { lista: sugestoes.cliente })}
          {texto('marca', 'Marca', { lista: sugestoes.marca })}
        </div>
        <div className="formulario-loja__dupla">
          {texto('montadora', 'Montadora', { lista: sugestoes.montadora })}
          {selecao('risco', 'Risco', [['', 'Sem avaliação'], ...RISCOS_IMPLANTACAO])}
        </div>
        <div className="formulario-loja__dupla">
          <div>
            {selecao(
              'situacao_impl',
              'Situação da implantação',
              SITUACOES_IMPLANTACAO,
              idAjudaSituacaoImpl,
            )}
            <p id={idAjudaSituacaoImpl} className="mapa-lojas__detalhe formulario-loja__ajuda">
              Só é gravada quando há etapa.
            </p>
          </div>
          <div className="formulario-loja__marcar">
            <label className="formulario-loja__caixa">
              <input
                {...atributos('escalada')}
                type="checkbox"
                checked={campos.escalada}
                onChange={(ev) => mudar('escalada', ev.target.checked)}
              />
              Escalada (precisa de decisão da liderança)
            </label>
            {mensagemErro('escalada')}
          </div>
        </div>
        <p className="mapa-lojas__detalhe">
          As pendências da loja (documentação, montadora, obras…) são cadastradas na aba
          Implantações, ao selecionar a loja.
        </p>
      </fieldset>

      <p className="mapa-lojas__detalhe formulario-loja__aviso">
        <IconeBandeira />
        Use só dados da loja. Não coloque dados pessoais de clientes ou colaboradores.
      </p>

      {erroServico && (
        <p className="formulario-loja__alerta" role="alert">
          {erroServico}
        </p>
      )}

      <div className="formulario-loja__acoes">
        <button type="submit" className="mapa-lojas__botao-principal" disabled={salvando}>
          {salvando ? 'Salvando…' : 'Salvar loja'}
        </button>
        <button type="button" className="mapa-lojas__botao" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
