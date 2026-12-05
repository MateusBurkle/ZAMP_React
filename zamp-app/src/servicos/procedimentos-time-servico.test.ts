import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  atualizarProcedimentoDoTime,
  CHAVE_PROCEDIMENTOS_TIME,
  excluirProcedimentoDoTime,
  linhaParaProcedimento,
  listarProcedimentosDoTime,
  obterProcedimentoDoTimePorId,
  salvarProcedimentoDoTime,
  validarRascunhoParaSalvar,
} from './procedimentos-time-servico.ts';
import { novoRascunhoVazio, passoVazio } from '../telas/cadastro/rascunho-utilitarios.ts';
import type { Rascunho } from '../telas/cadastro/rascunho-tipos.ts';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

function valido(extra: Partial<Rascunho> = {}): Rascunho {
  return {
    ...novoRascunhoVazio(),
    nome: '  Solicitar acesso fictício ',
    objetivo: ' Objetivo fictício ',
    sistema: 'outro',
    categoria: ' ',
    pre_requisitos: ['Requisito fictício', '  '],
    lacunas: ['Quem aprova?'],
    passos: [
      { ...passoVazio(), titulo: ' Abrir a tela ', valor: ' ', observacao: 'Nota' },
      { ...passoVazio(), titulo: 'Salvar', acao: 'clicar', validacao: 'PENDENTE' },
    ],
    ...extra,
  };
}

describe('validarRascunhoParaSalvar', () => {
  it('aceita rascunho válido', () => {
    expect(validarRascunhoParaSalvar(valido())).toEqual({ primeiro: null, todos: [] });
  });

  it('segue a ordem: nome, sistema, passo sem título, nenhum passo', () => {
    const base = valido();
    const r1 = validarRascunhoParaSalvar({ ...base, nome: ' ', sistema: '' });
    expect(r1.primeiro?.mensagem).toBe('Dê um nome ao procedimento');
    expect(r1.todos.map((e) => e.campo)).toEqual(['nome', 'sistema']);

    const r2 = validarRascunhoParaSalvar({ ...base, sistema: '' });
    expect(r2.primeiro?.mensagem).toBe('Escolha o sistema');

    const vazio = passoVazio();
    const r3 = validarRascunhoParaSalvar({ ...base, passos: [...base.passos, vazio] });
    expect(r3.primeiro).toEqual({
      campo: 'passo_titulo',
      passoId: vazio.id,
      mensagem: 'Há passos sem título',
    });

    const r4 = validarRascunhoParaSalvar({ ...base, passos: [] });
    expect(r4.primeiro).toEqual({ campo: 'passos', mensagem: 'Inclua pelo menos um passo' });
  });

  it('lista todos os passos sem título', () => {
    const r = validarRascunhoParaSalvar(valido({ passos: [passoVazio(), passoVazio()] }));
    expect(r.todos.filter((e) => e.campo === 'passo_titulo')).toHaveLength(2);
  });
});

