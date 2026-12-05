import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRascunhoAutomatico } from './usar-rascunho-automatico.ts';
import { novoRascunhoVazio } from './rascunho-utilitarios.ts';
import type { Rascunho } from './rascunho-tipos.ts';

const com = (nome: string): Rascunho => ({ ...novoRascunhoVazio(), nome });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useRascunhoAutomatico', () => {
  it('grava 300 ms depois da última alteração, uma vez só, com o último estado', () => {
    const gravar = vi.fn();
    const { rerender } = renderHook(({ r }) => useRascunhoAutomatico(r, gravar), {
      initialProps: { r: com('A') as Rascunho | null },
    });
    act(() => vi.advanceTimersByTime(200));
    rerender({ r: com('AB') });
    act(() => vi.advanceTimersByTime(200));
    rerender({ r: com('ABC') });
    act(() => vi.advanceTimersByTime(299));
    expect(gravar).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(gravar).toHaveBeenCalledTimes(1);
    expect(gravar.mock.calls[0]?.[0].nome).toBe('ABC');
  });

  it('não grava rascunho vazio', () => {
    const gravar = vi.fn();
    const { unmount } = renderHook(() => useRascunhoAutomatico(novoRascunhoVazio(), gravar));
    act(() => vi.advanceTimersByTime(1000));
    unmount();
    expect(gravar).not.toHaveBeenCalled();
  });

  it('não grava com o editor fechado (null)', () => {
    const gravar = vi.fn();
    renderHook(() => useRascunhoAutomatico(null, gravar));
    act(() => vi.advanceTimersByTime(1000));
    expect(gravar).not.toHaveBeenCalled();
  });

  it('grava a alteração pendente ao sair do editor ou desmontar', () => {
    const gravar = vi.fn();
    const { rerender, unmount } = renderHook(({ r }) => useRascunhoAutomatico(r, gravar), {
      initialProps: { r: com('A') as Rascunho | null },
    });
    act(() => vi.advanceTimersByTime(300));
    expect(gravar).toHaveBeenCalledTimes(1);
    rerender({ r: com('AB') });
    rerender({ r: null });
    expect(gravar).toHaveBeenCalledTimes(2);
    expect(gravar.mock.calls[1]?.[0].nome).toBe('AB');
    act(() => vi.advanceTimersByTime(1000));
    expect(gravar).toHaveBeenCalledTimes(2);
    rerender({ r: com('C') });
    unmount();
    expect(gravar).toHaveBeenCalledTimes(3);
  });

  it('cancelar descarta a gravação pendente', () => {
    const gravar = vi.fn();
    const { result, unmount } = renderHook(() => useRascunhoAutomatico(com('A'), gravar));
    act(() => result.current.cancelar());
    act(() => vi.advanceTimersByTime(1000));
    unmount();
    expect(gravar).not.toHaveBeenCalled();
  });
});
