import { describe, it, expect } from 'vitest';
import { MODELOS } from './modelos-procedimento.ts';
import { obterTodosProcedimentos } from '../../servicos/procedimentos-servico.ts';
import type { Procedimento } from '../../tipos/procedimento.ts';
import type { LinhaProcedimentoTime } from '../../servicos/procedimentos-time-servico.ts';
import {
  adicionarItem,
  adicionarPasso,
  atualizarItem,
  atualizarPasso,
  descerPasso,
  duplicarPasso,
  novoRascunhoVazio,
  rascunhoDeCopia,
  rascunhoDeLinhaDoTime,
  rascunhoDeModelo,
  rascunhoFoiAlterado,
  removerItem,
  removerPasso,
  subirPasso,
} from './rascunho-utilitarios.ts';

const titulos = (r: { passos: { titulo: string }[] }) => r.passos.map((p) => p.titulo);

function comTitulos(...ts: string[]) {
  let r = novoRascunhoVazio();
  ts.forEach((t, i) => {
    if (i > 0) r = adicionarPasso(r);
    r = atualizarPasso(r, i, 'titulo', t);
  });
  return r;
}

describe('rascunho: origens', () => {
  it('vazio tem 1 passo vazio, clicar e INFERIDO', () => {
    const r = novoRascunhoVazio();
    expect(r.origem).toEqual({ tipo: 'branco' });
    expect(r.nome).toBe('');
    expect(r.passos).toHaveLength(1);
    expect(r.passos[0]).toMatchObject({
      titulo: '',
      descricao: '',
      acao: 'clicar',
      valor: null,
      observacao: null,
      validacao: 'INFERIDO',
    });
  });

  it('modelo usa nome, categoria, pré-requisitos e passos PENDENTE do modelo', () => {
    const m = MODELOS[0] as (typeof MODELOS)[number];
    const r = rascunhoDeModelo(m);
    expect(r.nome).toBe(m.nome);
    expect(r.categoria).toBe(m.cat);
    expect(r.pre_requisitos).toEqual(m.pre);
    expect(r.pre_requisitos).not.toBe(m.pre);
    expect(titulos(r)).toEqual(m.passos.map((p) => p.titulo));
    expect(r.passos.every((p) => p.validacao === 'PENDENTE')).toBe(true);
    expect(new Set(r.passos.map((p) => p.id)).size).toBe(m.passos.length);
    expect(r.origem).toEqual({ tipo: 'modelo', nome: m.nome });
  });

  it('cópia: "(cópia)" no nome e CONFIRMADO vira INFERIDO', () => {
    const base: Procedimento = {
      id: 'x',
      system: 'soma',
      name: 'Procedimento fictício',
      objective: 'Objetivo',
      category: 'Cat',
      prerequisites: ['a'],
      gaps: ['b'],
      steps: [
        { id: 's1', title: 'Um', action: 'abrir', validation: 'CONFIRMADO' },
        {
          id: 's2',
          title: 'Dois',
          action: 'clicar',
          validation: 'INFERIDO',
          value: 'v',
          note: 'n',
        },
        { id: 's3', title: 'Três', action: 'observar', validation: 'PENDENTE', body: 'corpo' },
      ],
    };
    const r = rascunhoDeCopia(base);
    expect(r.nome).toBe('Procedimento fictício (cópia)');
    expect(r.sistema).toBe('soma');
    expect(r.passos.map((p) => p.validacao)).toEqual(['INFERIDO', 'INFERIDO', 'PENDENTE']);
    expect(r.passos[1]).toMatchObject({ valor: 'v', observacao: 'n', acao: 'clicar' });
    expect(r.passos[2]?.descricao).toBe('corpo');
    expect(r.origem).toEqual({ tipo: 'copia', nome: 'Procedimento fictício' });
    expect(base.steps[0]?.validation).toBe('CONFIRMADO');
  });

  it('cópia do catálogo real nunca traz CONFIRMADO', () => {
    for (const p of obterTodosProcedimentos()) {
      expect(rascunhoDeCopia(p).passos.some((s) => (s.validacao as string) === 'CONFIRMADO')).toBe(
        false,
      );
    }
  });
});

