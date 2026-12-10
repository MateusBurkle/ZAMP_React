import { beforeEach, describe, expect, it } from 'vitest';
import { construirXlsxFicticio, type ValorFicticio } from '../utilitarios/xlsx-ficticio-teste.ts';
import { listarChamadosDaLoja } from './chamados-servico.ts';
import { obterChecklistDaLoja } from './checklist-servico.ts';
import {
  ErroPlanilha,
  gerarPrevia,
  gravarImportacao,
  lerAba,
  listarAbasVisiveis,
} from './importacao-servico.ts';
import { criarLoja, listarLojas, obterLojasEmImplantacao } from './lojas-servico.ts';

const HOJE = '2026-12-10';

const CABECALHO = [
  'LOJA',
  'CIDADE',
  'UF',
  'BKN/PLKN/STARN',
  'MARCA',
  'INAUGURAÇÃO',
  'PROJETO',
  'MONTADORA',
  'INAUGURADA?',
  'E-MAIL',
  'IP',
  'ID SITEF',
  'LINK 1',
  'LINK 2',
  'STATUS DOS LINKS',
  'SEPARAÇÃO EQUIPAMENTOS',
  'CELULAR',
  'NOTEBOOK',
  'IMPRESSORA SIMPRESS',
  'Data Chamado E-MAIL',
  'Data Chamado ID SITEF',
  'GERENTE REGIONAL',
  'CNPJ',
  'DVR',
  'CAPEX',
  'HORSE',
  'ENDEREÇO',
  'CEP',
];

const SENSIVEIS = {
  'GERENTE REGIONAL': 'Pessoa Ficticia Zeta',
  CNPJ: 'CNPJ-FICTICIO-000111',
  DVR: 'senha-ficticia-xyz',
  CAPEX: 'R$ 987.654,32 FICTICIO',
  HORSE: 'cavalo-ficticio',
};

function linha(valores: Record<string, ValorFicticio>): ValorFicticio[] {
  const todos = { ...SENSIVEIS, ...valores };
  return CABECALHO.map((c) => todos[c as keyof typeof todos] ?? null);
}

const LOJA_A = linha({
  LOJA: 'Loja Ficticia Alfa',
  CIDADE: 'Cidade Alfa',
  UF: 'sp',
  'BKN/PLKN/STARN': 101,
  MARCA: 'bkb',
  INAUGURAÇÃO: new Date(Date.UTC(2027, 2, 15)),
  PROJETO: 'ABERTURAS',
  MONTADORA: ' montadora fict ',
  'INAUGURADA?': null,
  'E-MAIL': 'RITM0010001',
  IP: '10.99.99.99',
  'ID SITEF': '9999-ID-FICT',
  'LINK 1': 'PENDENTE',
  CELULAR: 'NÃO NECESSÁRIO',
  NOTEBOOK: 'SC0020002',
  'Data Chamado E-MAIL': '05/12/2026',
  ENDEREÇO: '  Rua   Ficticia Alfa, 123 ',
  CEP: '01310100',
});

const LOJA_B = linha({
  LOJA: 'Loja Ficticia Beta',
  CIDADE: 'Cidade Beta',
  UF: 'RJ',
  'BKN/PLKN/STARN': '0202',
  MARCA: 'SBUX',
  INAUGURAÇÃO: '2026-11-20',
  PROJETO: 'REFM',
  'INAUGURADA?': '✔',
  ENDEREÇO: 'Avenida Ficticia Beta, 45',
  CEP: '1234',
});

let arquivo: Uint8Array;

beforeEach(() => {
  window.localStorage.clear();
  arquivo = construirXlsxFicticio([
    { nome: 'DADOS FICTICIOS', linhas: [['Titulo ficticio'], CABECALHO, LOJA_A, LOJA_B] },
    { nome: 'ABA OCULTA', estado: 'hidden', linhas: [CABECALHO, LOJA_A] },
    { nome: 'ABA MUITO OCULTA', estado: 'veryHidden', linhas: [CABECALHO, LOJA_B] },
  ]);
});

