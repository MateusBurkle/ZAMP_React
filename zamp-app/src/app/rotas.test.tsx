import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { listarGravacoes } from '../servicos/gravacoes-servico.ts';
import { obterTodosProcedimentos } from '../servicos/procedimentos-servico.ts';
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
  ['/', 'Visão Executiva', 'Início', null],
  ['/biblioteca', 'Procedimentos', 'Biblioteca', '/ Biblioteca / Procedimentos'],
  ['/demandas', 'Demandas', 'Demandas', '/ Demandas'],
  ['/mapa', 'Mapa de lojas', 'Mapa', '/ Mapa de lojas'],
  ['/implantacoes', 'Implantações', 'Implantações', '/ Implantações'],
  ['/lojas', 'Lojas', 'Lojas', '/ Lojas'],
  ['/agenda-fornecedores', 'Agenda de fornecedores', 'Agenda', '/ Agenda'],
  ['/regras-prazo', 'Regras de prazo', 'Agenda', '/ Agenda'],
  ['/relatorio', 'Relatório', 'Relatório', '/ Relatório'],
  // Fora do menu, mas no grupo da Biblioteca do protótipo.
  ['/sistemas', 'Sistemas', 'Biblioteca', '/ Biblioteca / Sistemas'],
  ['/gravacoes', 'Gravações', 'Biblioteca', '/ Biblioteca / Gravações'],
  ['/dados', 'Por onde a informação passa', 'Biblioteca', '/ Biblioteca / Dados e papéis'],
  ['/cadastro', 'Como você quer começar?', 'Biblioteca', '/ Biblioteca / Procedimentos'],
  // Painel HORSE: item HORSE ativo; a tela não tem complemento de breadcrumb.
  ['/horse', 'Painel HORSE', 'HORSE', null],
  // Ajuda fica no rodapé do menu, sem destaque de item ativo.
  ['/ajuda', 'Como usar a ferramenta', null, '/ Guia de uso'],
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

      // A tela pode ter o próprio <header>; o da barra superior é o primeiro.
      const header = screen.getAllByRole('banner')[0] as HTMLElement;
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
  it('id existente: abre em modo foco com o nome do procedimento, sem cabeçalho e sem item ativo', async () => {
    const [procedimento] = obterTodosProcedimentos();
    if (!procedimento) throw new Error('Nenhum procedimento disponível nos dados.');
    renderAt(`/biblioteca/${procedimento.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: procedimento.name }),
    ).toBeInTheDocument();

    expect(screen.queryByText('Fidax · Caderno Técnico Operacional')).not.toBeInTheDocument();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks()).toHaveLength(0);
  });

  it('id inexistente: mostra "Procedimento não encontrado" com botão de voltar', async () => {
    renderAt('/biblioteca/proc-inexistente');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Procedimento não encontrado' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar para Biblioteca' })).toBeInTheDocument();

    expect(screen.queryByText('Fidax · Caderno Técnico Operacional')).not.toBeInTheDocument();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks()).toHaveLength(0);
  });
});

describe('/gravacoes/:id', () => {
  it('fica no grupo da Biblioteca: breadcrumb "/ Biblioteca / Gravações" e Biblioteca ativa', async () => {
    const [gravacao] = await listarGravacoes();
    if (!gravacao) throw new Error('Nenhuma gravação disponível nos dados.');
    renderAt(`/gravacoes/${gravacao.id}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: gravacao.title }),
    ).toBeInTheDocument();

    const activeLinks = getActiveLinks();
    expect(activeLinks).toHaveLength(1);
    expect(activeLinks[0]).toHaveAccessibleName('Biblioteca');
    expect(activeLinks[0]).toHaveAttribute('aria-current', 'page');

    const header = screen.getByRole('banner');
    expect(within(header).getByText('/ Biblioteca / Gravações')).toBeInTheDocument();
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

describe('rota /lojas/:id (Ficha da loja)', () => {
  it('abre a ficha dentro do layout e destaca o item Lojas do menu', async () => {
    window.localStorage.clear();
    renderAt('/lojas/loja-003');
    expect(await screen.findByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeVisible();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks().map((l) => l.textContent)).toEqual(['Lojas']);
  });

  it('id inexistente mostra "Loja não encontrada"', async () => {
    renderAt('/lojas/nao-existe');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja não encontrada' }),
    ).toBeVisible();
  });
});

describe('rota /lojas/:id/checklist (Checklist de abertura)', () => {
  it('abre o checklist dentro do layout e destaca o item Lojas do menu', async () => {
    window.localStorage.clear();
    renderAt('/lojas/loja-003/checklist');
    expect(await screen.findByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Itens do checklist' })).toBeVisible();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks().map((l) => l.textContent)).toEqual(['Lojas']);
  });

  it('id inexistente mostra "Loja não encontrada"', async () => {
    renderAt('/lojas/nao-existe/checklist');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja não encontrada' }),
    ).toBeVisible();
  });
});

describe('rota /lojas/:id/entrega (Entrega da loja)', () => {
  it('abre a entrega dentro do layout e destaca o item Lojas do menu', async () => {
    window.localStorage.clear();
    renderAt('/lojas/loja-003/entrega');
    expect(await screen.findByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Evidências' })).toBeVisible();
    expect(getMenu()).toBeInTheDocument();
    expect(getActiveLinks().map((l) => l.textContent)).toEqual(['Lojas']);
  });

  it('id inexistente mostra "Loja não encontrada"', async () => {
    renderAt('/lojas/nao-existe/entrega');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja não encontrada' }),
    ).toBeVisible();
  });
});
