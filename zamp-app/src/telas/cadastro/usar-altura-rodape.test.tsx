import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAlturaRodape } from './usar-altura-rodape.ts';

let callback: (() => void) | null = null;
const desconectar = vi.fn();

class ResizeObserverFalso {
  constructor(cb: () => void) {
    callback = cb;
  }
  observe() {}
  unobserve() {}
  disconnect = desconectar;
}

function Exemplo() {
  const ref = useAlturaRodape();
  return <footer ref={ref}>Rodapé</footer>;
}

const lerVariavel = () => document.documentElement.style.getPropertyValue('--ia-foot-h');

describe('useAlturaRodape', () => {
  let altura = 158;
  let posicao = 'sticky';

  beforeEach(() => {
    altura = 158;
    posicao = 'sticky';
    callback = null;
    desconectar.mockClear();
    vi.stubGlobal('ResizeObserver', ResizeObserverFalso);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ height: altura }) as DOMRect,
    );
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      () => ({ position: posicao }) as CSSStyleDeclaration,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.documentElement.style.removeProperty('--ia-foot-h');
  });

  it('grava a altura medida mais 12px de folga e acompanha mudanças', () => {
    render(<Exemplo />);
    expect(lerVariavel()).toBe('170px');
    altura = 112;
    callback?.();
    expect(lerVariavel()).toBe('124px');
  });

  it('remove a variável quando o rodapé é estático', () => {
    render(<Exemplo />);
    posicao = 'static';
    callback?.();
    expect(lerVariavel()).toBe('');
  });

  it('remove a variável e desconecta o observador ao desmontar', () => {
    const { unmount } = render(<Exemplo />);
    expect(lerVariavel()).toBe('170px');
    unmount();
    expect(lerVariavel()).toBe('');
    expect(desconectar).toHaveBeenCalled();
  });
});