describe('importacao-servico: leitura do .xlsx', () => {
  it('lista só as abas visíveis', async () => {
    expect(await listarAbasVisiveis(arquivo)).toEqual(['DADOS FICTICIOS']);
  });

  it('não lê aba oculta', async () => {
    await expect(lerAba(arquivo, 'ABA OCULTA')).rejects.toBeInstanceOf(ErroPlanilha);
    await expect(lerAba(arquivo, 'ABA MUITO OCULTA')).rejects.toBeInstanceOf(ErroPlanilha);
  });

  it('rejeita arquivo que não é xlsx', async () => {
    await expect(listarAbasVisiveis(new Uint8Array([1, 2, 3]))).rejects.toBeInstanceOf(
      ErroPlanilha,
    );
  });

  it('acha o cabeçalho, lê só a lista branca e relata as demais colunas só pelo nome', async () => {
    const p = await lerAba(arquivo, 'DADOS FICTICIOS');
    expect(p.linhaCabecalho).toBe(2);
    expect(p.linhas).toHaveLength(2);
    expect(p.colunasLidas).toEqual(expect.arrayContaining(['endereco', 'cep']));
    expect(p.linhas[0]?.celulas.endereco).toBe('  Rua   Ficticia Alfa, 123 ');
    const ignoradas = Object.fromEntries(p.colunasIgnoradas.map((c) => [c.nome, c.categoria]));
    expect(ignoradas).toEqual({
      'GERENTE REGIONAL': 'dados_pessoais',
      CNPJ: 'fiscais',
      DVR: 'credenciais',
      CAPEX: 'valores_financeiros',
      HORSE: 'outros',
    });
    expect(p.obrigatoriasAusentes).toEqual([]);
    expect(p.linhas[0]?.celulas.uf).toBe('sp');
    expect(p.linhas[0]?.celulas.inauguracao).toBeInstanceOf(Date);
  });

  it('valores de colunas sensíveis ou fora da lista não aparecem em nenhum resultado', async () => {
    const p = await lerAba(arquivo, 'DADOS FICTICIOS');
    const previa = await gerarPrevia(p, HOJE);
    const gravacao = await gravarImportacao(previa, { hoje: HOJE });
    const tudo = JSON.stringify([p, previa, gravacao]);
    for (const valor of Object.values(SENSIVEIS)) expect(tudo).not.toContain(valor);
    // Nem os valores de IP, ID SiTef: viram só situação
    expect(JSON.stringify(previa)).not.toContain('10.99.99.99');
    expect(JSON.stringify(previa)).not.toContain('9999-ID-FICT');
    const lojas = JSON.stringify(await listarLojas());
    for (const valor of Object.values(SENSIVEIS)) expect(lojas).not.toContain(valor);
  });
});

