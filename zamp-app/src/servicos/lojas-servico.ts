/**
 * Serviço de lojas, implantações e pendências (leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (como o modo Demonstração do protótipo).
 * No primeiro uso, ou se o armazenamento estiver corrompido, os dados vêm de
 * src/dados/lojas.json e src/dados/implantacao_pendencias.json (fictícios).
 *
 * Fase de back-end: só a implementação deste módulo muda (API / tabelas `lojas`
 * e `implantacao_pendencias`). As telas usam apenas as funções exportadas e
 * nunca acessam o armazenamento diretamente.
 * Contrato: docs/contrato_frontend_backend.md (seção "Mapa de lojas").
 */

import {
  CATEGORIAS_PENDENCIA,
  ETAPAS_IMPLANTACAO,
  RISCOS_IMPLANTACAO,
  SITUACOES_IMPLANTACAO,
  SITUACOES_LOJA,
  TIPOS_PROJETO,
  UFS_BRASIL,
  type Loja,
  type PendenciaImplantacao,
  type Rotulo,
  type SituacaoLoja,
} from '../tipos/loja.ts';
import { formatarCep } from '../utilitarios/cep.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import { excluirChamadosDaLoja } from './chamados-servico.ts';
import { excluirChecklistDaLoja } from './checklist-servico.ts';
import { excluirEntregaDaLoja } from './entrega-servico.ts';
import { excluirHorseDaLoja } from './horse-servico.ts';
import { excluirRegrasDaLoja } from './regras-prazo-servico.ts';
import lojasData from '../dados/lojas.json';
import pendenciasData from '../dados/implantacao_pendencias.json';

/** Dados de uma loja sem o id (o id é gerado pelo serviço). */
export type DadosLoja = Omit<Loja, 'id'>;

/** Mensagem de erro por campo. Objeto vazio = dados válidos. */
export type ErrosValidacaoLoja = Partial<Record<keyof DadosLoja, string>>;

/** Erro lançado por criarLoja/atualizarLoja quando os dados não passam na validação. */
export class ErroValidacaoLoja extends Error {
  readonly campos: ErrosValidacaoLoja;

  constructor(campos: ErrosValidacaoLoja) {
    super('Os dados da loja não são válidos.');
    this.name = 'ErroValidacaoLoja';
    this.campos = campos;
  }
}

/** Dados de uma pendência sem o id (o id é gerado pelo serviço). */
export type DadosPendencia = Omit<PendenciaImplantacao, 'id'>;

/** Mensagem de erro por campo. Objeto vazio = dados válidos. */
export type ErrosValidacaoPendencia = Partial<Record<keyof DadosPendencia, string>>;

/** Erro lançado por criarPendencia/atualizarPendencia quando os dados não passam na validação. */
export class ErroValidacaoPendencia extends Error {
  readonly campos: ErrosValidacaoPendencia;

  constructor(campos: ErrosValidacaoPendencia) {
    super('Os dados da pendência não são válidos.');
    this.name = 'ErroValidacaoPendencia';
    this.campos = campos;
  }
}

/** Chaves versionadas no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_LOJAS = 'zamp.lojas.v1';
export const CHAVE_PENDENCIAS = 'zamp.pendencias.v1';

export const LIMITES_LOJA = {
  nome: 120,
  cidade: 80,
  codigo: 40,
  observacao: 500,
  cliente: 80,
  marca: 60,
  montadora: 80,
  numero: 20,
  endereco: 120,
  razao_social: 120,
  nome_fantasia: 120,
  inscricao_estadual: 20,
  divisao: 20,
} as const;

/** Campos opcionais da HORSE, editados no diálogo "Editar campos opcionais" (5.3a). */
export const CAMPOS_OPCIONAIS_HORSE = [
  'razao_social',
  'nome_fantasia',
  'cnpj',
  'inscricao_estadual',
  'divisao',
] as const;

export type CampoOpcionalHorse = (typeof CAMPOS_OPCIONAIS_HORSE)[number];
export type OpcionaisHorse = Partial<Record<CampoOpcionalHorse, string>>;

export const LIMITES_PENDENCIA = {
  titulo: 120,
} as const;

// O JSON é inferido com `string` nos campos de união; os valores são
// conferidos contra os tipos em lojas-servico.test.ts.
const lojasIniciais = lojasData as Loja[];
const pendenciasIniciais = pendenciasData as PendenciaImplantacao[];

