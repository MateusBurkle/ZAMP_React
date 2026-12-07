/**
 * Serviço de Demandas: quadros, listas e cartões (leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (como o modo Demonstração do protótipo).
 * No primeiro uso, ou se o armazenamento estiver corrompido, os dados vêm de
 * src/dados/demandas.json (1 quadro fictício com listas e cartões).
 *
 * Fase de back-end: só a implementação deste módulo muda (API / tabelas `quadros`,
 * `listas` e `demandas`). As telas usam apenas as funções exportadas e nunca
 * acessam o armazenamento diretamente.
 * Contrato: docs/contrato_frontend_backend.md (seção "Demandas").
 */

import {
  CORES_ETIQUETA,
  type Comentario,
  type CorEtiqueta,
  type DadosDemanda,
  type Demanda,
  type DemandaInicial,
  type Etiqueta,
  type FiltroDemandas,
  type ItemChecklist,
  type Lista,
  type MinhasTarefas,
  type Quadro,
  type ResumoDemandas,
} from '../tipos/demanda.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';
import { obterProcedimentoPorId } from './procedimentos-servico.ts';
import demandasData from '../dados/demandas.json';

/**
 * Usuário atual. Não há login nesta fase: todos os cartões e comentários são de "Eu".
 * Único lugar a trocar quando houver login (ex.: nome ou e-mail do usuário logado).
 */
export const USUARIO_ATUAL = 'Eu';

/** Valor do filtro de membro para "cartões sem membro". */
export const SEM_MEMBRO = '__sem';

/** Chaves versionadas no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_QUADROS = 'zamp.quadros.v1';
export const CHAVE_LISTAS = 'zamp.listas.v1';
export const CHAVE_DEMANDAS = 'zamp.demandas.v1';

/** Passo entre posições de listas e cartões. */
export const PASSO_POSICAO = 1024;

export const LISTAS_PADRAO = ['A fazer', 'Em andamento', 'Em revisão', 'Concluído'] as const;

/** Etiquetas de um quadro novo (mesmas do protótipo). */
export const ETIQUETAS_PADRAO: ReadonlyArray<Etiqueta> = [
  { id: 'e-urg', nome: 'Urgente', cor: 'magenta' },
  { id: 'e-alta', nome: 'Alta', cor: 'coral' },
  { id: 'e-media', nome: 'Média', cor: 'azul' },
  { id: 'e-baixa', nome: 'Baixa', cor: 'cinza' },
  { id: 'e-bloq', nome: 'Bloqueado', cor: 'roxo' },
];

export const LIMITES_DEMANDA = {
  nomeQuadroMin: 2,
  nomeQuadro: 80,
  nomeLista: 80,
  nomeEtiqueta: 30,
  etiquetasPorQuadro: 30,
  titulo: 200,
  descricao: 5000,
  responsavel: 80,
  responsaveis: 20,
  itemChecklist: 200,
  itensChecklist: 100,
  comentario: 2000,
  comentarios: 500,
} as const;

/** Mensagem de erro por campo. Objeto vazio = dados válidos. */
export type ErrosValidacaoDemanda = Partial<Record<string, string>>;

/** Erro lançado quando os dados de quadro, lista, etiqueta, cartão ou comentário são inválidos. */
export class ErroValidacaoDemanda extends Error {
  readonly campos: ErrosValidacaoDemanda;

  constructor(campos: ErrosValidacaoDemanda) {
    super('Os dados da demanda não são válidos.');
    this.name = 'ErroValidacaoDemanda';
    this.campos = campos;
  }
}

/* ---------- datas ---------- */

const pad2 = (n: number): string => String(n).padStart(2, '0');

function isoDe(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** Data de hoje (AAAA-MM-DD, horário local). */
export function hojeISO(): string {
  return isoDe(new Date());
}

/** Soma dias a uma data AAAA-MM-DD. */
export function somarDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split('-').map(Number);
  return isoDe(new Date(a ?? 1970, (m ?? 1) - 1, (d ?? 1) + dias));
}

function ehDataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

/* ---------- armazenamento ---------- */

type Base = { quadros: Quadro[]; listas: Lista[]; cartoes: Demanda[] };

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function ehListaDeQuadros(v: unknown): v is Quadro[] {
  return (
    Array.isArray(v) &&
    v.every(
      (q) =>
        ehObjeto(q) &&
        typeof q.id === 'string' &&
        typeof q.nome === 'string' &&
        Array.isArray(q.etiquetas),
    )
  );
}

function ehListaDeListas(v: unknown): v is Lista[] {
  return (
    Array.isArray(v) &&
    v.every(
      (l) =>
        ehObjeto(l) &&
        typeof l.id === 'string' &&
        typeof l.quadro_id === 'string' &&
        typeof l.nome === 'string' &&
        typeof l.posicao === 'number',
    )
  );
}