describe('importacao-servico: ENDEREÇO e CEP', () => {
  it('lê ENDEREÇO e CEP: aparam o texto e formatam o CEP; loja nova grava os dois', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    expect(previa.linhas[0]?.dados).toMatchObject({
      endereco: 'Rua Ficticia Alfa, 123',
      cep: '01310-100',
    });
    expect(previa.linhas[0]?.avisos).toEqual([]);
    await gravarImportacao(previa, { hoje: HOJE });
    const alfa = (await listarLojas()).find((l) => l.numero === '101');
    expect(alfa).toMatchObject({ endereco: 'Rua Ficticia Alfa, 123', cep: '01310-100' });
  });

  it('CEP inválido: a linha entra com aviso e o CEP é ignorado (não vira erro)', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    const beta = previa.linhas[1];
    expect(previa.totais.erros).toBe(0);
    expect(beta?.status).toBe('nova');
    expect(beta?.avisos).toEqual(['CEP inválido, não importado']);
    expect(beta?.dados?.cep).toBeUndefined();
    expect(beta?.dados?.endereco).toBe('Avenida Ficticia Beta, 45');
    await gravarImportacao(previa, { hoje: HOJE });
    const lojaBeta = (await listarLojas()).find((l) => l.numero === '0202');
    expect(lojaBeta?.cep).toBeUndefined();
    expect(lojaBeta?.endereco).toBe('Avenida Ficticia Beta, 45');
  });

  it('endereço com mais de 120 caracteres é cortado em 120, com aviso', async () => {
    const longo = 'Rua Ficticia '.repeat(15);
    const arq = construirXlsxFicticio([
      {
        nome: 'DADOS FICTICIOS',
        linhas: [
          CABECALHO,
          linha({
            LOJA: 'Loja Ficticia Longa',
            CIDADE: 'Cidade Alfa',
            UF: 'SP',
            'BKN/PLKN/STARN': 777,
            MARCA: 'BKB',
            ENDEREÇO: longo,
          }),
        ],
      },
    ]);
    const previa = await gerarPrevia(await lerAba(arq, 'DADOS FICTICIOS'), HOJE);
    const l = previa.linhas[0];
    expect(l?.status).toBe('nova');
    expect(l?.dados?.endereco?.length).toBeLessThanOrEqual(120);
    expect(l?.dados?.endereco).toBe(longo.replace(/\s+/g, ' ').slice(0, 120).trim());
    expect(l?.avisos).toEqual(['Endereço cortado em 120 caracteres']);
  });

  it('Atualizar: preenche CEP vazio, não troca endereço preenchido sem Sobrescrever', async () => {
    const existente = await criarLoja({
      nome: 'Loja Ficticia Alfa',
      uf: 'SP',
      cidade: 'Cidade Alfa',
      situacao: 'implantacao',
      marca: 'BKB',
      numero: '101',
      endereco: 'Rua Antiga, 1',
    });
    const lida = await lerAba(arquivo, 'DADOS FICTICIOS');
    const previa = await gerarPrevia(lida, HOJE);
    const linhaA = previa.linhas[0];
    const dif = Object.fromEntries(linhaA?.diferencas.map((d) => [d.campo, d]) ?? []);
    expect(dif.endereco).toMatchObject({
      atual: 'Rua Antiga, 1',
      novo: 'Rua Ficticia Alfa, 123',
      estado: 'sera_trocado',
    });
    expect(dif.cep).toMatchObject({ atual: null, novo: '01310-100', estado: 'sera_preenchido' });
    expect(linhaA?.temTroca).toBe(true);

    await gravarImportacao(previa, { hoje: HOJE });
    let loja = (await listarLojas()).find((l) => l.id === existente.id);
    expect(loja).toMatchObject({ endereco: 'Rua Antiga, 1', cep: '01310-100' });

    await gravarImportacao(await gerarPrevia(lida, HOJE), {
      hoje: HOJE,
      sobrescrever: { [linhaA?.numeroLinha ?? 0]: true },
    });
    loja = (await listarLojas()).find((l) => l.id === existente.id);
    expect(loja).toMatchObject({ endereco: 'Rua Ficticia Alfa, 123', cep: '01310-100' });
  });
});

