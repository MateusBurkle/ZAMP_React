/**
 * Bloqueia a página de fundo enquanto um diálogo modal está aberto.
 *
 * O diálogo deve ser renderizado com createPortal direto em document.body. Enquanto o
 * elemento indicado estiver montado:
 * - todo filho de <body> que não contém o diálogo (por exemplo, #root) recebe `inert`
 *   e `aria-hidden="true"`: não recebe foco, clique nem leitura por leitor de tela;
 * - a rolagem do <body> é travada (overflow hidden), e a largura da barra de rolagem
 *   é somada ao padding-right para o layout não "pular";
 * - as teclas não chegam aos atalhos globais do fundo (ouvintes em document, como o
 *   Ctrl K da busca). O React do portal escuta no próprio <body>, então o diálogo segue
 *   recebendo as teclas normalmente.
 * Ao desmontar, tudo volta exatamente ao estado anterior (atributos e estilos inline).
 *
 * Usa useLayoutEffect: aplica antes da pintura e, ao fechar, restaura antes dos useEffect
 * da tela, que podem devolver o foco a um botão do fundo.
 * O nome começa com "use" por exigência da regra de hooks do ESLint.
 */

import { useLayoutEffect, type RefObject } from 'react';

const SEM_RENDERIZACAO = new Set(['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT']);

interface EstadoAnterior {
  elemento: Element;
  inert: string | null;
  ariaHidden: string | null;
}

function restaurarAtributo(elemento: Element, nome: string, valor: string | null) {
  if (valor === null) elemento.removeAttribute(nome);
  else elemento.setAttribute(nome, valor);
}

export function useBloqueioDeFundo(dialogo: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const alvo = dialogo.current;
    const { body, documentElement } = document;
    if (!alvo) return;

    // Fundo inerte: irmãos (no nível de <body>) do ramo que contém o diálogo.
    const anteriores: EstadoAnterior[] = [];
    for (const filho of Array.from(body.children)) {
      if (filho.contains(alvo) || SEM_RENDERIZACAO.has(filho.tagName)) continue;
      anteriores.push({
        elemento: filho,
        inert: filho.getAttribute('inert'),
        ariaHidden: filho.getAttribute('aria-hidden'),
      });
      filho.setAttribute('inert', '');
      filho.setAttribute('aria-hidden', 'true');
    }

    // Trava da rolagem, compensando a barra de rolagem que some.
    const tinhaStyle = body.hasAttribute('style');
    const overflowAnterior = body.style.overflow;
    const paddingAnterior = body.style.paddingRight;
    // clientWidth 0 indica ambiente sem layout (ex.: jsdom); aí não há o que compensar.
    const larguraBarra =
      documentElement.clientWidth > 0 ? window.innerWidth - documentElement.clientWidth : 0;
    if (larguraBarra > 0) {
      const paddingAtual = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${paddingAtual + larguraBarra}px`;
    }
    body.style.overflow = 'hidden';

    const isolarTeclado = (ev: KeyboardEvent) => ev.stopPropagation();
    body.addEventListener('keydown', isolarTeclado);

    return () => {
      body.removeEventListener('keydown', isolarTeclado);
      body.style.overflow = overflowAnterior;
      body.style.paddingRight = paddingAnterior;
      // Ler o atributo antes de removê-lo força o Chrome a sincronizar o style inline;
      // sem isso ele pode recriar depois um style="" vazio.
      if (!tinhaStyle && body.style.length === 0 && body.getAttribute('style') !== null) {
        body.removeAttribute('style');
      }
      for (const { elemento, inert, ariaHidden } of anteriores) {
        restaurarAtributo(elemento, 'inert', inert);
        restaurarAtributo(elemento, 'aria-hidden', ariaHidden);
      }
    };
  }, [dialogo]);
}
