import { useId } from 'react';

interface LogoFidaxProps {
  className?: string;
}

// Símbolo do logotipo do protótipo (SVG em base64 em js/app.js, linha 306), recriado inline.
// As cores dos gradientes vêm da paleta da marca em tokens.css.
// Decorativo: o nome "Fidax" aparece em texto ao lado.
function LogoFidax({ className }: LogoFidaxProps) {
  // Remove caracteres que não funcionam dentro de url(#...).
  const id = `logo${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const blueId = `${id}-azul`;
  const magentaId = `${id}-magenta`;

  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={blueId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--cor-azul-escuro)' }} />
          <stop offset=".35" style={{ stopColor: 'var(--cor-azul)' }} />
          <stop offset=".85" style={{ stopColor: 'var(--cor-ciano)' }} />
        </linearGradient>
        <linearGradient id={magentaId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--cor-magenta-escuro)' }} />
          <stop offset=".4" style={{ stopColor: 'var(--cor-magenta)' }} />
          <stop offset=".85" style={{ stopColor: 'var(--cor-coral)' }} />
        </linearGradient>
      </defs>
      <path
        d="M16 60L50 28L84 60"
        fill="none"
        stroke={`url(#${blueId})`}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 86L50 54L84 86"
        fill="none"
        stroke={`url(#${magentaId})`}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default LogoFidax;
