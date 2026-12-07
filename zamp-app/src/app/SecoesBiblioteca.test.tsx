import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listarGravacoes } from '../servicos/gravacoes-servico.ts';
import { obterTodosProcedimentos } from '../servicos/procedimentos-servico.ts';
import * as secoesServico from '../servicos/secoes-biblioteca-servico.ts';
import { CHAVE_PROCEDIMENTOS_TIME } from '../servicos/procedimentos-time-servico.ts';
import { routes } from './rotas.tsx';
import { getSecaoBibliotecaAtual } from './secoes-biblioteca.ts';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

const BARRA = 'Seções da Biblioteca';

function getBarra() {
  return screen.getByRole('navigation', { name: BARRA });
}

function getItem(nome: RegExp) {
  return within(getBarra()).getByRole('link', { name: nome });
}

async function primeiraGravacaoId(): Promise<string> {
  const [gravacao] = await listarGravacoes();
  if (!gravacao) throw new Error('Nenhuma gravação disponível nos dados.');
  return gravacao.id;
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getSecaoBibliotecaAtual', () => {
  it.each([
    ['/biblioteca', 'procedimentos'],
    ['/sistemas', 'sistemas'],
    ['/gravacoes', 'gravacoes'],
    ['/gravacoes/qualquer-id', 'gravacoes'],
    ['/dados', 'dados'],
    ['/dados/', 'dados'],
  ])('%s pertence à seção %s', (path, chave) => {
    expect(getSecaoBibliotecaAtual(path)?.key).toBe(chave);
  });

  it.each([
    '/',
    '/biblioteca/proc-1',
    '/cadastro',
    '/demandas',
    '/mapa',
    '/implantacoes',
    '/ajuda',
  ])('%s não pertence a nenhuma seção', (path) => {
    expect(getSecaoBibliotecaAtual(path)).toBeNull();
  });
});

describe('barra "Seções da Biblioteca" no layout', () => {
  it.each([
    ['/biblioteca', /^Procedimentos/],
    ['/sistemas', /^Sistemas/],
    ['/sistemas?sis=soma', /^Sistemas/],
    ['/gravacoes', /^Gravações/],
    ['/dados', /^Dados/],
  ])('%s mostra a barra com o item certo ativo', async (path, ativo) => {
    renderAt(path);
    const barra = await screen.findByRole('navigation', { name: BARRA });

    const links = within(barra).getAllByRole('link');
    expect(links).toHaveLength(4);
    const atuais = links.filter((l) => l.getAttribute('aria-current') === 'page');
    expect(atuais).toHaveLength(1);
    expect(atuais[0]).toHaveAccessibleName(ativo);
    expect(atuais[0]).toHaveClass('rd-sub-i', 'on');
    links
      .filter((l) => l !== atuais[0])
      .forEach((l) => {
        expect(l).not.toHaveClass('on');
        expect(l).not.toHaveAttribute('aria-current');
      });

    // O menu lateral continua destacando "Biblioteca".
    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const ativosMenu = within(menu)
      .getAllByRole('link')
      .filter((l) => l.getAttribute('aria-current') === 'page');
    expect(ativosMenu).toHaveLength(1);
    expect(ativosMenu[0]).toHaveAccessibleName('Biblioteca');
  });

  it('/gravacoes/:id conta como Gravações', async () => {
    renderAt(`/gravacoes/${await primeiraGravacaoId()}`);
    await screen.findByRole('navigation', { name: BARRA });
    expect(getItem(/^Gravações/)).toHaveAttribute('aria-current', 'page');
  });

  it.each(['/', '/demandas', '/mapa', '/implantacoes', '/cadastro', '/ajuda'])(
    '%s não mostra a barra',
    async (path) => {
      renderAt(path);
      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByRole('navigation', { name: BARRA })).not.toBeInTheDocument();
    },
  );

  it('/biblioteca/:id (modo foco) não mostra a barra', async () => {
    const [procedimento] = obterTodosProcedimentos();
    if (!procedimento) throw new Error('Nenhum procedimento disponível nos dados.');
    renderAt(`/biblioteca/${procedimento.id}`);
    await screen.findByRole('heading', { level: 1, name: procedimento.name });
    expect(screen.queryByRole('navigation', { name: BARRA })).not.toBeInTheDocument();
  });

  it('cada item leva à rota da seção, com ícone, nome e contador', async () => {
    renderAt('/gravacoes');
    await screen.findByRole('navigation', { name: BARRA });

    const esperados: [RegExp, string][] = [
      [/^Procedimentos/, '/biblioteca'],
      [/^Sistemas/, '/sistemas'],
      [/^Gravações/, '/gravacoes'],
      [/^Dados/, '/dados'],
    ];
    for (const [nome, href] of esperados) {
      const link = getItem(nome);
      expect(link).toHaveAttribute('href', href);
      expect(link.querySelector('svg.i3')).not.toBeNull();
      expect(link.querySelector('b')).not.toBeNull();
    }
  });

  it('navega para a seção ao clicar e marca o novo item', async () => {
    const usuario = userEvent.setup();
    const router = renderAt('/gravacoes');
    await screen.findByRole('navigation', { name: BARRA });

    await usuario.click(getItem(/^Sistemas/));

    expect(router.state.location.pathname).toBe('/sistemas');
    await waitFor(() => expect(getItem(/^Sistemas/)).toHaveAttribute('aria-current', 'page'));
  });

  it('itens alcançáveis por teclado (Tab), na ordem da barra', async () => {
    const usuario = userEvent.setup();
    renderAt('/dados');
    await screen.findByRole('navigation', { name: BARRA });

    const links = within(getBarra()).getAllByRole('link');
    links[0]?.focus();
    expect(links[0]).toHaveFocus();
    for (const link of links.slice(1)) {
      await usuario.tab();
      expect(link).toHaveFocus();
    }
  });
});

