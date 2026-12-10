import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_ENTREGA,
  ErroValidacaoEntrega,
  ErroValidacaoEvidencia,
  adicionarEvidencia,
  atualizarEvidencia,
  atualizarSituacaoParceiro,
  obterEntregaDaLoja,
  obterResumoEntrega,
  registrarValidacao,
  removerEvidencia,
} from './entrega-servico.ts';

const LOJA = 'loja-003';
const HOJE = '2026-12-10';
const dados = {
  titulo: 'Fotos da fachada',
  tipo: 'foto' as const,
  url: 'https://exemplo.com.br/entrega/fotos',
  data: '2026-12-05',
};

async function deixarPronta(loja = LOJA) {
  await adicionarEvidencia(loja, dados);
  for (const f of ['Fornecedor X', 'Fornecedor Y']) {
    await atualizarSituacaoParceiro(loja, f, 'entregue', HOJE);
  }
  await atualizarSituacaoParceiro(loja, 'Fornecedor Z', 'nao_se_aplica', HOJE);
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('entrega-servico: leitura', () => {
  it('loja sem registro começa vazia: sem evidência, parceiros do catálogo pendentes', async () => {
    const e = await obterEntregaDaLoja(LOJA);
    expect(e.evidencias).toEqual([]);
    expect(e.validacao).toBeUndefined();
    expect(e.parceiros.map((p) => [p.fornecedor, p.situacao])).toEqual([
      ['Fornecedor X', 'pendente'],
      ['Fornecedor Y', 'pendente'],
      ['Fornecedor Z', 'pendente'],
    ]);
    expect(await obterResumoEntrega(LOJA)).toEqual({
      evidencias: 0,
      resolvidos: 0,
      total: 3,
      situacao: 'em_andamento',
    });
  });

  it('conteúdo corrompido no armazenamento volta a entrega vazia', async () => {
    window.localStorage.setItem(CHAVE_ENTREGA, '{nao e json');
    expect((await obterEntregaDaLoja(LOJA)).evidencias).toEqual([]);
    window.localStorage.setItem(
      CHAVE_ENTREGA,
      JSON.stringify({ [LOJA]: { evidencias: 'x', parceiros: {} } }),
    );
    expect((await obterEntregaDaLoja(LOJA)).evidencias).toEqual([]);
  });

  it('cada loja tem a sua entrega', async () => {
    await adicionarEvidencia(LOJA, dados);
    expect((await obterEntregaDaLoja('loja-004')).evidencias).toEqual([]);
  });
});

describe('entrega-servico: evidências', () => {
  it('adiciona, edita e remove, gravando na chave versionada', async () => {
    const criada = await adicionarEvidencia(LOJA, { ...dados, titulo: '  Fotos  ' });
    expect(criada.evidencias).toEqual([{ id: 'ev-001', ...dados, titulo: 'Fotos' }]);
    expect(window.localStorage.getItem(CHAVE_ENTREGA)).toContain('ev-001');

    const editada = await atualizarEvidencia(LOJA, 'ev-001', { ...dados, tipo: 'termo' });
    expect(editada.evidencias[0]?.tipo).toBe('termo');

    await adicionarEvidencia(LOJA, dados);
    const restante = await removerEvidencia(LOJA, 'ev-001');
    expect(restante.evidencias.map((e) => e.id)).toEqual(['ev-002']);
  });

  it('rejeita link http, com senha embutida e dados inválidos, sem gravar', async () => {
    await expect(
      adicionarEvidencia(LOJA, { ...dados, url: 'http://a.com' }),
    ).rejects.toBeInstanceOf(ErroValidacaoEvidencia);
    await expect(
      adicionarEvidencia(LOJA, { ...dados, url: 'https://u:s@a.com/x' }),
    ).rejects.toMatchObject({ campos: { url: expect.any(String) } });
    expect((await obterEntregaDaLoja(LOJA)).evidencias).toEqual([]);
  });

  it('editar evidência inexistente falha', async () => {
    await expect(atualizarEvidencia(LOJA, 'ev-999', dados)).rejects.toThrow();
  });
});

describe('entrega-servico: parceiros e situação', () => {
  it('muda a situação e registra a data; o mesmo valor não altera a data', async () => {
    const a = await atualizarSituacaoParceiro(LOJA, 'Fornecedor X', 'entregue', '2026-12-08');
    expect(a.parceiros[0]).toMatchObject({ situacao: 'entregue', atualizado_em: '2026-12-08' });
    const b = await atualizarSituacaoParceiro(LOJA, 'Fornecedor X', 'entregue', HOJE);
    expect(b.parceiros[0]?.atualizado_em).toBe('2026-12-08');
  });

  it('fornecedor fora do catálogo é rejeitado', async () => {
    await expect(atualizarSituacaoParceiro(LOJA, 'Fornecedor W', 'entregue')).rejects.toThrow();
  });

  it('fica pronta com todos resolvidos e 1 evidência', async () => {
    await deixarPronta();
    expect((await obterResumoEntrega(LOJA)).situacao).toBe('pronta');
  });
});

describe('entrega-servico: validação', () => {
  it('só valida com a entrega pronta', async () => {
    await expect(registrarValidacao(LOJA, 'Gerente regional', HOJE)).rejects.toBeInstanceOf(
      ErroValidacaoEntrega,
    );
  });

  it('papel e data são obrigatórios; nome de pessoa não é aceito como papel', async () => {
    await deixarPronta();
    await expect(registrarValidacao(LOJA, '', HOJE)).rejects.toMatchObject({
      campos: { papel: expect.any(String) },
    });
    await expect(registrarValidacao(LOJA, 'Gerente regional', '')).rejects.toMatchObject({
      campos: { data: expect.any(String) },
    });
    await expect(registrarValidacao(LOJA, 'Maria Souza', HOJE)).rejects.toBeInstanceOf(
      ErroValidacaoEntrega,
    );
  });

  it('registra a validação e a situação vira Validada', async () => {
    await deixarPronta();
    const e = await registrarValidacao(LOJA, 'TI Faiston', HOJE);
    expect(e.validacao).toEqual({ papel: 'TI Faiston', data: HOJE });
    expect((await obterResumoEntrega(LOJA)).situacao).toBe('validada');
  });

  it('parceiro que volta a Pendente derruba a validação (e ela não volta sozinha)', async () => {
    await deixarPronta();
    await registrarValidacao(LOJA, 'TI Faiston', HOJE);
    const e = await atualizarSituacaoParceiro(LOJA, 'Fornecedor Y', 'pendente', HOJE);
    expect(e.validacao).toBeUndefined();
    expect(window.localStorage.getItem(CHAVE_ENTREGA)).not.toContain('TI Faiston');
    const de_novo = await atualizarSituacaoParceiro(LOJA, 'Fornecedor Y', 'entregue', HOJE);
    expect(de_novo.validacao).toBeUndefined();
    expect((await obterResumoEntrega(LOJA)).situacao).toBe('pronta');
  });

  it('remover a única evidência derruba a validação', async () => {
    await deixarPronta();
    await registrarValidacao(LOJA, 'TI Faiston', HOJE);
    const e = await removerEvidencia(LOJA, 'ev-001');
    expect(e.validacao).toBeUndefined();
    expect((await obterResumoEntrega(LOJA)).situacao).toBe('em_andamento');
  });

  it('adicionar ou editar evidência mantém a validação', async () => {
    await deixarPronta();
    await registrarValidacao(LOJA, 'TI Faiston', HOJE);
    expect((await adicionarEvidencia(LOJA, dados)).validacao).toBeDefined();
    expect((await atualizarEvidencia(LOJA, 'ev-001', dados)).validacao).toBeDefined();
  });
});
