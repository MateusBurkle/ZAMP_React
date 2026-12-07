/**
 * Testes: Biblioteca - filtro de sistema na URL (?sistema=<id>)
 * Vitest + Testing Library
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import Biblioteca from './Biblioteca.tsx';
import {
  filtrarProcedimentos,
  obterProcedimentosDaBiblioteca,
} from '../../servicos/procedimentos-servico.ts';

/** Monta a Biblioteca num roteador em memória, para inspecionar a URL e a ação de histórico. */
function montar(entrada: string) {
  const router = createMemoryRouter([{ path: '/biblioteca', element: <Biblioteca /> }], {
    initialEntries: ['/inicio', entrada],
    initialIndex: 1,
  });
  render(<RouterProvider router={router} />);
  return router;
}

const totalDoSistema = (sistema: string) =>
  filtrarProcedimentos({ base: obterProcedimentosDaBiblioteca(), sistema }).length;
const total = obterProcedimentosDaBiblioteca().length;
const contador = () => screen.getByText(/^\d+ procedimentos?/);
const selectSistema = () => screen.getByLabelText('Sistema') as HTMLSelectElement;

describe('Tela: Biblioteca - filtro de sistema na URL', () => {
  afterEach(() => window.localStorage.clear());

  it('abre com ?sistema=<id> já filtrada e com o select preenchido', () => {
    montar('/biblioteca?sistema=power-bi');
    const n = totalDoSistema('power-bi');
    expect(n).toBeGreaterThan(0);
    expect(selectSistema()).toHaveValue('power-bi');
    expect(contador()).toHaveTextContent(new RegExp(`^${n} procedimentos?`));
    expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeInTheDocument();
  });

  it('trocar o select grava ?sistema= com replace, sem novo item no histórico', () => {
    const router = montar('/biblioteca');
    fireEvent.change(selectSistema(), { target: { value: 'soma' } });
    expect(router.state.location.pathname).toBe('/biblioteca');
    expect(new URLSearchParams(router.state.location.search).get('sistema')).toBe('soma');
    expect(router.state.historyAction).toBe('REPLACE');
    expect(contador()).toHaveTextContent(new RegExp(`^${totalDoSistema('soma')} procedimentos?`));
  });

  it('escolher "Todos" remove o parâmetro e mantém os demais', () => {
    const router = montar('/biblioteca?sistema=soma&outro=1');
    fireEvent.change(selectSistema(), { target: { value: '' } });
    const params = new URLSearchParams(router.state.location.search);
    expect(params.has('sistema')).toBe(false);
    expect(params.get('outro')).toBe('1');
    expect(router.state.historyAction).toBe('REPLACE');
    expect(contador()).toHaveTextContent(new RegExp(`^${total} procedimentos`));
  });

  it('"Limpar filtros" também remove ?sistema=', () => {
    const router = montar('/biblioteca?sistema=soma');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(new URLSearchParams(router.state.location.search).has('sistema')).toBe(false);
    expect(selectSistema()).toHaveValue('');
  });

  it('valor inexistente na URL é ignorado: lista completa e select em "Todos"', () => {
    montar('/biblioteca?sistema=sistema-ficticio');
    expect(selectSistema()).toHaveValue('');
    expect(contador()).toHaveTextContent(new RegExp(`^${total} procedimentos`));
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
  });
});
