/**
 * Testes: Tela Biblioteca
 * Vitest + Testing Library
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import Biblioteca from './Biblioteca.tsx';

// Mock do React Router para evitar erros de navegação
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Link: ({ to, children, ...props }: any) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  };
});

describe('Tela: Biblioteca', () => {
  const renderBiblioteca = () => {
    return render(
      <BrowserRouter>
        <Biblioteca />
      </BrowserRouter>,
    );
  };

  it('deve renderizar o cabeçalho com título', () => {
    renderBiblioteca();
    expect(screen.getByText('Biblioteca de procedimentos')).toBeInTheDocument();
  });

  it('deve renderizar abas de vista', () => {
    renderBiblioteca();
    const abas = screen.getAllByRole('tab');
    expect(abas.length).toBeGreaterThanOrEqual(3);
  });

  it('deve renderizar campos de filtro', () => {
    renderBiblioteca();
    expect(screen.getByLabelText(/Pesquisar/i)).toBeInTheDocument();
  });

  it('deve ter role="search" no formulário de filtros', () => {
    renderBiblioteca();
    const form = screen.getByRole('search');
    expect(form).toBeInTheDocument();
  });

  it('deve ter role="tablist" nas abas', () => {
    renderBiblioteca();
    const tablist = screen.getByRole('tablist');
    expect(tablist).toBeInTheDocument();
  });
});
