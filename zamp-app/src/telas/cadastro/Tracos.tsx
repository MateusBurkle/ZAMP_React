/** Ícone de traço do protótipo (classe i3; o tamanho vem do CSS do contêiner). Decorativo. */

import type { ReactNode } from 'react';

export function Tracos({ children }: { children: ReactNode }) {
  return (
    <svg
      className="i3"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
