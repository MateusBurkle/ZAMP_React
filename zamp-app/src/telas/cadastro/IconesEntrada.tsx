/** Ícones da Entrada de material (caminhos PG_UP, PG_SPK, PG_PEN e PG_DOC do protótipo). Decorativos. */

import type { ReactNode } from 'react';

function Svg({ tamanho, children }: { tamanho: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconeEnvio = ({ tamanho = 22 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </Svg>
);

export const IconeBrilho = ({ tamanho = 22 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
  </Svg>
);

export const IconeLapis = ({ tamanho = 22 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </Svg>
);

export const IconeDocumento = ({ tamanho = 22 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </Svg>
);

export const IconeOk = ({ tamanho = 22 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M20 6L9 17l-5-5" />
  </Svg>
);

export const IconeMais = ({ tamanho = 16 }: { tamanho?: number }) => (
  <Svg tamanho={tamanho}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
