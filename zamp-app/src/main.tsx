import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './estilos/fontes.ts';
import './estilos/tokens.css';
import './estilos/global.css';
import App from './App.tsx';
import { applyTheme, getInitialTheme } from './utilitarios/tema.ts';

// Aplica o tema antes da primeira renderização para evitar troca de cores na tela.
applyTheme(getInitialTheme());

const elementoRaiz = document.getElementById('root');

if (!elementoRaiz) {
  throw new Error('Elemento raiz "#root" não encontrado no index.html.');
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