describe('importacao-servico: prévia e gravação', () => {
  it('prévia: duas lojas novas; checklist e chamados planejados', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    expect(previa.totais).toEqual({ novas: 2, atualizar: 0, erros: 0, ignoradas: 0 });
    const a = previa.linhas[0];
    expect(a?.dados).toMatchObject({
      marca: 'BKB',
      numero: '101',
      uf: 'SP',
      inauguracao: '2027-03-15',
      tipo_projeto: 'abertura',
      montadora: 'MONTADORA FICT',
      situacao: 'implantacao',
    });
    expect(a?.chamados.map((c) => [c.numero, c.item, c.data])).toEqual([
      ['RITM0010001', 'E-mail da loja', '2026-12-05'],
      ['SC0020002', 'Notebook', HOJE],
    ]);
  });

  it('grava lojas, checklist e chamados e retorna os totais', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    const r = await gravarImportacao(previa, { hoje: HOJE });
    expect(r).toMatchObject({
      lojasCriadas: 2,
      lojasAtualizadas: 0,
      comErro: 0,
      chamadosCriados: 2,
      itensChecklistCriados: 18,
      falhas: [],
    });
    const lojas = await listarLojas();
    const alfa = lojas.find((l) => l.numero === '101');
    const beta = lojas.find((l) => l.numero === '0202');
    expect(alfa).toMatchObject({
      nome: 'Loja Ficticia Alfa',
      marca: 'BKB',
      situacao: 'implantacao',
    });
    expect(beta).toMatchObject({ situacao: 'ativa', tipo_projeto: 'reforma' });
    // Loja nova em implantação entra em Implantações (etapa inicial); a ativa não ganha etapa
    expect(alfa?.etapa).toBe('planejamento');
    expect(beta?.etapa).toBeUndefined();
    expect(obterLojasEmImplantacao(lojas).some((l) => l.id === alfa?.id)).toBe(true);
    const itens = await obterChecklistDaLoja(alfa?.id ?? '');
    const situacao = (id: string) => itens.find((i) => i.id === id)?.situacao;
    expect(situacao('email-loja')).toBe('solicitado');
    expect(situacao('ip')).toBe('concluido');
    expect(situacao('id-sitef')).toBe('concluido');
    expect(situacao('links')).toBe('pendente');
    expect(situacao('celular')).toBe('nao_necessario');
    expect(situacao('notebook')).toBe('solicitado');
    expect(situacao('impressora')).toBe('pendente');
    expect(itens.every((i) => !i.observacao && !i.prazo)).toBe(true);
    const chamados = await listarChamadosDaLoja(alfa?.id ?? '');
    expect(chamados.map((c) => c.numero).sort()).toEqual(['RITM0010001', 'SC0020002']);
  });

  it('idempotência: importar duas vezes não duplica nada', async () => {
    const lida = await lerAba(arquivo, 'DADOS FICTICIOS');
    await gravarImportacao(await gerarPrevia(lida, HOJE), { hoje: HOJE });
    const antes = JSON.stringify(window.localStorage);
    const previa2 = await gerarPrevia(lida, HOJE);
    expect(previa2.totais).toMatchObject({ novas: 0, atualizar: 2 });
    expect(previa2.linhas.every((l) => l.semAlteracoes)).toBe(true);
    const r2 = await gravarImportacao(previa2, { hoje: HOJE });
    expect(r2).toMatchObject({
      lojasCriadas: 0,
      lojasAtualizadas: 0,
      lojasSemAlteracao: 2,
      chamadosCriados: 0,
      itensChecklistCriados: 0,
      itensChecklistAtualizados: 0,
    });
    expect(JSON.stringify(window.localStorage)).toBe(antes);
    expect((await listarLojas()).filter((l) => l.marca === 'BKB')).toHaveLength(1);
  });

  it('gravar a mesma prévia duas vezes (sem refazer a prévia) também não duplica', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    await gravarImportacao(previa, { hoje: HOJE });
    const r2 = await gravarImportacao(previa, { hoje: HOJE });
    expect(r2.lojasCriadas).toBe(0);
    expect(await listarLojas()).toHaveLength(
      (await listarLojas()).filter((l) => l.marca !== 'BKB' && l.marca !== 'SBUX').length + 2,
    );
  });

  it('Atualizar: preenche vazios, mantém preenchidos e só troca com Sobrescrever', async () => {
    const existente = await criarLoja({
      nome: 'Nome Antigo',
      uf: 'SP',
      cidade: 'Cidade Alfa',
      situacao: 'implantacao',
      marca: 'BKB',
      numero: '101',
    });
    const lida = await lerAba(arquivo, 'DADOS FICTICIOS');
    const previa = await gerarPrevia(lida, HOJE);
    const linhaA = previa.linhas[0];
    expect(linhaA?.status).toBe('atualizar');
    expect(linhaA?.lojaId).toBe(existente.id);
    const estados = Object.fromEntries(linhaA?.diferencas.map((d) => [d.campo, d.estado]) ?? []);
    expect(estados).toMatchObject({
      nome: 'sera_trocado',
      cidade: 'mantido',
      inauguracao: 'sera_preenchido',
      tipo_projeto: 'sera_preenchido',
    });
    expect(linhaA?.temTroca).toBe(true);

    await gravarImportacao(previa, { hoje: HOJE });
    let loja = (await listarLojas()).find((l) => l.id === existente.id);
    expect(loja).toMatchObject({ nome: 'Nome Antigo', inauguracao: '2027-03-15' });

    await gravarImportacao(await gerarPrevia(lida, HOJE), {
      hoje: HOJE,
      sobrescrever: { [linhaA?.numeroLinha ?? 0]: true },
    });
    loja = (await listarLojas()).find((l) => l.id === existente.id);
    expect(loja?.nome).toBe('Loja Ficticia Alfa');
    // Loja existente sem etapa não ganha etapa ao ser atualizada
    expect(loja?.etapa).toBeUndefined();
  });

  it('checklist existente: só altera itens pendentes e não repete chamado', async () => {
    const lida = await lerAba(arquivo, 'DADOS FICTICIOS');
    await gravarImportacao(await gerarPrevia(lida, HOJE), { hoje: HOJE });
    const planilha2 = construirXlsxFicticio([
      {
        nome: 'DADOS FICTICIOS',
        linhas: [
          CABECALHO,
          linha({
            LOJA: 'Loja Ficticia Alfa',
            CIDADE: 'Cidade Alfa',
            UF: 'SP',
            'BKN/PLKN/STARN': 101,
            MARCA: 'BKB',
            'LINK 1': 'OK',
            IP: 'PENDENTE',
            'E-MAIL': 'RITM0010001',
            IMPRESSORA: 'OK',
            'IMPRESSORA SIMPRESS': 'INC0030003',
          }),
        ],
      },
    ]);
    const previa = await gerarPrevia(await lerAba(planilha2, 'DADOS FICTICIOS'), HOJE);
    const l = previa.linhas[0];
    expect(l?.chamados.map((c) => [c.numero, c.existe])).toEqual([
      ['RITM0010001', true],
      ['INC0030003', false],
    ]);
    const r = await gravarImportacao(previa, { hoje: HOJE });
    expect(r.chamadosCriados).toBe(1);
    expect(r.itensChecklistCriados).toBe(0);
    const alfa = (await listarLojas()).find((x) => x.numero === '101');
    const itens = await obterChecklistDaLoja(alfa?.id ?? '');
    const situacao = (id: string) => itens.find((i) => i.id === id)?.situacao;
    expect(situacao('links')).toBe('concluido'); // estava pendente
    expect(situacao('ip')).toBe('concluido'); // já concluído: não volta a pendente
    expect(situacao('impressora')).toBe('solicitado');
  });

  it('linha com falha na gravação é relatada e as outras continuam', async () => {
    const previa = await gerarPrevia(await lerAba(arquivo, 'DADOS FICTICIOS'), HOJE);
    const primeira = previa.linhas[0];
    if (!primeira?.dados) throw new Error('prévia inesperada');
    // Dados adulterados depois da prévia: a primeira linha deixa de ser válida no serviço de lojas
    primeira.dados = { ...primeira.dados, uf: 'XX' };
    const r = await gravarImportacao(previa, { hoje: HOJE });
    expect(r.lojasCriadas).toBe(1);
    expect(r.comErro).toBe(1);
    expect(r.falhas).toHaveLength(1);
    expect(r.falhas[0]?.numeroLinha).toBe(primeira.numeroLinha);
  });

  it('sem coluna obrigatória: todas as linhas viram erro', async () => {
    const semMarca = CABECALHO.filter((c) => c !== 'MARCA');
    const arq = construirXlsxFicticio([
      {
        nome: 'X',
        linhas: [semMarca, semMarca.map((c) => (c === 'LOJA' ? 'Loja Ficticia' : 'x'))],
      },
    ]);
    const p = await lerAba(arq, 'X');
    expect(p.obrigatoriasAusentes).toEqual(['marca']);
    const previa = await gerarPrevia(p, HOJE);
    expect(previa.linhas[0]?.status).toBe('erro');
    expect(previa.linhas[0]?.motivos).toContain('Marca ausente');
  });
});