/* ---------- armazenamento ---------- */

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function ehListaDeLojas(v: unknown): v is Loja[] {
  return (
    Array.isArray(v) &&
    v.every(
      (l) =>
        ehObjeto(l) &&
        typeof l.id === 'string' &&
        typeof l.nome === 'string' &&
        typeof l.uf === 'string' &&
        typeof l.cidade === 'string' &&
        typeof l.situacao === 'string',
    )
  );
}

function ehListaDePendencias(v: unknown): v is PendenciaImplantacao[] {
  return (
    Array.isArray(v) &&
    v.every(
      (p) =>
        ehObjeto(p) &&
        typeof p.id === 'string' &&
        typeof p.loja_id === 'string' &&
        typeof p.titulo === 'string',
    )
  );
}

/** Lê as lojas gravadas; se ausentes ou corrompidas, usa os dados fictícios. */
function lerLojas(): Loja[] {
  const gravado = lerJson(CHAVE_LOJAS);
  const lista = ehListaDeLojas(gravado) ? gravado : lojasIniciais;
  return lista.map((l) => ({ ...l }));
}

function lerPendencias(): PendenciaImplantacao[] {
  const gravado = lerJson(CHAVE_PENDENCIAS);
  const lista = ehListaDePendencias(gravado) ? gravado : pendenciasIniciais;
  return lista.map((p) => ({ ...p }));
}

