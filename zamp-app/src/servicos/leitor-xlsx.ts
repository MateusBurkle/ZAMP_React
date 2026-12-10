/**
 * Leitor de .xlsx para a importação de planilha (5.8). Roda só no navegador: o arquivo nunca
 * sai do computador do usuário.
 *
 * Por que um leitor próprio sobre o fflate (descompactação): as bibliotecas avaliadas não servem
 * juntas aos três critérios. SheetJS oficial (cdn.sheetjs.com) está bloqueado no proxy e a versão
 * do npm (0.18.5) tem vulnerabilidades conhecidas; o exceljs 4.4.0 puxa dependências com alertas
 * de segurança (unzipper, uuid); o read-excel-file não informa quais abas estão ocultas. O fflate
 * (0.8.4, sem dependências, sem alertas) é carregado sob demanda (import dinâmico).
 *
 * Privacidade: só as células das colunas da lista branca são lidas. As demais colunas (CNPJ,
 * gerentes, DVR, valores...) nunca viram valor em memória do resultado: o leitor só percorre os
 * elementos das colunas permitidas. Abas ocultas nunca são abertas (só o nome consta do
 * workbook.xml, e é descartado).
 */

import {
  classificarColuna,
  mapearCabecalhos,
  type CelulaBruta,
  type ColunaPermitida,
  type ColunaRelatada,
  type LinhaBruta,
} from '../utilitarios/importacao-planilha.ts';

/** Arquivo aceito: o File escolhido pelo usuário ou seus bytes. */
export type ArquivoXlsx = Blob | ArrayBuffer | Uint8Array;

/** Erro de leitura da planilha, com mensagem em português para exibir ao usuário. */
export class ErroPlanilha extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroPlanilha';
  }
}

export interface PlanilhaLida {
  aba: string;
  /** Linha do Excel onde estão os cabeçalhos */
  linhaCabecalho: number;
  colunasLidas: ColunaPermitida[];
  /** ENDEREÇO e CEP: reconhecidas, mas só serão importadas na 5.8b */
  colunasEmBreve: string[];
  /** Só o nome do cabeçalho e o motivo; os valores nunca são lidos */
  colunasIgnoradas: ColunaRelatada[];
  obrigatoriasAusentes: ColunaPermitida[];
  linhas: LinhaBruta[];
  /** Linhas sem nenhum valor nas colunas lidas (contam como ignoradas) */
  linhasVazias: number;
}

const TAMANHO_MAXIMO_ARQUIVO = 30 * 1024 * 1024;
const MAXIMO_LINHAS = 20_000;
const LINHAS_PROCURA_CABECALHO = 30;
const TAMANHO_MAXIMO_TEXTO = 500;
const NS_RELACOES = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

async function bytesDe(arquivo: ArquivoXlsx): Promise<Uint8Array> {
  if (arquivo instanceof Uint8Array) return arquivo;
  if (arquivo instanceof ArrayBuffer) return new Uint8Array(arquivo);
  if (typeof arquivo.arrayBuffer === 'function') return new Uint8Array(await arquivo.arrayBuffer());
  return new Promise<Uint8Array>((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(new Uint8Array(leitor.result as ArrayBuffer));
    leitor.onerror = () => reject(new ErroPlanilha('Não foi possível ler o arquivo.'));
    leitor.readAsArrayBuffer(arquivo);
  });
}

async function abrirZip(
  arquivo: ArquivoXlsx,
  aceitar: (nome: string) => boolean,
): Promise<Record<string, Uint8Array>> {
  const bytes = await bytesDe(arquivo);
  if (bytes.byteLength > TAMANHO_MAXIMO_ARQUIVO) {
    throw new ErroPlanilha('O arquivo é grande demais (máximo de 30 MB).');
  }
  const { unzipSync } = await import('fflate');
  try {
    return unzipSync(bytes, { filter: (f) => aceitar(f.name) });
  } catch {
    throw new ErroPlanilha('O arquivo não é uma planilha .xlsx válida.');
  }
}

function lerXml(partes: Record<string, Uint8Array>, nome: string): Document | undefined {
  const dados = partes[nome];
  if (!dados) return undefined;
  const doc = new DOMParser().parseFromString(new TextDecoder('utf-8').decode(dados), 'text/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new ErroPlanilha('O arquivo está corrompido ou não é uma planilha .xlsx válida.');
  }
  return doc;
}

const todos = (raiz: Document | Element, nome: string): Element[] =>
  Array.from(raiz.getElementsByTagNameNS('*', nome));

interface InfoAba {
  nome: string;
  visivel: boolean;
  caminho: string;
}

interface Estrutura {
  abas: InfoAba[];
  data1904: boolean;
}

const ARQUIVOS_ESTRUTURA = new Set(['xl/workbook.xml', 'xl/_rels/workbook.xml.rels']);