describe('rascunho: passos', () => {
  it('adiciona no fim ou logo depois do índice, sem mutar', () => {
    const r = comTitulos('a', 'b');
    expect(titulos(adicionarPasso(r))).toEqual(['a', 'b', '']);
    expect(titulos(adicionarPasso(r, 0))).toEqual(['a', '', 'b']);
    expect(r.passos).toHaveLength(2);
  });

  it('duplica logo abaixo com id novo', () => {
    const r = comTitulos('a', 'b');
    const d = duplicarPasso(r, 0);
    expect(titulos(d)).toEqual(['a', 'a', 'b']);
    expect(d.passos[0]?.id).not.toBe(d.passos[1]?.id);
    expect(duplicarPasso(r, 9)).toBe(r);
  });

  it('remove e sempre deixa 1 passo vazio', () => {
    const r = comTitulos('a', 'b');
    expect(titulos(removerPasso(r, 0))).toEqual(['b']);
    const unico = removerPasso(removerPasso(r, 0), 0);
    expect(unico.passos).toHaveLength(1);
    expect(unico.passos[0]).toMatchObject({ titulo: '', acao: 'clicar', validacao: 'INFERIDO' });
  });

  it('sobe e desce, respeitando as pontas', () => {
    const r = comTitulos('a', 'b', 'c');
    expect(titulos(subirPasso(r, 2))).toEqual(['a', 'c', 'b']);
    expect(titulos(descerPasso(r, 0))).toEqual(['b', 'a', 'c']);
    expect(subirPasso(r, 0)).toBe(r);
    expect(descerPasso(r, 2)).toBe(r);
  });

  it('atualiza um campo do passo', () => {
    const r = comTitulos('a');
    const n = atualizarPasso(atualizarPasso(r, 0, 'validacao', 'PENDENTE'), 0, 'acao', 'abrir');
    expect(n.passos[0]).toMatchObject({ validacao: 'PENDENTE', acao: 'abrir' });
    expect(r.passos[0]?.validacao).toBe('INFERIDO');
  });
});

describe('rascunho: listas', () => {
  it('adiciona, edita e remove itens', () => {
    let r = novoRascunhoVazio();
    r = adicionarItem(adicionarItem(r, 'pre_requisitos'), 'pre_requisitos');
    r = atualizarItem(r, 'pre_requisitos', 1, 'Acesso');
    expect(r.pre_requisitos).toEqual(['', 'Acesso']);
    r = removerItem(r, 'pre_requisitos', 0);
    expect(r.pre_requisitos).toEqual(['Acesso']);
    expect(r.lacunas).toEqual([]);
  });
});

describe('rascunhoDeLinhaDoTime e rascunhoFoiAlterado', () => {
  const linha: LinhaProcedimentoTime = {
    id: 'time-abc',
    codigo: 'DEMO-007',
    nome: 'Procedimento fictício',
    objetivo: 'Objetivo fictício',
    sistema: 'outro',
    categoria: 'Acesso',
    pre_requisitos: ['Requisito'],
    lacunas: ['Quem aprova?'],
    palavras_chave: ['chave'],
    passos: [
      {
        titulo: 'Abrir',
        descricao: 'Detalhe',
        acao: 'abrir',
        valor: 'campo',
        observacao: 'Nota',
        validacao: 'PENDENTE',
        tempo: null,
      },
      {
        titulo: 'Clicar',
        descricao: '',
        acao: 'clicar',
        valor: null,
        observacao: null,
        validacao: 'INFERIDO',
        tempo: null,
      },
    ],
    status: 'rascunho',
    origem: 'manual',
    criado_em: '2026-12-01T10:00:00.000Z',
    atualizado_em: '2026-12-01T10:00:00.000Z',
    versao: 2,
  };

  it('converte a linha mantendo conteúdo, passos e validações', () => {
    const r = rascunhoDeLinhaDoTime(linha);
    expect(r).toMatchObject({
      nome: 'Procedimento fictício',
      objetivo: 'Objetivo fictício',
      sistema: 'outro',
      categoria: 'Acesso',
      pre_requisitos: ['Requisito'],
      lacunas: ['Quem aprova?'],
      palavras_chave: ['chave'],
      origem: { tipo: 'edicao', nome: 'Procedimento fictício' },
    });
    expect(r.passos.map((p) => [p.titulo, p.acao, p.validacao, p.valor, p.observacao])).toEqual([
      ['Abrir', 'abrir', 'PENDENTE', 'campo', 'Nota'],
      ['Clicar', 'clicar', 'INFERIDO', null, null],
    ]);
  });

  it('regenera o id local dos passos e não compartilha listas com a linha', () => {
    const a = rascunhoDeLinhaDoTime(linha);
    const b = rascunhoDeLinhaDoTime(linha);
    expect(a.passos[0]?.id).not.toBe(b.passos[0]?.id);
    expect(new Set(a.passos.map((p) => p.id)).size).toBe(2);
    a.pre_requisitos.push('x');
    expect(linha.pre_requisitos).toEqual(['Requisito']);
  });

  it('categoria nula vira texto vazio', () => {
    expect(rascunhoDeLinhaDoTime({ ...linha, categoria: null }).categoria).toBe('');
  });

  it('rascunhoFoiAlterado ignora ids dos passos e detecta mudança de conteúdo', () => {
    const base = rascunhoDeLinhaDoTime(linha);
    expect(rascunhoFoiAlterado(base, rascunhoDeLinhaDoTime(linha))).toBe(false);
    expect(rascunhoFoiAlterado(base, { ...base, nome: 'Outro' })).toBe(true);
    expect(rascunhoFoiAlterado(base, atualizarPasso(base, 1, 'titulo', 'Clicar em Salvar'))).toBe(
      true,
    );
    expect(rascunhoFoiAlterado(base, adicionarItem(base, 'lacunas'))).toBe(true);
  });
});
