import type { ReactNode } from 'react';
import './TelaProvisoria.css';

interface TelaProvisoriaProps {
  title: string;
  children?: ReactNode;
}

// Conteúdo provisório das telas da Fase 1. Cada tela será implementada na Fase 2.
function TelaProvisoria({ title, children }: TelaProvisoriaProps) {
  return (
    <section className="tela-provisoria" aria-labelledby="tela-provisoria-titulo">
      <h1 id="tela-provisoria-titulo">{title}</h1>
      {children}
      <p className="tela-provisoria__aviso">Conteúdo em construção.</p>
    </section>
  );
}

export default TelaProvisoria;