async function lerEstrutura(arquivo: ArquivoXlsx): Promise<Estrutura> {
  const partes = await abrirZip(arquivo, (n) => ARQUIVOS_ESTRUTURA.has(n));
  const livro = lerXml(partes, 'xl/workbook.xml');
  const relacoes = lerXml(partes, 'xl/_rels/workbook.xml.rels');
  if (!livro || !relacoes) throw new ErroPlanilha('O arquivo não é uma planilha .xlsx válida.');
  const alvos = new Map<string, string>();
  for (const r of todos(relacoes, 'Relationship')) {
    const id = r.getAttribute('Id');
    const alvo = r.getAttribute('Target');
    if (id && alvo) alvos.set(id, alvo.startsWith('/') ? alvo.slice(1) : `xl/${alvo}`);
  }
  const abas: InfoAba[] = [];
  for (const s of todos(livro, 'sheet')) {
    const nome = s.getAttribute('name');
    const id = s.getAttributeNS(NS_RELACOES, 'id') ?? s.getAttribute('r:id');
    const caminho = id ? alvos.get(id) : undefined;
    if (!nome || !caminho) continue;
    const estado = s.getAttribute('state');
    abas.push({ nome, caminho, visivel: estado === null || estado === 'visible' });
  }
  const data1904 = todos(livro, 'workbookPr').some((p) => {
    const v = p.getAttribute('date1904');
    return v === '1' || v === 'true';
  });
  return { abas, data1904 };
}

/** Nomes das abas VISÍVEIS (ocultas e "muito ocultas" nunca aparecem), na ordem do arquivo. */
export async function listarAbasVisiveis(arquivo: ArquivoXlsx): Promise<string[]> {
  const { abas } = await lerEstrutura(arquivo);
  return abas.filter((a) => a.visivel).map((a) => a.nome);
}

/* ---------- células ---------- */

const FORMATOS_DATA_PADRAO = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 51,
  52, 53, 54, 55, 56, 57, 58,
]);

function ehFormatoDeData(codigo: string): boolean {
  const semTextos = codigo.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '');
  return /[dmyhs]/i.test(semTextos) && !/^(general|geral)$/i.test(semTextos.trim());
}

/** Para cada estilo (índice "s" da célula), se o formato é de data. */
function estilosDeData(doc: Document | undefined): boolean[] {
  if (!doc) return [];
  const personalizados = new Map<number, string>();
  for (const f of todos(doc, 'numFmt')) {
    const id = Number(f.getAttribute('numFmtId'));
    const codigo = f.getAttribute('formatCode');
    if (Number.isFinite(id) && codigo) personalizados.set(id, codigo);
  }
  const cellXfs = todos(doc, 'cellXfs')[0];
  if (!cellXfs) return [];
  return Array.from(cellXfs.children).map((xf) => {
    const id = Number(xf.getAttribute('numFmtId'));
    const codigo = personalizados.get(id);
    return codigo ? ehFormatoDeData(codigo) : FORMATOS_DATA_PADRAO.has(id);
  });
}