describe('salvarProcedimentoDoTime', () => {
  const agora = new Date('2026-03-05T12:00:00.000Z');

  it('grava a linha normalizada, no formato snake_case', () => {
    const res = salvarProcedimentoDoTime(valido(), 'em_revisao', agora);
    if (!res.ok) throw new Error('esperava sucesso');
    const l = res.linha;
    expect(l.id).toBe(`time-${agora.getTime().toString(36)}`);
    expect(l.id).not.toContain(':');
    expect(l).toMatchObject({
      codigo: 'DEMO-001',
      nome: 'Solicitar acesso fictício',
      objetivo: 'Objetivo fictício',
      sistema: 'outro',
      categoria: null,
      pre_requisitos: ['Requisito fictício'],
      lacunas: ['Quem aprova?'],
      status: 'em_revisao',
      origem: 'manual',
      criado_em: '2026-03-05T12:00:00.000Z',
      atualizado_em: '2026-03-05T12:00:00.000Z',
      versao: 1,
    });
    expect(l.passos[0]).toEqual({
      titulo: 'Abrir a tela',
      descricao: '',
      acao: 'clicar',
      valor: null,
      observacao: 'Nota',
      validacao: 'INFERIDO',
      tempo: null,
    });
    expect(l).not.toHaveProperty('publicado');
    expect(l).not.toHaveProperty('revisado_em');
    expect(JSON.parse(window.localStorage.getItem(CHAVE_PROCEDIMENTOS_TIME) ?? '[]')).toHaveLength(
      1,
    );
  });

  it('grava como rascunho e não grava se inválido', () => {
    const ok = salvarProcedimentoDoTime(valido(), 'rascunho', agora);
    expect(ok.ok && ok.linha.status).toBe('rascunho');
    const ruim = salvarProcedimentoDoTime(valido({ nome: '' }), 'rascunho', agora);
    expect(ruim).toMatchObject({ ok: false, motivo: 'validacao' });
    expect(listarProcedimentosDoTime()).toHaveLength(1);
  });

  it('gera código crescente, mais novo primeiro, e ids distintos no mesmo instante', () => {
    salvarProcedimentoDoTime(valido({ nome: 'A' }), 'rascunho', agora);
    salvarProcedimentoDoTime(valido({ nome: 'B' }), 'rascunho', agora);
    salvarProcedimentoDoTime(valido({ nome: 'C' }), 'rascunho', agora);
    const lista = listarProcedimentosDoTime();
    expect(lista.map((l) => l.codigo)).toEqual(['DEMO-003', 'DEMO-002', 'DEMO-001']);
    expect(lista.map((l) => l.nome)).toEqual(['C', 'B', 'A']);
    expect(new Set(lista.map((l) => l.id)).size).toBe(3);
  });

  it('não repete código depois de excluir', () => {
    salvarProcedimentoDoTime(valido({ nome: 'A' }), 'rascunho', agora);
    const b = salvarProcedimentoDoTime(valido({ nome: 'B' }), 'rascunho', agora);
    salvarProcedimentoDoTime(valido({ nome: 'C' }), 'rascunho', agora);
    if (!b.ok) throw new Error();
    excluirProcedimentoDoTime(b.linha.id);
    const d = salvarProcedimentoDoTime(valido({ nome: 'D' }), 'rascunho', agora);
    expect(d.ok && d.linha.codigo).toBe('DEMO-004');
  });

  it('informa falha quando o navegador recusa a gravação', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    expect(salvarProcedimentoDoTime(valido(), 'rascunho', agora)).toEqual({
      ok: false,
      motivo: 'armazenamento',
    });
  });

  it('tolera localStorage indisponível na leitura', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(listarProcedimentosDoTime()).toEqual([]);
  });
});

describe('listar, obter e excluir', () => {
  it('ignora dado corrompido', () => {
    window.localStorage.setItem(CHAVE_PROCEDIMENTOS_TIME, '{ruim');
    expect(listarProcedimentosDoTime()).toEqual([]);
    window.localStorage.setItem(CHAVE_PROCEDIMENTOS_TIME, JSON.stringify([{ x: 1 }, 'a']));
    expect(listarProcedimentosDoTime()).toEqual([]);
  });

  it('obtém por id e exclui', () => {
    const res = salvarProcedimentoDoTime(valido(), 'rascunho');
    if (!res.ok) throw new Error();
    expect(obterProcedimentoDoTimePorId(res.linha.id)?.nome).toBe(res.linha.nome);
    expect(obterProcedimentoDoTimePorId('nao-existe')).toBeUndefined();
    expect(excluirProcedimentoDoTime('nao-existe')).toBe(true);
    expect(excluirProcedimentoDoTime(res.linha.id)).toBe(true);
    expect(listarProcedimentosDoTime()).toEqual([]);
  });
});

