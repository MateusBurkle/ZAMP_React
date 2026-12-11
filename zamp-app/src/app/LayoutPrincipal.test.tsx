import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Icone from '../componentes/Icone.tsx';
import { routes } from './rotas.tsx';

function renderLayout(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  return { router, user };
}

const scrollTo = vi.fn();

beforeEach(() => {
  scrollTo.mockClear();
  window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
});

afterEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.mode;
});

describe('LayoutPrincipal: marca e menu', () => {
  it('mostra a marca Fidax com o subtítulo', async () => {
    renderLayout();

    const brand = await screen.findByRole('link', { name: 'Fidax · Caderno' });
    expect(brand).toHaveAttribute('href', '/');
    expect(within(brand).getByText('Fidax')).toBeInTheDocument();
    expect(within(brand).getByText('Caderno Técnico Operacional')).toBeInTheDocument();
  });

  it('o item HORSE abre /horse com o ícone da cabeça de cavalo', async () => {
    renderLayout();
    const menu = await screen.findByRole('navigation', { name: 'Menu principal' });
    const link = within(menu).getByRole('link', { name: 'HORSE' });
    expect(link).toHaveAttribute('href', '/horse');
    const { container } = render(<Icone name="horse" />);
    expect(link.querySelector('svg')?.innerHTML).toBe(container.querySelector('svg')?.innerHTML);
  });

  it('tem exatamente os itens do protótipo, na ordem', async () => {
    renderLayout();

    const menu = await screen.findByRole('navigation', { name: 'Menu principal' });
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      'Início',
      'Biblioteca',
      'Demandas',
      'Mapa',
      'Implantações',
      'Lojas',
      'Agenda',
      'HORSE',
      'Relatório',
    ]);

    const aside = screen.getByRole('complementary', { name: 'Seções do Caderno' });
    // Fora do menu principal, a lateral só tem a marca e o rodapé: Buscar, Ajuda e Tema.
    const otherItems = [
      ...within(aside).getAllByRole('link'),
      ...within(aside).getAllByRole('button'),
    ]
      .filter((element) => !menu.contains(element))
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map((element) => element.textContent);
    expect(otherItems).toEqual(['FidaxCaderno Técnico Operacional', 'Buscar', 'Ajuda', 'Tema']);
  });

  it('não mostra no menu as rotas que ficaram fora dele', async () => {
    renderLayout();

    const aside = await screen.findByRole('complementary', { name: 'Seções do Caderno' });
    for (const label of ['Sistemas', 'Gravações', 'Dados e papéis', 'Novo procedimento']) {
      expect(within(aside).queryByText(label)).not.toBeInTheDocument();
    }
  });

  it('Ajuda leva ao Guia de uso', async () => {
    const { router, user } = renderLayout();

    await user.click(await screen.findByRole('link', { name: 'Ajuda' }));
    expect(router.state.location.pathname).toBe('/ajuda');
  });
});

describe('LayoutPrincipal: cabeçalho', () => {
  it('mostra breadcrumb, usuário de demonstração e o campo de busca', async () => {
    renderLayout();

    const header = await screen.findByRole('banner');
    expect(within(header).getByText('Fidax · Caderno Técnico Operacional')).toBeInTheDocument();
    expect(within(header).getByText('Demonstração')).toBeInTheDocument();
    expect(within(header).getByText('Dados só neste navegador')).toBeInTheDocument();

    const search = within(header).getByRole('button', { name: /Buscar em tudo/ });
    expect(within(search).getByText('Ctrl K')).toBeInTheDocument();
  });
});

describe('LayoutPrincipal: busca', () => {
  it('abre com Ctrl K, fecha com Esc e devolve o foco', async () => {
    const { user } = renderLayout();

    const themeButton = await screen.findByRole('button', { name: 'Tema' });
    themeButton.focus();

    await user.keyboard('{Control>}k{/Control}');
    const dialog = screen.getByRole('dialog', { name: 'Buscar no Caderno' });
    expect(within(dialog).getByRole('combobox')).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(themeButton).toHaveFocus();
  });

  it('abre pelo botão Buscar do menu e pelo campo do cabeçalho', async () => {
    const { user } = renderLayout();

    await user.click(await screen.findByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('dialog', { name: 'Buscar no Caderno' })).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: /Buscar em tudo/ }));
    expect(screen.getByRole('dialog', { name: 'Buscar no Caderno' })).toBeInTheDocument();
  });

  it('filtra e navega com as setas e Enter', async () => {
    const { router, user } = renderLayout();

    await user.keyboard('{Control>}k{/Control}');
    // Escopo no diálogo: o Início também tem selects (filtros de Próximas inaugurações)
    const dialog = screen.getByRole('dialog', { name: 'Buscar no Caderno' });
    const input = within(dialog).getByRole('combobox');

    await user.type(input, 'sistemas');
    const options = within(dialog).getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Sistemas');

    await user.keyboard('{Enter}');
    expect(router.state.location.pathname).toBe('/sistemas');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra aviso quando nada é encontrado', async () => {
    const { user } = renderLayout();

    await user.keyboard('{Control>}k{/Control}');
    const dialog = screen.getByRole('dialog', { name: 'Buscar no Caderno' });
    await user.type(within(dialog).getByRole('combobox'), 'xyzxyz');
    expect(
      screen.getByText('Nada encontrado para “xyzxyz”. Tente outra palavra.'),
    ).toBeInTheDocument();
    expect(within(dialog).queryAllByRole('option')).toHaveLength(0);
  });
});

describe('LayoutPrincipal: tema', () => {
  it('alterna entre claro e escuro e guarda a preferência', async () => {
    const { user } = renderLayout();

    const button = await screen.findByRole('button', { name: 'Tema' });
    expect(document.documentElement.dataset.mode).toBe('light');
    expect(button).toHaveAttribute('title', 'Tema escuro');

    await user.click(button);
    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(button).toHaveAttribute('title', 'Tema claro');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem('zamp-tema')).toBe('dark');

    await user.click(button);
    expect(document.documentElement.dataset.mode).toBe('light');
  });
});

describe('LayoutPrincipal: troca de rota', () => {
  it('não rola nem move o foco no primeiro carregamento', async () => {
    renderLayout('/biblioteca');

    await screen.findByRole('banner');
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.getElementById('conteudo')).not.toHaveFocus();
  });

  it('ao mudar o pathname volta ao topo, sem animação, e leva o foco ao conteúdo', async () => {
    const { user } = renderLayout('/biblioteca');

    await user.click(await screen.findByRole('link', { name: 'Ajuda' }));
    await screen.findByRole('heading', { level: 1 });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
    expect(document.getElementById('conteudo')).toHaveFocus();
    expect(document.getElementById('conteudo')).toHaveAttribute('tabindex', '-1');
  });

  it('mudar só os parâmetros de busca não rola nem mexe no foco', async () => {
    const { router } = renderLayout('/cadastro');

    await screen.findByRole('banner');
    await act(() => router.navigate('/cadastro?passo=2'));
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('se a tela já moveu o foco para um elemento dela, o foco da tela prevalece', async () => {
    const { router } = renderLayout('/biblioteca');
    await screen.findByRole('banner');

    // Simula uma tela que atribui o foco no próprio efeito de montagem, antes do layout.
    const campo = document.createElement('button');
    campo.textContent = 'campo da tela';
    document.getElementById('conteudo')?.appendChild(campo);
    campo.focus();
    await act(() => router.navigate('/ajuda'));

    expect(scrollTo).toHaveBeenCalled();
    expect(campo).toHaveFocus();
  });
});
