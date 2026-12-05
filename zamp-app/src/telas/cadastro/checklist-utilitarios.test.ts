import { describe, it, expect } from 'vitest';
import {
  calcularChecklist,
  contarTrechosEmColchetes,
  rascunhoEstaVazio,
} from './checklist-utilitarios.ts';
import { novoRascunhoVazio } from './rascunho-utilitarios.ts';
import type { Rascunho } from './rascunho-tipos.ts';

const base = (): Rascunho => novoRascunhoVazio();
const texto = (r: Rascunho) => calcularChecklist(r).map((i) => i.texto);

describe('checklist', () => {
  it('rascunho em branco', () => {
    const r = base();
    expect(calcularChecklist(r).map((i) => i.ok)).toEqual([false, false, false, false, true, true]);
    expect(texto(r)[3]).toBe('1 passo(s) sem título');
  });

  it('tudo preenchido', () => {
    const r = base();
    r.nome = 'A';
    r.objetivo = 'B';
    r.sistema = 'outro';
    r.passos = [{ ...(r.passos[0] as Rascunho['passos'][0]), titulo: 'Abrir' }];
    expect(calcularChecklist(r).every((i) => i.ok)).toBe(true);
    expect(texto(r)[3]).toBe('Todos os passos têm título');
  });

  it('conta colchetes em nome, objetivo, categoria, pré-requisitos e campos do passo, não nas lacunas', () => {
    const r = base();
    const p = r.passos[0] as Rascunho['passos'][0];
    r.nome = 'Abrir [a]';
    r.objetivo = '[b] e [c]';
    r.categoria = '[d]';
    r.pre_requisitos = ['[e]'];
    r.lacunas = ['[f]'];
    r.passos = [{ ...p, titulo: '[g]', descricao: '[h]', valor: '[i]', observacao: '[j]' }];
    expect(contarTrechosEmColchetes(r)).toBe(9);
    expect(texto(r)[4]).toBe('9 trecho(s) em [colchetes] por preencher');
    expect(contarTrechosEmColchetes({ ...r, nome: '[]' })).toBe(8);
  });

  it('conta passos pendentes', () => {
    const r = base();
    const p = r.passos[0] as Rascunho['passos'][0];
    r.passos = [
      { ...p, validacao: 'PENDENTE' },
      { ...p, id: 'x', validacao: 'PENDENTE' },
    ];
    expect(texto(r)[5]).toBe('2 passo(s) pendente(s) de confirmação');
  });

  it('rascunhoEstaVazio', () => {
    const r = base();
    expect(rascunhoEstaVazio(r)).toBe(true);
    expect(rascunhoEstaVazio({ ...r, nome: 'x' })).toBe(false);
    const p = r.passos[0] as Rascunho['passos'][0];
    expect(rascunhoEstaVazio({ ...r, passos: [{ ...p, titulo: 'y' }] })).toBe(false);
  });
});