function indiceDaColuna(ref: string): number {
  const letras = /^[A-Za-z]+/.exec(ref)?.[0].toUpperCase() ?? '';
  let n = 0;
  for (const ch of letras) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function textoDe(el: Element | null | undefined): string {
  if (!el) return '';
  // Ignora o texto fonético (rPh) das strings compartilhadas.
  return todos(el, 't')
    .filter((t) => t.parentElement?.localName !== 'rPh')
    .map((t) => t.textContent ?? '')
    .join('')
    .slice(0, TAMANHO_MAXIMO_TEXTO);
}

function dataDoSerial(serial: number, data1904: boolean): Date {
  const base = data1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
  return new Date(base + Math.round(serial * 86_400_000));
}

interface ContextoLeitura {
  textosCompartilhados: () => HTMLCollectionOf<Element> | Element[];
  estiloData: boolean[];
  data1904: boolean;
}

const TIPOS_TEXTO = new Set(['s', 'inlineStr', 'str']);

function lerValor(celula: Element, ctx: ContextoLeitura): CelulaBruta {
  const tipo = celula.getAttribute('t');
  const v = todos(celula, 'v')[0]?.textContent ?? '';
  if (tipo === 'inlineStr') return textoDe(todos(celula, 'is')[0]);
  if (tipo === 's') {
    const i = Number(v);
    const si = Number.isInteger(i) ? ctx.textosCompartilhados()[i] : undefined;
    return si ? textoDe(si) : null;
  }
  if (tipo === 'str') return v.slice(0, TAMANHO_MAXIMO_TEXTO);
  if (tipo === 'b') return v === '1';
  if (tipo === 'e') return null;
  if (tipo === 'd') {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? v : d;
  }
  if (v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const estilo = Number(celula.getAttribute('s'));
  return ctx.estiloData[estilo] ? dataDoSerial(n, ctx.data1904) : n;
}

const vazio = (c: CelulaBruta): boolean => c === null || (typeof c === 'string' && c.trim() === '');

/**
 * Lê a aba escolhida (precisa ser VISÍVEL): acha a linha de cabeçalho, mapeia as colunas pela
 * lista branca e devolve só as células dessas colunas.
 */
export async function lerAba(arquivo: ArquivoXlsx, nomeAba: string): Promise<PlanilhaLida> {
  const estrutura = await lerEstrutura(arquivo);
  const aba = estrutura.abas.find((a) => a.nome === nomeAba && a.visivel);
  if (!aba) throw new ErroPlanilha('Aba não encontrada ou oculta.');

  const partes = await abrirZip(
    arquivo,
    (n) => n === aba.caminho || n === 'xl/sharedStrings.xml' || n === 'xl/styles.xml',
  );
  const folha = lerXml(partes, aba.caminho);
  if (!folha) throw new ErroPlanilha('Não foi possível abrir a aba escolhida.');
  const compartilhadas = lerXml(partes, 'xl/sharedStrings.xml');
  const ctx: ContextoLeitura = {
    // Coleção ao vivo: as strings só são extraídas, uma a uma, para as células permitidas.
    textosCompartilhados: () =>
      compartilhadas ? compartilhadas.getElementsByTagNameNS('*', 'si') : [],
    estiloData: estilosDeData(lerXml(partes, 'xl/styles.xml')),
    data1904: estrutura.data1904,
  };

  const linhasXml = todos(folha, 'row');
  if (linhasXml.length > MAXIMO_LINHAS) {
    throw new ErroPlanilha(`A aba tem linhas demais (máximo de ${MAXIMO_LINHAS}).`);
  }
  const numeroDaLinha = (el: Element, posicao: number): number => {
    const r = Number(el.getAttribute('r'));
    return Number.isInteger(r) && r > 0 ? r : posicao + 1;
  };
  const celulasDe = (linha: Element): Array<{ coluna: number; el: Element }> => {
    let proxima = 0;
    return todos(linha, 'c').map((el) => {
      const ref = el.getAttribute('r');
      const coluna = ref ? indiceDaColuna(ref) : proxima;
      proxima = coluna + 1;
      return { coluna, el };
    });
  };

  // 1. Cabeçalho: a primeira linha (entre as primeiras) com ao menos 3 colunas reconhecidas.
  // Nesta etapa só se olha texto de célula para comparar com a lista; nada é guardado.
  let cabecalhos: Map<number, string> | undefined;
  let indiceCabecalho = -1;
  for (let i = 0; i < Math.min(linhasXml.length, LINHAS_PROCURA_CABECALHO); i++) {
    const linha = linhasXml[i];
    if (!linha) continue;
    const textos = new Map<number, string>();
    for (const { coluna, el } of celulasDe(linha)) {
      if (!TIPOS_TEXTO.has(el.getAttribute('t') ?? '')) continue;
      const valor = lerValor(el, ctx);
      if (typeof valor === 'string' && valor.trim() !== '') textos.set(coluna, valor);
    }
    const reconhecidas = [...textos.values()].filter(
      (t) => classificarColuna(t).tipo !== 'ignorada',
    ).length;
    if (reconhecidas >= 3) {
      cabecalhos = textos;
      indiceCabecalho = i;
      break;
    }
  }
  const cabecalhoXml = linhasXml[indiceCabecalho];
  if (!cabecalhos || !cabecalhoXml) {
    throw new ErroPlanilha('Não encontrei a linha de cabeçalho com as colunas da loja nesta aba.');
  }
  const mapa = mapearCabecalhos(cabecalhos);

  // 2. Dados: só as células das colunas permitidas.
  const linhas: LinhaBruta[] = [];
  let linhasVazias = 0;
  for (let i = indiceCabecalho + 1; i < linhasXml.length; i++) {
    const linha = linhasXml[i];
    if (!linha) continue;
    const celulas: LinhaBruta['celulas'] = {};
    let temValor = false;
    for (const { coluna, el } of celulasDe(linha)) {
      const campo = mapa.posicoes.get(coluna);
      if (!campo) continue;
      const valor = lerValor(el, ctx);
      if (vazio(valor)) continue;
      celulas[campo] = valor;
      temValor = true;
    }
    if (temValor) linhas.push({ numeroLinha: numeroDaLinha(linha, i), celulas });
    else linhasVazias++;
  }

  return {
    aba: aba.nome,
    linhaCabecalho: numeroDaLinha(cabecalhoXml, indiceCabecalho),
    colunasLidas: [...mapa.posicoes.values()],
    colunasEmBreve: mapa.emBreve,
    colunasIgnoradas: mapa.ignoradas,
    obrigatoriasAusentes: mapa.obrigatoriasAusentes,
    linhas,
    linhasVazias,
  };
}
