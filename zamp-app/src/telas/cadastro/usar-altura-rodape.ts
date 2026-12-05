import { useCallback, useEffect, useRef } from 'react';

/** Variável CSS gravada no :root com a altura real do rodapé fixo do editor. */
export const VARIAVEL_ALTURA_RODAPE = '--ia-foot-h';

/** Folga somada à altura medida, para o foco não encostar na borda do rodapé. */
export const FOLGA_RODAPE_PX = 12;

/**
 * Mede o rodapé fixo do editor e grava a altura (mais a folga) em `--ia-foot-h` no :root.
 * Retorna um ref de callback para o `<footer>`. Com o rodapé estático (até 640px) ou
 * desmontado, a variável é removida e o CSS usa o valor de reserva.
 */
function useAlturaRodape() {
  const observador = useRef<ResizeObserver | null>(null);

  const limpar = useCallback(() => {
    observador.current?.disconnect();
    observador.current = null;
    document.documentElement.style.removeProperty(VARIAVEL_ALTURA_RODAPE);
  }, []);

  useEffect(() => limpar, [limpar]);

  return useCallback(
    (el: HTMLElement | null) => {
      limpar();
      if (!el) return;
      const atualizar = () => {
        const raiz = document.documentElement.style;
        if (getComputedStyle(el).position === 'static') {
          raiz.removeProperty(VARIAVEL_ALTURA_RODAPE);
          return;
        }
        const altura = Math.ceil(el.getBoundingClientRect().height);
        raiz.setProperty(VARIAVEL_ALTURA_RODAPE, `${altura + FOLGA_RODAPE_PX}px`);
      };
      atualizar();
      if (typeof ResizeObserver === 'undefined') return;
      observador.current = new ResizeObserver(atualizar);
      observador.current.observe(el);
    },
    [limpar],
  );
}

export { useAlturaRodape };
