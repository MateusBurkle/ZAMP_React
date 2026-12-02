import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from './rotas.tsx';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

function getMenu() {
  return screen.getByRole('navigation', { name: 'Menu principal' });
}

function getActiveLinks() {
  return within(getMenu())
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'page');
}

// Rota, título da tela, item do menu que fica ativo e complemento do breadcrumb.
const cases: [path: string, title: string, activeItem: string | null, crumb: string | null][] = [
  ['/', 'Início', 'Início', null],
  ['/biblioteca', 'Biblioteca de procedimentos', 'Biblioteca', '/ Biblioteca / Procedimentos'],
  ['/demandas', 'Demandas', 'Demandas', '/ Demandas'],
  ['/mapa', 'Mapa de lojas', 'Mapa', '/ Mapa visual'],
  ['/implantacoes', 'Implantações', 'Implantações', '/ Implantações'],
  // Fora do menu, mas no grupo da Biblioteca do protótipo.
  ['/sistemas', 'Sistemas', 'Biblioteca', '/ Biblioteca / Sistemas'],
  ['/gravacoes', 'Gravações', 'Biblioteca', '/ Biblioteca / Gravações'],
  ['/dados', 'Dados e papéis', 'Biblioteca', '/ Biblioteca / Dados e papéis'],
  ['/cadastro', 'Novo procedimento', 'Biblioteca', '/ Biblioteca / Procedimentos'],
  // Ajuda fica no rodapé do menu, sem destaque de item ativo.
  ['/ajuda', 'Guia de uso', null, '/ Guia de uso'],
];

describe('rotas do layout principal', () => {
  it.each(cases)(
    '%s renderiza "%s" e marca o item certo',
    async (path, title, activeItem, crumb) => {
      renderAt(path);

      expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();

      const activeLinks = getActiveLinks();
      if (activeItem) {
        expect(activeLinks).toHaveLength(1);
        expect(activeLinks[0]).toHaveAccessibleName(activeItem);
      } else {
        expect(activeLinks).toHaveLength(0);
      }

      const header = screen.getByRole('banner');
      expect(within(header).getByText('Fidax · Caderno Técnico Operacional')).toBeInTheDocument();
      if (crumb) {
        expect(within(header).getByText(crumb)).toBeInTheDocument();
      } else {
        expect(within(header).queryByText(/^\//)).not.toBeInTheDocument();
      }
    },
  );
});

describe('/biblioteca/:id', () => {
  it('abre em modo foco: mostra o id, sem cabeçalho e sem item ativo', async () => {
    renderAt('/biblioteca/proc-teste-42');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Detalhe do procedimento' }),
    ).toBeInTheDocument();
    expect(screen.getByText('proc-teste-42')).toBeInTheDocument();

    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks()).toHaveLength(0);
  });
});

describe('/entrar', () => {
  it('renderiza sem o menu e sem o cabeçalho', async () => {
    renderAt('/entrar');

    expect(await screen.findByRole('heading', { level: 1, name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });
});

describe('rota inexistente', () => {
  it('mostra "Página não encontrada" com link para o Início', async () => {
    renderAt('/rota-que-nao-existe');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para o Início' })).toHaveAttribute('href', '/');
    expect(getActiveLinks()).toHaveLength(0);
  });
});
