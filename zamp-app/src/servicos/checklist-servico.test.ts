import { beforeEach, describe, expect, it } from 'vitest';
import { listarChamadosDaLoja, criarChamado } from './chamados-servico.ts';
import {
  CHAVE_CHECKLISTS,
  ErroValidacaoChecklist,
  atualizarItemChecklist,
  atualizarSituacaoItem,
  contarChamadosLigados,
  excluirChecklist,
  gerarChecklist,
  obterChecklistDaLoja,
  validarDadosItem,
} from './checklist-servico.ts';
import { excluirLoja } from './lojas-servico.ts';

const HOJE = '2026-12-08';

beforeEach(() => {
  window.localStorage.clear();
});

describe('checklist-servico: leitura e geração', () => {
  it('loja de exemplo vem com checklist; loja sem exemplo está "não gerado"', async () => {
    expect(await obterChecklistDaLoja('loja-003')).toHaveLength(9);
    expect(await obterChecklistDaLoja('loja-001')).toEqual([]);
  });

  it('gerar cria os 9 itens do modelo, pendentes, sem prazo, atualizados em hoje', async () => {
    const itens = await gerarChecklist('loja-001', HOJE);
    expect(itens).toHaveLength(9);
    expect(itens.every((i) => i.situacao === 'pendente' && !i.prazo && !i.observacao)).toBe(true);
    expect(itens.every((i) => i.atualizado_em === HOJE)).toBe(true);
    expect(itens.find((i) => i.titulo === 'Links')?.depende_de).toBe('id-sitef');
    expect(await obterChecklistDaLoja('loja-001')).toEqual(itens);
  });

  it('gerar de novo não regera: devolve o checklist existente sem alterá-lo', async () => {
    await gerarChecklist('loja-001', HOJE);
    await atualizarSituacaoItem('loja-001', 'ip', 'concluido', HOJE);
    const outra = await gerarChecklist('loja-001', '2027-01-01');
    expect(outra.find((i) => i.id === 'ip')?.situacao).toBe('concluido');
    expect(outra.every((i) => i.atualizado_em !== '2027-01-01')).toBe(true);
  });

  it('armazenamento corrompido volta aos dados iniciais', async () => {
    window.localStorage.setItem(CHAVE_CHECKLISTS, '{ não é json');
    expect(await obterChecklistDaLoja('loja-003')).toHaveLength(9);
    window.localStorage.setItem(CHAVE_CHECKLISTS, JSON.stringify({ 'loja-003': [{ id: 1 }] }));
    expect(await obterChecklistDaLoja('loja-003')).toHaveLength(9);
  });
});