describe('linhaParaProcedimento', () => {
  it('converte para o tipo Procedimento do React', () => {
    const res = salvarProcedimentoDoTime(
      valido({ categoria: 'Acesso', sistema: 'soma' }),
      'rascunho',
    );
    if (!res.ok) throw new Error();
    const p = linhaParaProcedimento({
      ...res.linha,
      passos: res.linha.passos.map((x, i) => (i === 0 ? { ...x, tempo: 3725 } : x)),
    });
    expect(p).toMatchObject({
      id: res.linha.id,
      time: true,
      ia: true,
      status: 'rascunho',
      codigo: 'DEMO-001',
      system: 'soma',
      name: 'Solicitar acesso fictício',
      objective: 'Objetivo fictício',
      category: 'Acesso',
      prerequisites: ['Requisito fictício'],
      gaps: ['Quem aprova?'],
      keywords: [],
      sources: ['Criado pela equipe'],
    });
    expect(p.path?.[1]).toBe('Acesso');
    expect(p.steps.map((s) => s.id)).toEqual(['s1', 's2']);
    expect(p.steps[0]).toMatchObject({
      title: 'Abrir a tela',
      action: 'clicar',
      validation: 'INFERIDO',
      note: 'Nota',
      time: '01:02:05',
    });
    expect(p.steps[1]?.time).toBeUndefined();
  });

  it('usa "Criado pela equipe" sem categoria', () => {
    const res = salvarProcedimentoDoTime(valido(), 'rascunho');
    if (!res.ok) throw new Error();
    expect(linhaParaProcedimento(res.linha).path?.[1]).toBe('Criado pela equipe');
  });
});

describe('atualizarProcedimentoDoTime', () => {
  const t0 = new Date('2026-12-01T10:00:00.000Z');
  const t1 = new Date('2026-12-02T15:30:00.000Z');

  function criarDois() {
    const a = salvarProcedimentoDoTime(valido({ nome: 'Primeiro fictício' }), 'rascunho', t0);
    const b = salvarProcedimentoDoTime(valido({ nome: 'Segundo fictício' }), 'rascunho', t0);
    if (!a.ok || !b.ok) throw new Error();
    return { a: a.linha, b: b.linha };
  }

  it('mantém id, codigo e criado_em, soma 1 em versao e atualiza atualizado_em e o status', () => {
    const { a } = criarDois();
    const r = atualizarProcedimentoDoTime(a.id, valido({ nome: ' Novo nome ' }), 'em_revisao', t1);
    if (!r.ok) throw new Error('esperava ok');
    expect(r.linha).toMatchObject({
      id: a.id,
      codigo: a.codigo,
      criado_em: a.criado_em,
      atualizado_em: t1.toISOString(),
      versao: 2,
      status: 'em_revisao',
      nome: 'Novo nome',
      origem: 'manual',
    });
    expect(obterProcedimentoDoTimePorId(a.id)).toEqual(r.linha);
    const r2 = atualizarProcedimentoDoTime(a.id, valido(), 'rascunho', t1);
    if (!r2.ok) throw new Error('esperava ok');
    expect(r2.linha.versao).toBe(3);
    expect(r2.linha.status).toBe('rascunho');
  });

  it('não duplica e mantém a posição e os demais itens', () => {
    const { a, b } = criarDois();
    atualizarProcedimentoDoTime(a.id, valido({ nome: 'Editado' }), 'rascunho', t1);
    const lista = listarProcedimentosDoTime();
    expect(lista.map((l) => l.id)).toEqual([b.id, a.id]);
    expect(lista[1]?.nome).toBe('Editado');
    expect(lista[0]).toEqual(b);
  });

  it('valida como o salvar: erro devolve o primeiro e todos, sem gravar', () => {
    const { a } = criarDois();
    const r = atualizarProcedimentoDoTime(a.id, valido({ nome: ' ', sistema: '' }), 'rascunho', t1);
    expect(r).toMatchObject({ ok: false, motivo: 'validacao' });
    if (r.ok || r.motivo !== 'validacao') throw new Error();
    expect(r.erro.mensagem).toBe('Dê um nome ao procedimento');
    expect(r.todos.map((e) => e.campo)).toEqual(['nome', 'sistema']);
    expect(obterProcedimentoDoTimePorId(a.id)).toEqual(a);
  });

  it('id inexistente devolve "inexistente"', () => {
    criarDois();
    expect(atualizarProcedimentoDoTime('time-nao-existe', valido(), 'rascunho')).toEqual({
      ok: false,
      motivo: 'inexistente',
    });
  });

  it('falha de gravação devolve "armazenamento" e não altera o item', () => {
    const { a } = criarDois();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    expect(atualizarProcedimentoDoTime(a.id, valido(), 'rascunho', t1)).toEqual({
      ok: false,
      motivo: 'armazenamento',
    });
    vi.restoreAllMocks();
    expect(obterProcedimentoDoTimePorId(a.id)).toEqual(a);
  });
});