describe('contadores', () => {
  it('mostra os totais dos serviços: catálogo + time, sistemas, gravações e dados', async () => {
    renderAt('/biblioteca');
    await screen.findByRole('navigation', { name: BARRA });

    const catalogo = obterTodosProcedimentos().length;
    await waitFor(() => expect(getItem(/^Gravações/)).toHaveTextContent('Gravações4'));
    expect(getItem(/^Procedimentos/)).toHaveTextContent(`Procedimentos${catalogo}`);
    expect(getItem(/^Sistemas/)).toHaveTextContent('Sistemas10');
    expect(getItem(/^Dados/)).toHaveTextContent('Dados17');
    expect(getBarra()).toHaveAttribute('aria-busy', 'false');
  });

  it('soma os procedimentos do time ao catálogo', async () => {
    const linha = {
      id: 'time-ficticio-1',
      codigo: 'TIME-001',
      nome: 'Procedimento fictício',
      sistema: 'sistema-ficticio',
      passos: [],
      status: 'rascunho',
    };
    localStorage.setItem(CHAVE_PROCEDIMENTOS_TIME, JSON.stringify([linha]));
    const esperado = obterTodosProcedimentos().length + 1;

    renderAt('/sistemas');
    await screen.findByRole('navigation', { name: BARRA });
    await waitFor(() =>
      expect(getItem(/^Procedimentos/)).toHaveTextContent(`Procedimentos${esperado}`),
    );
  });

  it('mostra "…" enquanto carrega', async () => {
    vi.spyOn(secoesServico, 'contarSecoesBiblioteca').mockReturnValue(new Promise(() => {}));
    renderAt('/dados');
    const barra = await screen.findByRole('navigation', { name: BARRA });

    within(barra)
      .getAllByRole('link')
      .forEach((l) => expect(l.querySelector('b')).toHaveTextContent('…'));
    expect(barra).toHaveAttribute('aria-busy', 'true');
  });

  it('mostra "…" se a contagem falhar, sem esconder a barra', async () => {
    const espiao = vi
      .spyOn(secoesServico, 'contarSecoesBiblioteca')
      .mockRejectedValue(new Error('falha simulada'));
    renderAt('/dados');
    const barra = await screen.findByRole('navigation', { name: BARRA });

    await waitFor(() => expect(espiao).toHaveBeenCalled());
    within(barra)
      .getAllByRole('link')
      .forEach((l) => expect(l.querySelector('b')).toHaveTextContent('…'));
    expect(getItem(/^Dados/)).toHaveAttribute('href', '/dados');
  });
});

describe('menu lateral com barra final na rota', () => {
  function ativosDoMenu() {
    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    return within(menu)
      .getAllByRole('link')
      .filter((l) => l.getAttribute('aria-current') === 'page');
  }

  it('/biblioteca/ destaca "Biblioteca" e mostra a barra em Procedimentos', async () => {
    renderAt('/biblioteca/');
    await screen.findByRole('navigation', { name: BARRA });
    expect(getItem(/^Procedimentos/)).toHaveAttribute('aria-current', 'page');
    const ativos = ativosDoMenu();
    expect(ativos).toHaveLength(1);
    expect(ativos[0]).toHaveAccessibleName('Biblioteca');
  });

  it.each([
    ['/', 'Início'],
    ['/demandas/', 'Demandas'],
    ['/implantacoes', 'Implantações'],
  ])('%s continua destacando "%s"', async (path, nome) => {
    renderAt(path);
    await screen.findByRole('heading', { level: 1 });
    const ativos = ativosDoMenu();
    expect(ativos).toHaveLength(1);
    expect(ativos[0]).toHaveAccessibleName(nome);
  });
});

