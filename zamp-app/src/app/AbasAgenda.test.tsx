import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from './rotas.tsx';

function renderAt(entry: string | { pathname: string; state?: unknown }) {
  const router = createMemoryRouter(routes, { initialEntries: [entry as string] });
  render(<RouterProvider router={router} />);
  return router;
}

describe('abas Agenda e Regras de prazo', () => {
  it('em /agenda-fornecedores a aba Agenda é a atual', async () => {
    renderAt('/agenda-fornecedores');
    await screen.findByRole('heading', { level: 1, name: 'Agenda de fornecedores' });
    const abas = screen.getByRole('navigation', { name: 'Agenda' });
    const agenda = abas.querySelector('a[href="/agenda-fornecedores"]');
    expect(agenda).toHaveAttribute('aria-current', 'page');
    expect(abas.querySelector('a[href="/regras-prazo"]')).not.toHaveAttribute('aria-current');
  });

  it('em /regras-prazo a aba Regras de prazo é a atual e a troca muda de rota', async () => {
    const user = userEvent.setup();
    const router = renderAt('/regras-prazo');
    await screen.findByRole('heading', { level: 1, name: 'Regras de prazo' });
    const abas = screen.getByRole('navigation', { name: 'Agenda' });
    expect(abas.querySelector('a[href="/regras-prazo"]')).toHaveAttribute('aria-current', 'page');

    await user.click(abas.querySelector('a[href="/agenda-fornecedores"]') as HTMLElement);
    expect(router.state.location.pathname).toBe('/agenda-fornecedores');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Agenda de fornecedores' }),
    ).toBeVisible();
  });

  it('a troca de aba mantém o contexto da loja', async () => {
    const user = userEvent.setup();
    const router = renderAt({
      pathname: '/agenda-fornecedores',
      state: { lojaId: 'loja-003', origem: 'mapa' },
    });
    await screen.findByRole('heading', { level: 1, name: 'Agenda de fornecedores' });
    await user.click(
      within(screen.getByRole('navigation', { name: 'Agenda' })).getByRole('link', {
        name: 'Regras de prazo',
      }),
    );
    expect(router.state.location.pathname).toBe('/regras-prazo');
    expect(router.state.location.state).toMatchObject({
      lojaId: 'loja-003',
      origem: 'mapa',
      de: 'agenda',
    });
  });

  it('o cabeçalho da Agenda não repete o link Regras de prazo; só a aba leva às regras', async () => {
    renderAt({ pathname: '/agenda-fornecedores', state: { lojaId: 'loja-003', origem: 'mapa' } });
    await screen.findByRole('heading', { level: 1, name: 'Agenda de fornecedores' });
    const links = screen.getAllByRole('link', { name: 'Regras de prazo' });
    expect(links).toHaveLength(1);
    expect(links[0]?.closest('nav')).toBe(screen.getByRole('navigation', { name: 'Agenda' }));
    expect(screen.getByRole('link', { name: 'Voltar para a ficha da loja' })).toBeInTheDocument();
  });

  it('as outras telas não mostram as abas', async () => {
    renderAt('/lojas');
    await screen.findByRole('heading', { level: 1, name: 'Lojas' });
    expect(screen.queryByRole('navigation', { name: 'Agenda' })).not.toBeInTheDocument();
  });
});
