import { beforeEach, describe, expect, it } from 'vitest';
import { CHAVE_CHECKLISTS } from './checklist-servico.ts';
import { carregarAlertas } from './alertas-servico.ts';
import { CHAVE_LOJAS, CHAVE_PENDENCIAS } from './lojas-servico.ts';
import { CHAVE_AGENDA } from './agenda-servico.ts';
import { CHAVE_CHAMADOS } from './chamados-servico.ts';
import { CHAVE_REGRAS_PRAZO } from './regras-prazo-servico.ts';

const gravar = (chave: string, valor: unknown) =>
  window.localStorage.setItem(chave, JSON.stringify(valor));

describe('carregarAlertas', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('junta as quatro fontes e o chamado, sem gravar nada', async () => {
    gravar(CHAVE_LOJAS, [
      {
        id: 'x1',
        nome: 'Loja Teste',
        uf: 'SP',
        cidade: 'Campinas',
        situacao: 'implantacao',
        inauguracao: '2026-12-14',
      },
      { id: 'x2', nome: 'Loja Encerrada', uf: 'RJ', cidade: 'Niterói', situacao: 'encerrada' },
    ]);
    gravar(CHAVE_PENDENCIAS, [
      {
        id: 'p1',
        loja_id: 'x1',
        titulo: 'Licença',
        categoria: 'licencas',
        prazo: '2026-12-04',
        critica: true,
        concluida: false,
      },
      {
        id: 'p2',
        loja_id: 'x2',
        titulo: 'Obra',
        categoria: 'obras',
        prazo: '2026-12-04',
        critica: false,
        concluida: false,
      },
    ]);
    gravar(CHAVE_CHECKLISTS, {
      x1: [{ id: 'ip', titulo: 'IP', situacao: 'pendente', prazo: '2026-12-10' }],
    });
    gravar(CHAVE_CHAMADOS, [
      { id: 'c1', loja_id: 'x1', numero: 'CH-9001', item: 'IP', data: '2026-12-01' },
    ]);
    gravar(CHAVE_AGENDA, [
      {
        id: 'a1',
        lojaId: 'x1',
        fornecedor: 'F1',
        servico: 'Montagem',
        situacao: 'a_agendar',
        data: '2026-12-11',
      },
    ]);
    gravar(CHAVE_REGRAS_PRAZO, { globais: { 'fornecedor:F2': 5 }, porLoja: {}, cronogramas: {} });

    const dados = await carregarAlertas('2026-12-09');
    expect(dados.alertas.map((a) => [a.fonte, a.nivel]).sort()).toEqual([
      ['agendamento', 'breve'],
      ['checklist', 'breve'],
      ['pendencia', 'vencido'],
      ['prazo', 'vencido'],
    ]);
    expect(dados.alertas.find((a) => a.fonte === 'checklist')?.chamado?.numero).toBe('CH-9001');
    // Não criou cronograma nas regras de prazo
    expect(JSON.parse(window.localStorage.getItem(CHAVE_REGRAS_PRAZO) ?? '{}').cronogramas).toEqual(
      {},
    );
  });

  it('pendência crítica aberta sem prazo entra como "breve" e conta no filtro', async () => {
    gravar(CHAVE_LOJAS, [
      { id: 'x1', nome: 'Loja Teste', uf: 'SP', cidade: 'Campinas', situacao: 'ativa' },
    ]);
    gravar(CHAVE_PENDENCIAS, [
      {
        id: 'p1',
        loja_id: 'x1',
        titulo: 'Licença',
        categoria: 'licencas',
        prazo: null,
        critica: true,
        concluida: false,
      },
    ]);
    gravar(CHAVE_CHECKLISTS, {});
    gravar(CHAVE_CHAMADOS, []);
    gravar(CHAVE_AGENDA, []);
    const dados = await carregarAlertas('2026-12-09');
    expect(dados.alertas.map((a) => [a.id, a.nivel, a.data])).toEqual([
      ['pendencia:p1', 'breve', undefined],
    ]);
  });

  it('sem dados gravados usa a carga inicial fictícia', async () => {
    const dados = await carregarAlertas('2026-12-09');
    expect(dados.lojas.length).toBeGreaterThan(0);
    expect(dados.alertas.length).toBeGreaterThan(0);
  });
});