/*
 * Rolagem da barra no celular. O jsdom não calcula layout; as medidas são simuladas:
 * a barra mostra 250px de 600px, cada item tem 150px (item i ocupa i*150 até i*150+150, menos
 * a rolagem da barra) e a barra não tem padding no jsdom.
 */
describe('rolagem da barra em telas estreitas', () => {
  const VISIVEL = 250;
  const LARGURA_ITEM = 150;
  const originais: [object, string, PropertyDescriptor | undefined][] = [];

  function simular(prototipo: object, nome: string, valor: PropertyDescriptor) {
    originais.push([prototipo, nome, Object.getOwnPropertyDescriptor(prototipo, nome)]);
    Object.defineProperty(prototipo, nome, { configurable: true, ...valor });
  }

  function ehBarra(el: Element): el is HTMLElement {
    return el.tagName === 'NAV' && el.classList.contains('rd-sub');
  }

  function caixa(left: number, width: number): DOMRect {
    return {
      left,
      right: left + width,
      width,
      top: 0,
      bottom: 40,
      height: 40,
      x: left,
      y: 0,
    } as DOMRect;
  }

  function simularLayout(comRolagem: boolean) {
    const original = Element.prototype.getBoundingClientRect;
    simular(Element.prototype, 'clientWidth', {
      get(this: Element) {
        return ehBarra(this) ? VISIVEL : 0;
      },
    });
    simular(Element.prototype, 'scrollWidth', {
      get(this: Element) {
        if (!ehBarra(this)) return 0;
        return comRolagem ? this.children.length * LARGURA_ITEM : VISIVEL;
      },
    });
    simular(Element.prototype, 'getBoundingClientRect', {
      value(this: Element) {
        if (ehBarra(this)) return caixa(0, VISIVEL);
        const barra = this.parentElement;
        if (barra && ehBarra(barra)) {
          const indice = Array.from(barra.children).indexOf(this);
          return caixa(indice * LARGURA_ITEM - barra.scrollLeft, LARGURA_ITEM);
        }
        return original.call(this);
      },
    });
  }

  afterEach(() => {
    for (const [prototipo, nome, descritor] of originais.reverse()) {
      if (descritor) Object.defineProperty(prototipo, nome, descritor);
      else Reflect.deleteProperty(prototipo, nome);
    }
    originais.length = 0;
  });

  it.each([
    ['/biblioteca', 0],
    ['/sistemas', 2 * LARGURA_ITEM - VISIVEL],
    ['/gravacoes', 3 * LARGURA_ITEM - VISIVEL],
    ['/dados', 4 * LARGURA_ITEM - VISIVEL],
  ])('%s: rola só a barra até o item ativo (scrollLeft %i)', async (path, esperado) => {
    simularLayout(true);
    const rolarJanela = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderAt(path);
    const barra = await screen.findByRole('navigation', { name: BARRA });
    await waitFor(() => expect(barra).toHaveAttribute('aria-busy', 'false'));

    expect(barra.scrollLeft).toBe(esperado);
    const ativo = within(barra).getByRole('link', { current: 'page' });
    const caixaAtivo = ativo.getBoundingClientRect();
    expect(caixaAtivo.left).toBeGreaterThanOrEqual(0);
    expect(caixaAtivo.right).toBeLessThanOrEqual(VISIVEL);
    expect(rolarJanela).not.toHaveBeenCalled();
  });

  it('ao trocar de seção, rola a barra pelo caminho mais curto', async () => {
    simularLayout(true);
    // O layout volta a janela ao topo ao trocar de rota (comportamento dele, não da barra).
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const usuario = userEvent.setup();
    renderAt('/dados');
    const barra = await screen.findByRole('navigation', { name: BARRA });
    await waitFor(() => expect(barra.scrollLeft).toBe(4 * LARGURA_ITEM - VISIVEL));

    // Procedimentos está à esquerda, fora da área visível: a barra volta ao início.
    await usuario.click(getItem(/^Procedimentos/));
    await waitFor(() => expect(getItem(/^Procedimentos/)).toHaveAttribute('aria-current', 'page'));
    expect(barra.scrollLeft).toBe(0);

    // Sistemas (150 a 300) passa da borda direita (250): rola só o necessário.
    await usuario.click(getItem(/^Sistemas/));
    await waitFor(() => expect(getItem(/^Sistemas/)).toHaveAttribute('aria-current', 'page'));
    expect(barra.scrollLeft).toBe(2 * LARGURA_ITEM - VISIVEL);
  });

  it('sem rolagem própria (barra inteira visível), não mexe em nada', async () => {
    simularLayout(false);
    renderAt('/dados');
    const barra = await screen.findByRole('navigation', { name: BARRA });
    await waitFor(() => expect(barra).toHaveAttribute('aria-busy', 'false'));
    expect(barra.scrollLeft).toBe(0);
  });
});