describe('checklist-servico: edição', () => {
  it('altera a situação e atualiza "atualizado em", sem mexer nos outros itens', async () => {
    await gerarChecklist('loja-001', '2026-12-01');
    const novo = await atualizarSituacaoItem('loja-001', 'celular', 'nao_necessario', HOJE);
    expect(novo).toMatchObject({ id: 'celular', situacao: 'nao_necessario', atualizado_em: HOJE });
    const itens = await obterChecklistDaLoja('loja-001');
    expect(itens.find((i) => i.id === 'celular')?.situacao).toBe('nao_necessario');
    expect(itens.find((i) => i.id === 'notebook')).toMatchObject({
      situacao: 'pendente',
      atualizado_em: '2026-12-01',
    });
  });

  it('rejeita item inexistente e situação inválida', async () => {
    await gerarChecklist('loja-001', HOJE);
    await expect(atualizarSituacaoItem('loja-001', 'nada', 'pendente', HOJE)).rejects.toThrow(
      /não encontrado/,
    );
    await expect(atualizarSituacaoItem('loja-001', 'ip', 'xyz' as never, HOJE)).rejects.toThrow(
      /inválida/,
    );
    await expect(atualizarSituacaoItem('loja-999', 'ip', 'pendente', HOJE)).rejects.toThrow();
  });

  it('grava prazo e observação (aparadas) e atualiza a data', async () => {
    await gerarChecklist('loja-001', '2026-12-01');
    const item = await atualizarItemChecklist(
      'loja-001',
      'ip',
      { prazo: '2026-12-20', observacao: '  Aguardar a rede.  ' },
      HOJE,
    );
    expect(item).toMatchObject({
      prazo: '2026-12-20',
      observacao: 'Aguardar a rede.',
      atualizado_em: HOJE,
    });
    expect(item.situacao).toBe('pendente');
  });

  it('prazo e observação vazios removem os campos', async () => {
    await atualizarItemChecklist('loja-003', 'links', { prazo: '', observacao: '' }, HOJE);
    const links = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'links');
    expect(links).toBeDefined();
    expect(links && 'prazo' in links).toBe(false);
    expect(links && 'observacao' in links).toBe(false);
    expect(links?.atualizado_em).toBe(HOJE);
  });

  it('valida data real e limite de 200 caracteres', async () => {
    expect(validarDadosItem({ prazo: '2026-02-31' })).toHaveProperty('prazo');
    expect(validarDadosItem({ prazo: '18/12/2026' })).toHaveProperty('prazo');
    expect(validarDadosItem({ observacao: 'a'.repeat(201) })).toHaveProperty('observacao');
    expect(validarDadosItem({ prazo: '2026-12-18', observacao: 'a'.repeat(200) })).toEqual({});
    expect(validarDadosItem({})).toEqual({});

    await expect(
      atualizarItemChecklist('loja-003', 'ip', { prazo: '2026-02-31' }, HOJE),
    ).rejects.toBeInstanceOf(ErroValidacaoChecklist);
    // Nada foi gravado
    const ip = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'ip');
    expect(ip?.prazo).toBe('2026-12-10');
  });
});

describe('checklist-servico: exclusão', () => {
  it('excluir apaga o checklist e os chamados ligados, e conta quantos eram', async () => {
    expect(await contarChamadosLigados('loja-003')).toBe(2);
    expect(await excluirChecklist('loja-003')).toBe(2);
    expect(await obterChecklistDaLoja('loja-003')).toEqual([]);
    expect(await listarChamadosDaLoja('loja-003')).toEqual([]);
  });

  it('não mexe em outras lojas (checklist nem chamados)', async () => {
    await gerarChecklist('loja-001', HOJE);
    await excluirChecklist('loja-003');
    expect(await obterChecklistDaLoja('loja-001')).toHaveLength(9);
    expect(await listarChamadosDaLoja('loja-004')).toHaveLength(1);
  });

  it('loja sem checklist: não faz nada e devolve 0 (chamados ficam)', async () => {
    expect(await excluirChecklist('loja-004')).toBe(0);
    expect(await listarChamadosDaLoja('loja-004')).toHaveLength(1);
  });

  it('com 0 e com 1 chamado devolve a contagem certa', async () => {
    await gerarChecklist('loja-001', HOJE);
    expect(await excluirChecklist('loja-001')).toBe(0);
    await gerarChecklist('loja-001', HOJE);
    await criarChamado('loja-001', { numero: 'CH-0100', item: 'IP', data: '2026-12-08' });
    expect(await excluirChecklist('loja-001')).toBe(1);
  });

  it('depois de excluir é possível gerar de novo (e a exclusão não volta ao seed)', async () => {
    await excluirChecklist('loja-003');
    expect(await obterChecklistDaLoja('loja-003')).toEqual([]);
    const novos = await gerarChecklist('loja-003', HOJE);
    expect(novos.every((i) => i.situacao === 'pendente')).toBe(true);
  });

  it('excluir a loja apaga também o checklist dela', async () => {
    await excluirLoja('loja-003');
    expect(await obterChecklistDaLoja('loja-003')).toEqual([]);
  });
});