function ehListaDeCartoes(v: unknown): v is Demanda[] {
  return (
    Array.isArray(v) &&
    v.every(
      (c) =>
        ehObjeto(c) &&
        typeof c.id === 'string' &&
        typeof c.quadro_id === 'string' &&
        typeof c.lista_id === 'string' &&
        typeof c.posicao === 'number' &&
        typeof c.titulo === 'string' &&
        Array.isArray(c.etiquetas) &&
        Array.isArray(c.responsaveis) &&
        Array.isArray(c.checklist) &&
        Array.isArray(c.comentarios),
    )
  );
}

function copiarCartao(c: Demanda): Demanda {
  return {
    ...c,
    etiquetas: [...c.etiquetas],
    responsaveis: [...c.responsaveis],
    checklist: c.checklist.map((i) => ({ ...i })),
    comentarios: c.comentarios.map((x) => ({ ...x })),
  };
}

function copiarQuadro(q: Quadro): Quadro {
  return { ...q, etiquetas: q.etiquetas.map((e) => ({ ...e })) };
}

/** Dados fictícios iniciais; os prazos em dias viram datas a partir de hoje. */
function dadosIniciais(): Base {
  const origem = demandasData as unknown as {
    quadros: Quadro[];
    listas: Lista[];
    cartoes: DemandaInicial[];
  };
  const hoje = hojeISO();
  return {
    quadros: origem.quadros.map(copiarQuadro),
    listas: origem.listas.map((l) => ({ ...l })),
    cartoes: origem.cartoes.map(({ prazo_em_dias, ...resto }) =>
      copiarCartao({
        ...resto,
        prazo: prazo_em_dias === null ? null : somarDias(hoje, prazo_em_dias),
      }),
    ),
  };
}