function gravar(chave: string, valor: unknown): void {
  if (!gravarJson(chave, valor)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

function gerarId(existentes: ReadonlySet<string>): string {
  let id: string;
  do {
    // randomUUID só existe em contexto seguro (https ou localhost).
    id =
      globalThis.crypto?.randomUUID?.() ??
      `loja-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  } while (existentes.has(id));
  return id;
}

/* ---------- normalização e validação ---------- */

const CAMPOS_TEXTO_OPCIONAIS = [
  'codigo',
  'observacao',
  'etapa',
  'risco',
  'inauguracao',
  'situacao_impl',
  'cliente',
  'marca',
  'montadora',
  'numero',
  'tipo_projeto',
  'endereco',
  'razao_social',
  'nome_fantasia',
  'inscricao_estadual',
  'divisao',
] as const;

function aparar(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

/** Apara os textos, põe a UF em maiúsculas e remove opcionais vazios. */
function normalizarLoja(dados: DadosLoja): DadosLoja {
  const normal: Record<string, unknown> = {
    nome: aparar(dados.nome),
    uf: aparar(dados.uf).toUpperCase(),
    cidade: aparar(dados.cidade),
    situacao: aparar(dados.situacao),
  };
  for (const campo of CAMPOS_TEXTO_OPCIONAIS) {
    const valor = aparar(dados[campo]);
    if (valor) normal[campo] = valor;
  }
  // CEP só com números vira 00000-000; se não tiver 8 dígitos, segue como digitado (a validação recusa).
  const cep = aparar(dados.cep);
  if (cep) normal.cep = formatarCep(cep) ?? cep;
  // CNPJ com 14 números ganha a máscara; fora disso segue como digitado (a validação recusa).
  const cnpj = aparar(dados.cnpj);
  if (cnpj) normal.cnpj = formatarCnpj(cnpj) ?? cnpj;
  if (dados.escalada !== undefined && dados.escalada !== null) {
    normal.escalada = dados.escalada;
  }
  return normal as unknown as DadosLoja;
}

/** Formata 14 números como 00.000.000/0000-00 (aceita pontuação); outro tamanho devolve null. */
export function formatarCnpj(texto: string): string | null {
  const n = texto.replace(/\D/g, '');
  if (n.length !== 14) return null;
  return `${n.slice(0, 2)}.${n.slice(2, 5)}.${n.slice(5, 8)}/${n.slice(8, 12)}-${n.slice(12)}`;
}

function ehValorDe(lista: ReadonlyArray<Rotulo<string>>, valor: string): boolean {
  return lista.some(([v]) => v === valor);
}

function ehDataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

/**
 * Valida os dados de uma loja (após aparar os textos).
 * Retorna um objeto com a mensagem de cada campo inválido; vazio = válido.
 */
export function validarLoja(dados: DadosLoja): ErrosValidacaoLoja {
  const d = normalizarLoja(dados);
  const erros: ErrosValidacaoLoja = {};

  if (!d.nome) erros.nome = 'Informe o nome da loja.';
  else if (d.nome.length > LIMITES_LOJA.nome) {
    erros.nome = `Use no máximo ${LIMITES_LOJA.nome} caracteres.`;
  }

  if (!d.uf) erros.uf = 'Escolha o estado.';
  else if (!UFS_BRASIL.includes(d.uf)) erros.uf = 'Estado inválido.';

  if (!ehValorDe(SITUACOES_LOJA, d.situacao)) erros.situacao = 'Escolha uma situação válida.';

  for (const campo of [
    'cidade',
    'codigo',
    'observacao',
    'cliente',
    'marca',
    'montadora',
    'numero',
    'endereco',
    'razao_social',
    'nome_fantasia',
    'inscricao_estadual',
    'divisao',
  ] as const) {
    const valor = d[campo];
    const limite = LIMITES_LOJA[campo];
    if (valor && valor.length > limite) erros[campo] = `Use no máximo ${limite} caracteres.`;
  }

  if (d.cep !== undefined && !/^\d{5}-\d{3}$/.test(d.cep)) {
    erros.cep = 'Use um CEP com 8 números (00000-000).';
  }
  if (d.cnpj !== undefined && formatarCnpj(d.cnpj) === null) {
    erros.cnpj = 'Use um CNPJ com 14 números.';
  }
  if (d.etapa !== undefined && !ehValorDe(ETAPAS_IMPLANTACAO, d.etapa)) {
    erros.etapa = 'Etapa inválida.';
  }
  if (d.risco !== undefined && !ehValorDe(RISCOS_IMPLANTACAO, d.risco)) {
    erros.risco = 'Risco inválido.';
  }
  if (d.situacao_impl !== undefined && !ehValorDe(SITUACOES_IMPLANTACAO, d.situacao_impl)) {
    erros.situacao_impl = 'Situação da implantação inválida.';
  }
  if (d.inauguracao !== undefined && !ehDataValida(d.inauguracao)) {
    erros.inauguracao = 'Use uma data válida no formato AAAA-MM-DD.';
  }
  if (d.tipo_projeto !== undefined && !ehValorDe(TIPOS_PROJETO, d.tipo_projeto)) {
    erros.tipo_projeto = 'Tipo de projeto inválido.';
  }
  if (d.escalada !== undefined && typeof d.escalada !== 'boolean') {
    erros.escalada = 'Valor inválido.';
  }

  return erros;
}

function validarOuFalhar(dados: DadosLoja): DadosLoja {
  const erros = validarLoja(dados);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoLoja(erros);
  return normalizarLoja(dados);
}

/** Apara os textos e remove opcionais vazios. Normaliza categoria e booleanos. */
function normalizarPendencia(dados: DadosPendencia): DadosPendencia {
  const normal: Record<string, unknown> = {
    loja_id: aparar(dados.loja_id),
    titulo: aparar(dados.titulo),
    categoria: aparar(dados.categoria),
    critica: dados.critica ?? false,
    concluida: dados.concluida ?? false,
  };
  if (dados.prazo) {
    const prazoAparado = aparar(dados.prazo);
    if (prazoAparado) normal.prazo = prazoAparado;
  }
  return normal as unknown as DadosPendencia;
}

/**
 * Valida os dados de uma pendência (após aparar os textos).
 * Retorna um objeto com a mensagem de cada campo inválido; vazio = válido.
 */
export function validarPendencia(dados: DadosPendencia): ErrosValidacaoPendencia {
  const d = normalizarPendencia(dados);
  const erros: ErrosValidacaoPendencia = {};

  if (!d.loja_id) erros.loja_id = 'Informe o id da loja.';
  if (!d.titulo) erros.titulo = 'Informe o título da pendência.';
  else if (d.titulo.length > LIMITES_PENDENCIA.titulo) {
    erros.titulo = `Use no máximo ${LIMITES_PENDENCIA.titulo} caracteres.`;
  }

  if (!ehValorDe(CATEGORIAS_PENDENCIA, d.categoria)) {
    erros.categoria = 'Escolha uma categoria válida.';
  }

  if (d.prazo !== undefined && d.prazo !== null && !ehDataValida(d.prazo)) {
    erros.prazo = 'Use uma data válida no formato AAAA-MM-DD.';
  }

  if (d.critica !== undefined && typeof d.critica !== 'boolean') {
    erros.critica = 'Valor inválido.';
  }

  if (d.concluida !== undefined && typeof d.concluida !== 'boolean') {
    erros.concluida = 'Valor inválido.';
  }

  return erros;
}

function validarPendenciaOuFalhar(dados: DadosPendencia): DadosPendencia {
  const erros = validarPendencia(dados);
  if (Object.keys(erros).length > 0) throw new ErroValidacaoPendencia(erros);
  return normalizarPendencia(dados);
}

/* ---------- leitura e escrita (assíncronas) ---------- */

/** Todas as lojas, ordenadas pelo nome (pt-BR). */
export async function listarLojas(): Promise<Loja[]> {
  return lerLojas().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export async function obterLoja(id: string): Promise<Loja | undefined> {
  return lerLojas().find((l) => l.id === id);
}

/** Cria a loja com id único. Rejeita com ErroValidacaoLoja se os dados forem inválidos. */
export async function criarLoja(dados: DadosLoja): Promise<Loja> {
  const normal = validarOuFalhar(dados);
  const lojas = lerLojas();
  const loja: Loja = { id: gerarId(new Set(lojas.map((l) => l.id))), ...normal };
  gravar(CHAVE_LOJAS, [...lojas, loja]);
  return { ...loja };
}

/**
 * Substitui os dados da loja (o id é mantido). Campos opcionais ausentes são removidos.
 * Rejeita se a loja não existir ou com ErroValidacaoLoja se os dados forem inválidos.
 */
export async function atualizarLoja(id: string, dados: DadosLoja): Promise<Loja> {
  const lojas = lerLojas();
  const indice = lojas.findIndex((l) => l.id === id);
  if (indice < 0) throw new Error('Loja não encontrada.');
  const loja: Loja = { id, ...validarOuFalhar(dados) };
  lojas[indice] = loja;
  gravar(CHAVE_LOJAS, lojas);
  return { ...loja };
}

/**
 * Grava só os campos opcionais da HORSE (5.3a), mantendo os demais dados da loja. Campo vazio é
 * removido. Rejeita se a loja não existir ou com ErroValidacaoLoja (limites e CNPJ de 14 números).
 */
export async function atualizarCamposOpcionais(
  id: string,
  opcionais: OpcionaisHorse,
): Promise<Loja> {
  const lojas = lerLojas();
  const indice = lojas.findIndex((l) => l.id === id);
  const atual = lojas[indice];
  if (!atual) throw new Error('Loja não encontrada.');
  const { id: _id, ...dados } = atual;
  void _id;
  const novo: Record<string, unknown> = Object.fromEntries(
    Object.entries(dados).filter(
      ([chave]) => !(CAMPOS_OPCIONAIS_HORSE as readonly string[]).includes(chave),
    ),
  );
  for (const campo of CAMPOS_OPCIONAIS_HORSE) {
    const valor = opcionais[campo]?.trim();
    if (valor) novo[campo] = valor;
  }
  const loja: Loja = { id, ...validarOuFalhar(novo as unknown as DadosLoja) };
  lojas[indice] = loja;
  gravar(CHAVE_LOJAS, lojas);
  return { ...loja };
}

/** Exclui a loja, as pendências, o checklist, os chamados e a entrega e a HORSE dela. Id inexistente não faz nada. */
export async function excluirLoja(id: string): Promise<void> {
  const lojas = lerLojas();
  if (!lojas.some((l) => l.id === id)) return;
  const pendencias = lerPendencias();
  gravar(
    CHAVE_PENDENCIAS,
    pendencias.filter((p) => p.loja_id !== id),
  );
  excluirChamadosDaLoja(id);
  excluirChecklistDaLoja(id);
  excluirEntregaDaLoja(id);
  excluirRegrasDaLoja(id);
  excluirHorseDaLoja(id);
  gravar(
    CHAVE_LOJAS,
    lojas.filter((l) => l.id !== id),
  );
}

/** Pendências por prazo (mais próximo primeiro; sem prazo no fim), como no protótipo. */
function ordenarPorPrazo(lista: PendenciaImplantacao[]): PendenciaImplantacao[] {
  return lista.sort((a, b) => {
    if (!a.prazo) return b.prazo ? 1 : 0;
    if (!b.prazo) return -1;
    return a.prazo.localeCompare(b.prazo);
  });
}

export async function listarPendencias(): Promise<PendenciaImplantacao[]> {
  return ordenarPorPrazo(lerPendencias());
}

export async function listarPendenciasDaLoja(lojaId: string): Promise<PendenciaImplantacao[]> {
  return ordenarPorPrazo(lerPendencias().filter((p) => p.loja_id === lojaId));
}

/** Cria a pendência com id único. Rejeita com ErroValidacaoPendencia se os dados forem inválidos. */
export async function criarPendencia(
  lojaId: string,
  dados: Omit<DadosPendencia, 'loja_id'>,
): Promise<PendenciaImplantacao> {
  const normal = validarPendenciaOuFalhar({ ...dados, loja_id: lojaId } as DadosPendencia);
  const pendencias = lerPendencias();
  const pendencia: PendenciaImplantacao = {
    id: gerarId(new Set(pendencias.map((p) => p.id))),
    ...normal,
  };
  gravar(CHAVE_PENDENCIAS, [...pendencias, pendencia]);
  return { ...pendencia };
}

/**
 * Substitui os dados da pendência (o id é mantido). Campos opcionais ausentes são removidos.
 * Rejeita se a pendência não existir ou com ErroValidacaoPendencia se os dados forem inválidos.
 */
export async function atualizarPendencia(
  id: string,
  dados: Omit<DadosPendencia, 'loja_id'>,
): Promise<PendenciaImplantacao> {
  const pendencias = lerPendencias();
  const indice = pendencias.findIndex((p) => p.id === id);
  if (indice < 0) throw new Error('Pendência não encontrada.');
  const original = pendencias[indice];
  if (!original) throw new Error('Pendência não encontrada.');
  const lojaId = original.loja_id;
  const normal = validarPendenciaOuFalhar({ ...dados, loja_id: lojaId } as DadosPendencia);
  const pendencia: PendenciaImplantacao = { id, ...normal };
  pendencias[indice] = pendencia;
  gravar(CHAVE_PENDENCIAS, pendencias);
  return { ...pendencia };
}

/** Marca a pendência como concluída. Rejeita se a pendência não existir. */
export async function concluirPendencia(id: string): Promise<void> {
  const pendencias = lerPendencias();
  const indice = pendencias.findIndex((p) => p.id === id);
  if (indice < 0) throw new Error('Pendência não encontrada.');
  const original = pendencias[indice];
  if (!original) throw new Error('Pendência não encontrada.');
  pendencias[indice] = {
    id: original.id,
    loja_id: original.loja_id,
    titulo: original.titulo,
    categoria: original.categoria,
    prazo: original.prazo,
    critica: original.critica,
    concluida: true,
  };
  gravar(CHAVE_PENDENCIAS, pendencias);
}

/** Marca a pendência como não concluída. Rejeita se a pendência não existir. */
export async function reabrirPendencia(id: string): Promise<void> {
  const pendencias = lerPendencias();
  const indice = pendencias.findIndex((p) => p.id === id);
  if (indice < 0) throw new Error('Pendência não encontrada.');
  const original = pendencias[indice];
  if (!original) throw new Error('Pendência não encontrada.');
  pendencias[indice] = {
    id: original.id,
    loja_id: original.loja_id,
    titulo: original.titulo,
    categoria: original.categoria,
    prazo: original.prazo,
    critica: original.critica,
    concluida: false,
  };
  gravar(CHAVE_PENDENCIAS, pendencias);
}

/** Exclui a pendência. Id inexistente não faz nada. */
export async function excluirPendencia(id: string): Promise<void> {
  const pendencias = lerPendencias();
  if (!pendencias.some((p) => p.id === id)) return;
  gravar(
    CHAVE_PENDENCIAS,
    pendencias.filter((p) => p.id !== id),
  );
}

/* ---------- funções puras sobre uma lista de lojas ---------- */

export function obterLojasPorUf(lojas: readonly Loja[], uf: string): Loja[] {
  const sigla = uf.trim().toUpperCase();
  return lojas.filter((l) => l.uf === sigla);
}

/** Conta lojas por UF (somente UFs com ao menos uma loja). */
export function contarLojasPorUf(
  lojas: readonly Loja[],
  situacao?: SituacaoLoja,
): Record<string, number> {
  const contagem: Record<string, number> = {};
  for (const loja of lojas) {
    if (situacao && loja.situacao !== situacao) {
      continue;
    }
    contagem[loja.uf] = (contagem[loja.uf] ?? 0) + 1;
  }
  return contagem;
}

/** Lojas em implantação: as que têm `etapa` preenchida (como no protótipo). */
export function obterLojasEmImplantacao(lojas: readonly Loja[]): Loja[] {
  return lojas.filter((l) => Boolean(l.etapa));
}