function gravar(chave: string, valor: unknown): void {
  if (!gravarJson(chave, valor)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

/**
 * Lê quadros, listas e cartões gravados. Se qualquer uma das três chaves estiver
 * ausente ou corrompida, grava a carga inicial fictícia nas três (primeiro uso).
 * Listas vazias gravadas são respeitadas.
 */
function lerBase(): Base {
  const quadros = lerJson(CHAVE_QUADROS);
  const listas = lerJson(CHAVE_LISTAS);
  const cartoes = lerJson(CHAVE_DEMANDAS);
  if (ehListaDeQuadros(quadros) && ehListaDeListas(listas) && ehListaDeCartoes(cartoes)) {
    return {
      quadros: quadros.map(copiarQuadro),
      listas: listas.map((l) => ({ ...l })),
      cartoes: cartoes.map(copiarCartao),
    };
  }
  const inicial = dadosIniciais();
  gravar(CHAVE_QUADROS, inicial.quadros);
  gravar(CHAVE_LISTAS, inicial.listas);
  gravar(CHAVE_DEMANDAS, inicial.cartoes);
  return inicial;
}

function gerarId(existentes: ReadonlySet<string>): string {
  let id: string;
  do {
    // randomUUID só existe em contexto seguro (https ou localhost).
    id =
      globalThis.crypto?.randomUUID?.() ??
      `dem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  } while (existentes.has(id));
  return id;
}

const agora = (): string => new Date().toISOString();

/* ---------- posição ---------- */

/**
 * Posição para inserir um item no índice dado de uma lista ordenada que NÃO contém o item
 * (mesma regra do protótipo): entre os vizinhos, ou ±1024 nas pontas.
 */
export function posicaoEntre(irmaos: ReadonlyArray<{ posicao: number }>, indice: number): number {
  const i = Math.max(0, Math.min(indice, irmaos.length));
  const antes = irmaos[i - 1];
  const depois = irmaos[i];
  if (antes && depois) return (antes.posicao + depois.posicao) / 2;
  if (antes) return antes.posicao + PASSO_POSICAO;
  if (depois) return depois.posicao - PASSO_POSICAO;
  return PASSO_POSICAO;
}

/** Insere o item no índice e, se as posições ficarem coladas demais, renumera todos. */
function reposicionar<T extends { posicao: number }>(irmaos: T[], item: T, indice: number): void {
  item.posicao = posicaoEntre(irmaos, indice);
  const ordem = [...irmaos, item].sort((a, b) => a.posicao - b.posicao);
  const colado = ordem.some((x, i) => i > 0 && x.posicao - (ordem[i - 1]?.posicao ?? 0) < 1e-6);
  if (colado) ordem.forEach((x, i) => (x.posicao = (i + 1) * PASSO_POSICAO));
}

const porPosicao = (a: { posicao: number }, b: { posicao: number }): number =>
  a.posicao - b.posicao;

/* ---------- normalização e validação ---------- */

function aparar(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function ehCor(v: unknown): v is CorEtiqueta {
  return typeof v === 'string' && (CORES_ETIQUETA as readonly string[]).includes(v);
}

/** Valida o nome de um quadro (mínimo 2 e máximo 80 caracteres). */
export function validarNomeQuadro(nome: string): ErrosValidacaoDemanda {
  const n = aparar(nome);
  if (n.length < LIMITES_DEMANDA.nomeQuadroMin) {
    return { nome: `Dê um nome ao quadro (mínimo ${LIMITES_DEMANDA.nomeQuadroMin} caracteres).` };
  }
  if (n.length > LIMITES_DEMANDA.nomeQuadro) {
    return { nome: `Use no máximo ${LIMITES_DEMANDA.nomeQuadro} caracteres.` };
  }
  return {};
}

/** Valida o nome de uma lista (obrigatório, até 80 caracteres). */
export function validarNomeLista(nome: string): ErrosValidacaoDemanda {
  const n = aparar(nome);
  if (!n) return { nome: 'Informe o nome da lista.' };
  if (n.length > LIMITES_DEMANDA.nomeLista) {
    return { nome: `Use no máximo ${LIMITES_DEMANDA.nomeLista} caracteres.` };
  }
  return {};
}

/** Valida uma etiqueta nova (nome até 30 e uma das 8 cores). */
export function validarEtiqueta(nome: string, cor: string): ErrosValidacaoDemanda {
  const erros: ErrosValidacaoDemanda = {};
  const n = aparar(nome);
  if (!n) erros.nome = 'Informe o nome da etiqueta.';
  else if (n.length > LIMITES_DEMANDA.nomeEtiqueta) {
    erros.nome = `Use no máximo ${LIMITES_DEMANDA.nomeEtiqueta} caracteres.`;
  }
  if (!ehCor(cor)) erros.cor = 'Escolha uma das cores disponíveis.';
  return erros;
}

/** Apara textos, remove itens e membros vazios ou repetidos e normaliza o prazo. */
function normalizarDados(dados: DadosDemanda): DadosDemanda {
  const vistos = new Set<string>();
  const responsaveis: string[] = [];
  for (const r of Array.isArray(dados.responsaveis) ? dados.responsaveis : []) {
    const nome = aparar(r);
    if (nome && !vistos.has(nome.toLowerCase())) {
      vistos.add(nome.toLowerCase());
      responsaveis.push(nome);
    }
  }
  const prazo = aparar(dados.prazo);
  const ref = aparar(dados.procedimento_ref);
  return {
    titulo: aparar(dados.titulo),
    descricao: aparar(dados.descricao),
    etiquetas: Array.isArray(dados.etiquetas) ? [...new Set(dados.etiquetas)] : [],
    responsaveis,
    prazo: prazo || null,
    concluida: dados.concluida,
    checklist: (Array.isArray(dados.checklist) ? dados.checklist : []).map((i) => ({
      texto: aparar(i?.texto),
      feito: i?.feito,
    })),
    procedimento_ref: ref || null,
  };
}

/**
 * Valida os dados editáveis de um cartão (após aparar os textos).
 * `etiquetasDoQuadro` (opcional) confere se as etiquetas pertencem ao quadro.
 * Retorna a mensagem de cada campo inválido; vazio = válido.
 */
export function validarDemanda(
  dados: DadosDemanda,
  etiquetasDoQuadro?: ReadonlyArray<Etiqueta>,
): ErrosValidacaoDemanda {
  const d = normalizarDados(dados);
  const erros: ErrosValidacaoDemanda = {};

  if (!d.titulo) erros.titulo = 'Informe o título do cartão.';
  else if (d.titulo.length > LIMITES_DEMANDA.titulo) {
    erros.titulo = `Use no máximo ${LIMITES_DEMANDA.titulo} caracteres.`;
  }
  if (d.descricao.length > LIMITES_DEMANDA.descricao) {
    erros.descricao = `Use no máximo ${LIMITES_DEMANDA.descricao} caracteres.`;
  }
  if (d.prazo !== null && !ehDataValida(d.prazo)) {
    erros.prazo = 'Use uma data válida no formato AAAA-MM-DD.';
  }
  if (typeof d.concluida !== 'boolean') erros.concluida = 'Valor inválido.';

  if (d.responsaveis.length > LIMITES_DEMANDA.responsaveis) {
    erros.responsaveis = `Use no máximo ${LIMITES_DEMANDA.responsaveis} membros.`;
  } else if (d.responsaveis.some((r) => r.length > LIMITES_DEMANDA.responsavel)) {
    erros.responsaveis = `Cada membro deve ter no máximo ${LIMITES_DEMANDA.responsavel} caracteres.`;
  }

  if (d.checklist.length > LIMITES_DEMANDA.itensChecklist) {
    erros.checklist = `Use no máximo ${LIMITES_DEMANDA.itensChecklist} itens.`;
  } else if (d.checklist.some((i) => !i.texto)) {
    erros.checklist = 'Informe o texto de cada item.';
  } else if (d.checklist.some((i) => i.texto.length > LIMITES_DEMANDA.itemChecklist)) {
    erros.checklist = `Cada item deve ter no máximo ${LIMITES_DEMANDA.itemChecklist} caracteres.`;
  } else if (d.checklist.some((i) => typeof i.feito !== 'boolean')) {
    erros.checklist = 'Item da checklist inválido.';
  }

  if (etiquetasDoQuadro && d.etiquetas.some((id) => !etiquetasDoQuadro.some((e) => e.id === id))) {
    erros.etiquetas = 'Etiqueta inexistente neste quadro.';
  }

  if (d.procedimento_ref !== null && !obterProcedimentoPorId(d.procedimento_ref)) {
    erros.procedimento_ref = 'Procedimento não encontrado.';
  }

  return erros;
}

function falharSe(erros: ErrosValidacaoDemanda): void {
  if (Object.keys(erros).length > 0) throw new ErroValidacaoDemanda(erros);
}

/* ---------- busca em memória ---------- */

function acharQuadro(base: Base, id: string): Quadro {
  const q = base.quadros.find((x) => x.id === id);
  if (!q) throw new Error('Quadro não encontrado.');
  return q;
}

function acharLista(base: Base, id: string): Lista {
  const l = base.listas.find((x) => x.id === id);
  if (!l) throw new Error('Lista não encontrada.');
  return l;
}

function acharCartao(base: Base, id: string): Demanda {
  const c = base.cartoes.find((x) => x.id === id);
  if (!c) throw new Error('Cartão não encontrado.');
  return c;
}

function cartoesAtivosDaLista(base: Base, listaId: string): Demanda[] {
  return base.cartoes.filter((c) => c.lista_id === listaId && !c.arquivada).sort(porPosicao);
}

function listasAtivasDoQuadro(base: Base, quadroId: string): Lista[] {
  return base.listas.filter((l) => l.quadro_id === quadroId && !l.arquivada).sort(porPosicao);
}

/* ---------- quadros ---------- */

/** Quadros não arquivados, do mais antigo para o mais novo. */
export async function listarQuadros(): Promise<Quadro[]> {
  return lerBase()
    .quadros.filter((q) => !q.arquivado)
    .sort((a, b) => a.criado_em.localeCompare(b.criado_em));
}

export async function obterQuadro(id: string): Promise<Quadro | undefined> {
  return lerBase().quadros.find((q) => q.id === id);
}

/** Cria o quadro com as 4 listas e as 5 etiquetas padrão. Rejeita com ErroValidacaoDemanda. */
export async function criarQuadro(nome: string): Promise<Quadro> {
  falharSe(validarNomeQuadro(nome));
  const base = lerBase();
  const quadro: Quadro = {
    id: gerarId(new Set(base.quadros.map((q) => q.id))),
    nome: aparar(nome),
    etiquetas: ETIQUETAS_PADRAO.map((e) => ({ ...e })),
    arquivado: false,
    criado_por: USUARIO_ATUAL,
    criado_em: agora(),
  };
  const ids = new Set(base.listas.map((l) => l.id));
  const novas = LISTAS_PADRAO.map((n, i): Lista => {
    const id = gerarId(ids);
    ids.add(id);
    return {
      id,
      quadro_id: quadro.id,
      nome: n,
      posicao: (i + 1) * PASSO_POSICAO,
      arquivada: false,
    };
  });
  gravar(CHAVE_QUADROS, [...base.quadros, quadro]);
  gravar(CHAVE_LISTAS, [...base.listas, ...novas]);
  return copiarQuadro(quadro);
}

export async function renomearQuadro(id: string, nome: string): Promise<Quadro> {
  falharSe(validarNomeQuadro(nome));
  const base = lerBase();
  const quadro = acharQuadro(base, id);
  quadro.nome = aparar(nome);
  gravar(CHAVE_QUADROS, base.quadros);
  return copiarQuadro(quadro);
}

/** Arquiva o quadro (some das listagens; os dados são mantidos). */
export async function arquivarQuadro(id: string): Promise<void> {
  const base = lerBase();
  acharQuadro(base, id).arquivado = true;
  gravar(CHAVE_QUADROS, base.quadros);
}

/** Exclui o quadro e, em cascata, as listas e os cartões dele. Id inexistente não faz nada. */
export async function excluirQuadro(id: string): Promise<void> {
  const base = lerBase();
  if (!base.quadros.some((q) => q.id === id)) return;
  gravar(
    CHAVE_DEMANDAS,
    base.cartoes.filter((c) => c.quadro_id !== id),
  );
  gravar(
    CHAVE_LISTAS,
    base.listas.filter((l) => l.quadro_id !== id),
  );
  gravar(
    CHAVE_QUADROS,
    base.quadros.filter((q) => q.id !== id),
  );
}

/* ---------- etiquetas ---------- */

/** Cria uma etiqueta no quadro (nome até 30, uma das 8 cores). Rejeita com ErroValidacaoDemanda. */
export async function criarEtiqueta(
  quadroId: string,
  nome: string,
  cor: string,
): Promise<Etiqueta> {
  const erros = validarEtiqueta(nome, cor);
  const base = lerBase();
  const quadro = acharQuadro(base, quadroId);
  const n = aparar(nome);
  if (!erros.nome && quadro.etiquetas.some((e) => e.nome.toLowerCase() === n.toLowerCase())) {
    erros.nome = 'Já existe uma etiqueta com esse nome.';
  }
  if (quadro.etiquetas.length >= LIMITES_DEMANDA.etiquetasPorQuadro) {
    erros.nome = `Use no máximo ${LIMITES_DEMANDA.etiquetasPorQuadro} etiquetas por quadro.`;
  }
  falharSe(erros);
  const etiqueta: Etiqueta = {
    id: gerarId(new Set(quadro.etiquetas.map((e) => e.id))),
    nome: n,
    cor: cor as CorEtiqueta,
  };
  quadro.etiquetas.push(etiqueta);
  gravar(CHAVE_QUADROS, base.quadros);
  return { ...etiqueta };
}

/* ---------- listas ---------- */

/** Listas não arquivadas do quadro, por posição. */
export async function listarListas(quadroId: string): Promise<Lista[]> {
  return listasAtivasDoQuadro(lerBase(), quadroId);
}

/** Cria a lista no fim do quadro. Rejeita com ErroValidacaoDemanda ou se o quadro não existir. */
export async function criarLista(quadroId: string, nome: string): Promise<Lista> {
  falharSe(validarNomeLista(nome));
  const base = lerBase();
  acharQuadro(base, quadroId);
  const ultima = listasAtivasDoQuadro(base, quadroId).at(-1);
  const lista: Lista = {
    id: gerarId(new Set(base.listas.map((l) => l.id))),
    quadro_id: quadroId,
    nome: aparar(nome),
    posicao: (ultima?.posicao ?? 0) + PASSO_POSICAO,
    arquivada: false,
  };
  gravar(CHAVE_LISTAS, [...base.listas, lista]);
  return { ...lista };
}

export async function renomearLista(id: string, nome: string): Promise<Lista> {
  falharSe(validarNomeLista(nome));
  const base = lerBase();
  const lista = acharLista(base, id);
  lista.nome = aparar(nome);
  gravar(CHAVE_LISTAS, base.listas);
  return { ...lista };
}

/** Arquiva a lista. Os cartões dela deixam de aparecer nas consultas. */
export async function arquivarLista(id: string): Promise<void> {
  const base = lerBase();
  acharLista(base, id).arquivada = true;
  gravar(CHAVE_LISTAS, base.listas);
}

/** Exclui a lista e os cartões dela. Id inexistente não faz nada. */
export async function excluirLista(id: string): Promise<void> {
  const base = lerBase();
  if (!base.listas.some((l) => l.id === id)) return;
  gravar(
    CHAVE_DEMANDAS,
    base.cartoes.filter((c) => c.lista_id !== id),
  );
  gravar(
    CHAVE_LISTAS,
    base.listas.filter((l) => l.id !== id),
  );
}

/**
 * Move a lista para o índice dado (0 = primeira) entre as outras listas ativas do quadro.
 * Rejeita se a lista não existir.
 */
export async function reordenarLista(id: string, indice: number): Promise<Lista[]> {
  const base = lerBase();
  const lista = acharLista(base, id);
  const irmas = listasAtivasDoQuadro(base, lista.quadro_id).filter((l) => l.id !== id);
  reposicionar(irmas, lista, indice);
  gravar(CHAVE_LISTAS, base.listas);
  return listasAtivasDoQuadro(base, lista.quadro_id);
}

/* ---------- cartões ---------- */

/**
 * Cartões não arquivados de quadros e listas não arquivados, por posição.
 * Com `quadroId`, só os desse quadro; sem ele, de todos os quadros (Minhas tarefas, Calendário).
 */
export async function listarCartoes(quadroId?: string): Promise<Demanda[]> {
  const base = lerBase();
  const quadrosAtivos = new Set(base.quadros.filter((q) => !q.arquivado).map((q) => q.id));
  const listasAtivas = new Set(base.listas.filter((l) => !l.arquivada).map((l) => l.id));
  return base.cartoes
    .filter(
      (c) =>
        !c.arquivada &&
        quadrosAtivos.has(c.quadro_id) &&
        listasAtivas.has(c.lista_id) &&
        (quadroId === undefined || c.quadro_id === quadroId),
    )
    .sort(porPosicao);
}

export async function obterCartao(id: string): Promise<Demanda | undefined> {
  const c = lerBase().cartoes.find((x) => x.id === id);
  return c ? copiarCartao(c) : undefined;
}

/** Cria o cartão no fim da lista. Rejeita com ErroValidacaoDemanda ou se a lista não existir. */
export async function criarCartao(listaId: string, titulo: string): Promise<Demanda> {
  const base = lerBase();
  const lista = acharLista(base, listaId);
  const t = aparar(titulo);
  if (!t) throw new ErroValidacaoDemanda({ titulo: 'Informe o título do cartão.' });
  if (t.length > LIMITES_DEMANDA.titulo) {
    throw new ErroValidacaoDemanda({
      titulo: `Use no máximo ${LIMITES_DEMANDA.titulo} caracteres.`,
    });
  }
  const ultimo = cartoesAtivosDaLista(base, listaId).at(-1);
  const instante = agora();
  const cartao: Demanda = {
    id: gerarId(new Set(base.cartoes.map((c) => c.id))),
    quadro_id: lista.quadro_id,
    lista_id: listaId,
    posicao: (ultimo?.posicao ?? 0) + PASSO_POSICAO,
    titulo: t,
    descricao: '',
    etiquetas: [],
    responsaveis: [],
    prazo: null,
    concluida: false,
    checklist: [],
    comentarios: [],
    procedimento_ref: null,
    arquivada: false,
    criado_por: USUARIO_ATUAL,
    criado_em: instante,
    atualizado_em: instante,
  };
  gravar(CHAVE_DEMANDAS, [...base.cartoes, cartao]);
  return copiarCartao(cartao);
}

/**
 * Altera os campos informados do cartão (os demais ficam como estão) e atualiza `atualizado_em`.
 * Rejeita se o cartão não existir ou com ErroValidacaoDemanda.
 */
export async function atualizarCartao(
  id: string,
  alteracoes: Partial<DadosDemanda>,
): Promise<Demanda> {
  const base = lerBase();
  const cartao = acharCartao(base, id);
  const quadro = acharQuadro(base, cartao.quadro_id);
  const juntos: DadosDemanda = {
    titulo: cartao.titulo,
    descricao: cartao.descricao,
    etiquetas: cartao.etiquetas,
    responsaveis: cartao.responsaveis,
    prazo: cartao.prazo,
    concluida: cartao.concluida,
    checklist: cartao.checklist,
    procedimento_ref: cartao.procedimento_ref,
    ...alteracoes,
  };
  falharSe(validarDemanda(juntos, quadro.etiquetas));
  Object.assign(cartao, normalizarDados(juntos), { atualizado_em: agora() });
  gravar(CHAVE_DEMANDAS, base.cartoes);
  return copiarCartao(cartao);
}

/**
 * Move o cartão para a lista e para o índice dado entre os cartões ativos dessa lista
 * (sem contar o próprio cartão). Sem índice, vai para o fim. Funciona entre listas e quadros.
 */
export async function moverCartao(id: string, listaId: string, indice?: number): Promise<Demanda> {
  const base = lerBase();
  const cartao = acharCartao(base, id);
  const destino = acharLista(base, listaId);
  if (destino.arquivada) throw new Error('A lista de destino está arquivada.');
  const irmaos = cartoesAtivosDaLista(base, listaId).filter((c) => c.id !== id);
  cartao.lista_id = listaId;
  cartao.quadro_id = destino.quadro_id;
  reposicionar(irmaos, cartao, indice ?? irmaos.length);
  cartao.atualizado_em = agora();
  gravar(CHAVE_DEMANDAS, base.cartoes);
  return copiarCartao(cartao);
}

export async function concluirCartao(id: string): Promise<Demanda> {
  return atualizarCartao(id, { concluida: true });
}

export async function reabrirCartao(id: string): Promise<Demanda> {
  return atualizarCartao(id, { concluida: false });
}

/** Arquiva o cartão (some das consultas; os dados são mantidos). */
export async function arquivarCartao(id: string): Promise<void> {
  const base = lerBase();
  const cartao = acharCartao(base, id);
  cartao.arquivada = true;
  cartao.atualizado_em = agora();
  gravar(CHAVE_DEMANDAS, base.cartoes);
}

/** Exclui o cartão (sem restrição de usuário nesta fase). Id inexistente não faz nada. */
export async function excluirCartao(id: string): Promise<void> {
  const base = lerBase();
  if (!base.cartoes.some((c) => c.id === id)) return;
  gravar(
    CHAVE_DEMANDAS,
    base.cartoes.filter((c) => c.id !== id),
  );
}

/* ---------- checklist, comentários e membros ---------- */

export async function adicionarItemChecklist(id: string, texto: string): Promise<Demanda> {
  const cartao = await obterCartaoOuFalhar(id);
  return atualizarCartao(id, { checklist: [...cartao.checklist, { texto, feito: false }] });
}

/** Altera o texto e/ou o estado do item (índice a partir de 0). */
export async function atualizarItemChecklist(
  id: string,
  indice: number,
  alteracoes: Partial<ItemChecklist>,
): Promise<Demanda> {
  const cartao = await obterCartaoOuFalhar(id);
  if (!cartao.checklist[indice]) throw new Error('Item da checklist não encontrado.');
  return atualizarCartao(id, {
    checklist: cartao.checklist.map((item, i) =>
      i === indice ? { ...item, ...alteracoes } : item,
    ),
  });
}

export async function removerItemChecklist(id: string, indice: number): Promise<Demanda> {
  const cartao = await obterCartaoOuFalhar(id);
  if (!cartao.checklist[indice]) throw new Error('Item da checklist não encontrado.');
  return atualizarCartao(id, { checklist: cartao.checklist.filter((_, i) => i !== indice) });
}

/** Adiciona um comentário do usuário atual, com a data e hora de agora. */
export async function adicionarComentario(id: string, texto: string): Promise<Demanda> {
  const t = aparar(texto);
  const erros: ErrosValidacaoDemanda = {};
  if (!t) erros.texto = 'Escreva o comentário.';
  else if (t.length > LIMITES_DEMANDA.comentario) {
    erros.texto = `Use no máximo ${LIMITES_DEMANDA.comentario} caracteres.`;
  }
  falharSe(erros);
  const base = lerBase();
  const cartao = acharCartao(base, id);
  if (cartao.comentarios.length >= LIMITES_DEMANDA.comentarios) {
    throw new ErroValidacaoDemanda({
      texto: `Use no máximo ${LIMITES_DEMANDA.comentarios} comentários por cartão.`,
    });
  }
  const comentario: Comentario = { autor: USUARIO_ATUAL, em: agora(), texto: t };
  cartao.comentarios.push(comentario);
  cartao.atualizado_em = comentario.em;
  gravar(CHAVE_DEMANDAS, base.cartoes);
  return copiarCartao(cartao);
}

/** Adiciona um membro (nome ou e-mail). Repetido (sem diferenciar maiúsculas) é ignorado. */
export async function adicionarResponsavel(id: string, nome: string): Promise<Demanda> {
  const cartao = await obterCartaoOuFalhar(id);
  return atualizarCartao(id, { responsaveis: [...cartao.responsaveis, nome] });
}

export async function removerResponsavel(id: string, nome: string): Promise<Demanda> {
  const cartao = await obterCartaoOuFalhar(id);
  const alvo = nome.trim().toLowerCase();
  return atualizarCartao(id, {
    responsaveis: cartao.responsaveis.filter((r) => r.trim().toLowerCase() !== alvo),
  });
}

/** Atribui o cartão ao usuário atual ("Eu"). */
export async function atribuirAMim(id: string): Promise<Demanda> {
  return adicionarResponsavel(id, USUARIO_ATUAL);
}

async function obterCartaoOuFalhar(id: string): Promise<Demanda> {
  const cartao = await obterCartao(id);
  if (!cartao) throw new Error('Cartão não encontrado.');
  return cartao;
}

/* ---------- consultas das visões (funções puras sobre uma lista de cartões) ---------- */

/** O cartão está atrasado: não concluído e com prazo anterior a hoje. */
export function estaAtrasado(cartao: Demanda, hoje: string = hojeISO()): boolean {
  return !cartao.concluida && cartao.prazo !== null && cartao.prazo < hoje;
}

/** O cartão tem o usuário atual como membro (sem diferenciar maiúsculas). */
export function ehMeu(cartao: Demanda): boolean {
  return cartao.responsaveis.some((r) => r.trim().toLowerCase() === USUARIO_ATUAL.toLowerCase());
}

/** Aplica texto (título e descrição), etiqueta, membro e situação. Filtro vazio devolve tudo. */
export function filtrarCartoes(
  cartoes: readonly Demanda[],
  filtro: FiltroDemandas = {},
  hoje: string = hojeISO(),
): Demanda[] {
  const texto = (filtro.texto ?? '').trim().toLowerCase();
  const membro = (filtro.membro ?? '').trim().toLowerCase();
  return cartoes.filter(
    (c) =>
      (!filtro.situacao ||
        (filtro.situacao === 'concluidas'
          ? c.concluida
          : filtro.situacao === 'abertas'
            ? !c.concluida
            : estaAtrasado(c, hoje))) &&
      (!texto || `${c.titulo} ${c.descricao}`.toLowerCase().includes(texto)) &&
      (!filtro.etiqueta || c.etiquetas.includes(filtro.etiqueta)) &&
      (!membro ||
        (membro === SEM_MEMBRO
          ? c.responsaveis.length === 0
          : c.responsaveis.some((r) => r.toLowerCase() === membro))),
  );
}

/** Visão Quadro: cartões da lista, por posição. */
export function cartoesDaLista(cartoes: readonly Demanda[], listaId: string): Demanda[] {
  return cartoes.filter((c) => c.lista_id === listaId).sort(porPosicao);
}

/** Visão Quadro: cartões agrupados pelo id da lista (cada grupo por posição). */
export function agruparPorLista(
  cartoes: readonly Demanda[],
  listas: readonly Lista[],
): Record<string, Demanda[]> {
  return Object.fromEntries(listas.map((l) => [l.id, cartoesDaLista(cartoes, l.id)]));
}

/** Total, em aberto e atrasados (indicadores do topo do quadro). */
export function resumirCartoes(
  cartoes: readonly Demanda[],
  hoje: string = hojeISO(),
): ResumoDemandas {
  return {
    total: cartoes.length,
    abertos: cartoes.filter((c) => !c.concluida).length,
    atrasados: cartoes.filter((c) => estaAtrasado(c, hoje)).length,
  };
}

/** Nomes de membros de todos os cartões, sem repetição, em ordem alfabética (pt-BR). */
export function listarMembros(cartoes: readonly Demanda[]): string[] {
  return [...new Set(cartoes.flatMap((c) => c.responsaveis))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
}

const porPrazo = (a: Demanda, b: Demanda): number =>
  (a.prazo ?? '9999').localeCompare(b.prazo ?? '9999') || a.posicao - b.posicao;

/**
 * Visão Minhas tarefas: cartões do usuário atual agrupados em Atrasados, Hoje,
 * Próximos 7 dias, Depois, Sem prazo e Concluídos (cada grupo por prazo).
 * Passe os cartões de todos os quadros (`listarCartoes()` sem argumento).
 */
export function agruparMinhasTarefas(
  cartoes: readonly Demanda[],
  filtro: FiltroDemandas = {},
  hoje: string = hojeISO(),
): MinhasTarefas {
  const limite = somarDias(hoje, 7);
  const meus = filtrarCartoes(cartoes.filter(ehMeu), filtro, hoje);
  const abertos = meus.filter((c) => !c.concluida);
  return {
    atrasados: abertos.filter((c) => c.prazo !== null && c.prazo < hoje).sort(porPrazo),
    hoje: abertos.filter((c) => c.prazo === hoje).sort(porPrazo),
    proximos7Dias: abertos
      .filter((c) => c.prazo !== null && c.prazo > hoje && c.prazo <= limite)
      .sort(porPrazo),
    depois: abertos.filter((c) => c.prazo !== null && c.prazo > limite).sort(porPrazo),
    semPrazo: abertos.filter((c) => c.prazo === null).sort(porPosicao),
    concluidos: meus.filter((c) => c.concluida).sort(porPrazo),
  };
}

/** Visão Calendário: cartões com prazo agrupados por dia (AAAA-MM-DD). */
export function cartoesPorDia(cartoes: readonly Demanda[]): Record<string, Demanda[]> {
  const dias: Record<string, Demanda[]> = {};
  for (const c of [...cartoes].sort(porPosicao)) {
    if (c.prazo === null) continue;
    (dias[c.prazo] ??= []).push(c);
  }
  return dias;
}

/** Visão Calendário: cartões em aberto sem prazo (não aparecem no calendário). */
export function contarSemPrazoEmAberto(cartoes: readonly Demanda[]): number {
  return cartoes.filter((c) => c.prazo === null && !c.concluida).length;
}
