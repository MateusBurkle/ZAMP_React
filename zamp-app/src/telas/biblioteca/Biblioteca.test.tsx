/**
 * Testes: Tela Biblioteca
 * Vitest + Testing Library
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { Procedimento } from '../../tipos/procedimento.ts';
import Biblioteca from './Biblioteca.tsx';
import {
  obterTodosProcedimentos,
  obterCategorias,
  estadoValidacao,
  ehConfirmadoKpi,
  temPassoPendenteKpi,
} from '../../servicos/procedimentos-servico.ts';
import { alternarFavorito, registrarRecente } from '../../servicos/favoritos-servico.ts';

describe('Tela: Biblioteca', () => {
  const renderBiblioteca = () =>
    render(
      <MemoryRouter>
        <Biblioteca />
      </MemoryRouter>,
    );

  it('renderiza o cabeçalho do protótipo', () => {
    const { container } = renderBiblioteca();
    expect(screen.getByRole('heading', { level: 1, name: 'Procedimentos' })).toBeInTheDocument();
    expect(screen.getByText('Catálogo')).toBeInTheDocument();
    expect(container.querySelector('section.pg3.pg-procedimentos > header.h4x')).not.toBeNull();
  });

  it('renderiza 4 KPIs', () => {
    const { container } = renderBiblioteca();
    expect(container.querySelectorAll('.rd-kpis > .rd-kpi')).toHaveLength(4);
    expect(screen.getByText('Com passos a confirmar')).toBeInTheDocument();
  });

  it('KPI "Em revisão" é botão de filtro: valor 0, rodapé do time e aria-pressed', () => {
    const { container } = renderBiblioteca();
    const cartao = screen.getByRole('button', { name: 'Filtrar: Em revisão, 0' });
    expect(cartao.tagName).toBe('BUTTON');
    expect(cartao).toHaveAttribute('type', 'button');
    expect(cartao).toHaveAttribute('aria-pressed', 'false');
    expect(cartao).toHaveClass('rd-kpi', 'rd-kpi-filtro');
    expect(cartao.querySelector('b')).toHaveTextContent('0');
    expect(within(cartao).getByText('criados pelo time')).toBeInTheDocument();
    expect(cartao.querySelector('.rd-ki.b path')).toHaveAttribute('d', 'M4 20h4L19 9l-4-4L4 16z');
    expect(container.querySelectorAll('.rd-kpis > button.rd-kpi-filtro')).toHaveLength(3);
  });

  it('lista os 33 procedimentos do catálogo (sem complementares duplicados) e 0 do time', () => {
    renderBiblioteca();
    expect(screen.getByText('33 do catálogo · 0 do time')).toBeInTheDocument();
    expect(screen.getByText(/33 procedimentos/)).toBeInTheDocument();
  });

  it('renderiza abas de vista e o botão Novo procedimento para /cadastro', () => {
    renderBiblioteca();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Novo procedimento/ })).toHaveAttribute(
      'href',
      '/cadastro',
    );
  });

  it('renderiza os filtros em form.pc2-filt com role="search"', () => {
    renderBiblioteca();
    const form = screen.getByRole('search');
    expect(form).toHaveClass('pc2-filt');
    expect(screen.getByLabelText('Pesquisar')).toBeInTheDocument();
    expect(screen.getByLabelText('Sistema')).toBeInTheDocument();
    expect(screen.getByLabelText('Validação')).toBeInTheDocument();
    expect(screen.getByLabelText('Categoria')).toBeInTheDocument();
  });

  it('mostra 12 cartões por página e contador em role="status"', () => {
    const { container } = renderBiblioteca();
    expect(container.querySelectorAll('.pc2-grid > li.pc2')).toHaveLength(12);
    expect(screen.getByText(/mostrando 1 a 12/)).toBeInTheDocument();
  });

  it('cartão é link para o detalhe e tem faixa pela validação', () => {
    const { container } = renderBiblioteca();
    const cartao = container.querySelector('li.pc2') as HTMLElement;
    expect(cartao.className).toMatch(/\b(ok|warn|bad)\b/);
    const link = cartao.querySelector('a.pc2-m');
    expect(link?.getAttribute('href')).toMatch(/^\/biblioteca\/.+/);
    expect(cartao.querySelector('.pc2-sys')).not.toBeNull();
    expect(cartao.querySelector('.pc2-go')).not.toBeNull();
    const estrela = cartao.querySelector('.star-btn');
    expect(estrela?.tagName).toBe('BUTTON');
    expect(estrela?.previousElementSibling).toBe(link);
  });

  it('pagina com .pg2 e avança para a página 2', () => {
    const { container } = renderBiblioteca();
    const nav = container.querySelector('nav.pg2') as HTMLElement;
    expect(within(nav).getByText('← Anterior')).toHaveClass('dis');
    fireEvent.click(within(nav).getByRole('button', { name: '2' }));
    expect(screen.getByText(/mostrando 13 a 24/)).toBeInTheDocument();
  });

  it('filtra pela pesquisa e mostra estado vazio', () => {
    renderBiblioteca();
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'zzzxxqq' } });
    expect(screen.getByText(/0 procedimentos/)).toBeInTheDocument();
    expect(screen.getByText(/Nenhum procedimento encontrado/)).toBeInTheDocument();
  });

  it('não tem estrutura de transbordo: sem grid de 1 coluna fixa nem larguras fixas', () => {
    const { container } = renderBiblioteca();
    const campos = container.querySelectorAll<HTMLElement>('.pc2-filt .field');
    expect(campos.length).toBe(4);
    campos.forEach((c) => {
      expect(c.style.width).toBe('');
      expect(c.style.minWidth === '' || c.style.minWidth === '0px').toBe(true);
    });
    expect(container.querySelector('.biblioteca, .biblioteca__filtros')).toBeNull();
  });

  describe('filtro Validação (regra overall do protótipo)', () => {
    const todos = obterTodosProcedimentos();
    const esperado = (e: string) => todos.filter((p) => estadoValidacao(p) === e).length;
    const selos = (c: HTMLElement) =>
      Array.from(c.querySelectorAll('.pc2-st span')).map((x) => x.textContent);

    it('oferece Todas, Confirmado, Inferido e Pendente de validação', () => {
      renderBiblioteca();
      const opcoes = within(screen.getByLabelText('Validação')).getAllByRole('option');
      expect(opcoes.map((o) => o.textContent)).toEqual([
        'Todas',
        'Confirmado',
        'Inferido',
        'Pendente de validação',
      ]);
    });

    it.each([
      ['CONFIRMADO', 'Confirmado', 'ok'],
      ['INFERIDO', 'Inferido', 'warn'],
      ['PENDENTE', 'Pendente de validação', 'bad'],
    ])('filtra %s e mostra o selo %s', (valor, texto, classe) => {
      const { container } = renderBiblioteca();
      fireEvent.change(screen.getByLabelText('Validação'), { target: { value: valor } });
      const n = esperado(valor);
      expect(n).toBeGreaterThan(0);
      expect(screen.getByText(new RegExp(`${n} procedimentos?`))).toBeInTheDocument();
      const cartoes = container.querySelectorAll<HTMLElement>('.pc2-grid > li.pc2');
      expect(cartoes.length).toBe(Math.min(n, 12));
      cartoes.forEach((c) => {
        expect(c).toHaveClass(classe);
        expect(selos(c)).toEqual([texto]);
      });
    });

    it('não exibe o selo inventado "Sem passos"', () => {
      renderBiblioteca();
      expect(screen.queryByText('Sem passos')).toBeNull();
    });
  });

  it('exibe o nome do sistema como no protótipo (SOMA em maiúsculas) no cartão e no filtro', () => {
    const { container } = renderBiblioteca();
    const nomes = Array.from(container.querySelectorAll('.pc2-sys')).map((x) => x.textContent);
    expect(nomes).toContain('SOMA');
    expect(nomes).not.toContain('soma');
    expect(
      within(screen.getByLabelText('Sistema')).getByRole('option', { name: 'SOMA' }),
    ).toHaveValue('soma');
  });
});

describe('Tela: Biblioteca - Favoritos e Recentes', () => {
  afterEach(() => window.localStorage.clear());

  const montar = () =>
    render(
      <MemoryRouter>
        <Biblioteca />
      </MemoryRouter>,
    );
  const primeiro = () => obterTodosProcedimentos()[0] as Procedimento;
  const estrelaDe = (nome: string) =>
    screen.getByRole('button', { name: (rotulo) => rotulo.endsWith(`favoritos: ${nome}`) });

  it('estrela alterna favorito, atualiza a contagem e não navega', () => {
    montar();
    const p = primeiro();
    const estrela = estrelaDe(p.name);
    expect(estrela).toHaveAttribute('aria-pressed', 'false');
    expect(estrela).toHaveAttribute('aria-label', `Adicionar aos favoritos: ${p.name}`);
    fireEvent.click(estrela);
    expect(estrelaDe(p.name)).toHaveAttribute('aria-pressed', 'true');
    expect(estrelaDe(p.name)).toHaveAttribute('aria-label', `Remover dos favoritos: ${p.name}`);
    expect(screen.getByRole('tab', { name: /Favoritos/ })).toHaveTextContent('Favoritos 1');
    fireEvent.click(estrelaDe(p.name));
    expect(screen.getByRole('tab', { name: /Favoritos/ })).toHaveTextContent('Favoritos 0');
  });

  it('a aba Favoritos lista só os favoritos e persiste após recarregar', () => {
    const { unmount } = montar();
    const p = primeiro();
    fireEvent.click(estrelaDe(p.name));
    unmount();
    const { container } = montar();
    expect(screen.getByRole('tab', { name: /Favoritos/ })).toHaveTextContent('Favoritos 1');
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    const cartoes = container.querySelectorAll('li.pc2');
    expect(cartoes).toHaveLength(1);
    expect(cartoes[0]?.textContent).toContain(p.name);
  });

  it('abas vazias mostram os textos do protótipo', () => {
    montar();
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(screen.getByText('Nenhum favorito ainda')).toBeInTheDocument();
    expect(
      screen.getByText('Toque na estrela de um procedimento para fixá-lo aqui.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Recentes/ }));
    expect(screen.getByText('Nada visto recentemente')).toBeInTheDocument();
    expect(
      screen.getByText('Os procedimentos que você abrir aparecem aqui, só neste navegador.'),
    ).toBeInTheDocument();
  });

  it('a aba Recentes lista os procedimentos abertos, com contagem real', () => {
    const [a, b] = obterTodosProcedimentos();
    registrarRecente((a as Procedimento).id);
    registrarRecente((b as Procedimento).id);
    const { container } = montar();
    expect(screen.getByRole('tab', { name: /Recentes/ })).toHaveTextContent('Recentes 2');
    fireEvent.click(screen.getByRole('tab', { name: /Recentes/ }));
    expect(container.querySelectorAll('li.pc2')).toHaveLength(2);
  });

  it('combina a aba Favoritos com a busca', () => {
    const [a, b] = obterTodosProcedimentos();
    alternarFavorito((a as Procedimento).id);
    alternarFavorito((b as Procedimento).id);
    const { container } = montar();
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(container.querySelectorAll('li.pc2')).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'zzzxxqq' } });
    expect(container.querySelectorAll('li.pc2')).toHaveLength(0);
    expect(screen.getByRole('tab', { name: /Favoritos/ })).toHaveTextContent('Favoritos 2');
  });

  it('favoritar pelo teclado (Enter/Espaço) é nativo do button', () => {
    montar();
    const estrela = estrelaDe(primeiro().name);
    expect(estrela.tagName).toBe('BUTTON');
    expect(estrela).toHaveAttribute('type', 'button');
  });
});

describe('Tela: Biblioteca - KPIs como filtro', () => {
  afterEach(() => window.localStorage.clear());
  const montar = () =>
    render(
      <MemoryRouter>
        <Biblioteca />
      </MemoryRouter>,
    );
  const todos = obterTodosProcedimentos();
  const nConf = todos.filter(ehConfirmadoKpi).length;
  const nPend = todos.filter(temPassoPendenteKpi).length;
  const kpiConf = () => screen.getByRole('button', { name: `Filtrar: Confirmados, ${nConf}` });
  const kpiPend = () =>
    screen.getByRole('button', { name: `Filtrar: Com passos a confirmar, ${nPend}` });
  const nomesTotal = (c: HTMLElement) => c.querySelectorAll('li.pc2').length;

  it('KPI é button com aria-pressed e contagem igual aos cartões', () => {
    const { container } = montar();
    expect(kpiConf().tagName).toBe('BUTTON');
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(kpiConf());
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'true');
    expect(nomesTotal(container)).toBe(Math.min(nConf, 12));
    expect(screen.getByRole('status')).toHaveTextContent(new RegExp(`^${nConf} procedimentos?`));
    expect(kpiConf()).toHaveTextContent(String(nConf));
    fireEvent.click(kpiConf());
    fireEvent.click(kpiPend());
    expect(screen.getByRole('status')).toHaveTextContent(new RegExp(`^${nPend} procedimentos?`));
    expect(nomesTotal(container)).toBe(Math.min(nPend, 12));
  });

  it('segundo clique desativa e clicar no outro KPI troca o filtro', () => {
    montar();
    fireEvent.click(kpiConf());
    fireEvent.click(kpiConf());
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent(/^33 procedimentos/);
    fireEvent.click(kpiConf());
    fireEvent.click(kpiPend());
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
    expect(kpiPend()).toHaveAttribute('aria-pressed', 'true');
  });

  it('combina com busca, volta à página 1 e Limpar filtros desativa', () => {
    montar();
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByRole('status')).toHaveTextContent(/mostrando 13 a/);
    fireEvent.click(kpiConf());
    expect(screen.getByRole('status')).toHaveTextContent(/mostrando 1 a/);
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'zzzxxqq' } });
    expect(screen.getByText(/Nenhum procedimento encontrado/)).toBeInTheDocument();
    expect(kpiConf()).toHaveTextContent(String(nConf));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent(/^33 procedimentos/);
  });

  it('combina com a aba Favoritos', () => {
    const alvo = todos.find(ehConfirmadoKpi) as Procedimento;
    const outro = todos.find((p) => !ehConfirmadoKpi(p)) as Procedimento;
    alternarFavorito(alvo.id);
    alternarFavorito(outro.id);
    const { container } = montar();
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(nomesTotal(container)).toBe(2);
    fireEvent.click(kpiConf());
    expect(nomesTotal(container)).toBe(1);
    expect(container.querySelector('li.pc2')?.textContent).toContain(alvo.name);
  });

  it('funciona por teclado (Enter e Espaço)', async () => {
    const user = userEvent.setup();
    montar();
    await user.tab();
    kpiConf().focus();
    await user.keyboard('{Enter}');
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard(' ');
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('Tela: Biblioteca - KPI Em revisão (0 itens não restringe a lista)', () => {
  afterEach(() => window.localStorage.clear());
  const montar = () =>
    render(
      <MemoryRouter>
        <Biblioteca />
      </MemoryRouter>,
    );
  const kpiRev = () => screen.getByRole('button', { name: 'Filtrar: Em revisão, 0' });
  const kpiConf = () => screen.getByRole('button', { name: /^Filtrar: Confirmados/ });
  const nCartoes = (c: HTMLElement) => c.querySelectorAll('li.pc2').length;

  it('ativa e desativa por clique; com 0 itens mantém os 33, sem vazio nem erro', () => {
    const { container } = montar();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
    fireEvent.click(kpiRev());
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('33 procedimentos · mostrando 1 a 12');
    expect(nCartoes(container)).toBe(12);
    expect(container.querySelector('.empty-state')).toBeNull();
    expect(screen.queryByText(/Nenhum procedimento/)).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(kpiRev()).toHaveTextContent('0');
    expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeInTheDocument();
    fireEvent.click(kpiRev());
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
  });

  it('troca com os outros KPIs; Limpar filtros e Procedimentos desativam', () => {
    montar();
    fireEvent.click(kpiRev());
    fireEvent.click(kpiConf());
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'false');
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(kpiRev());
    expect(kpiConf()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(kpiRev());
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar todos os procedimentos, 33' }));
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'false');
  });

  it('respeita a busca e a aba quando ativo', () => {
    const { container } = montar();
    fireEvent.click(kpiRev());
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'zzzxxqq' } });
    expect(screen.getByText(/Nenhum procedimento encontrado/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: '' } });
    expect(nCartoes(container)).toBe(12);
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(screen.getByText('Nenhum favorito ainda')).toBeInTheDocument();
  });

  it('funciona por teclado (Enter e Espaço) e mantém o foco no botão', async () => {
    const user = userEvent.setup();
    montar();
    kpiRev().focus();
    await user.keyboard('{Enter}');
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'true');
    expect(kpiRev()).toHaveFocus();
    await user.keyboard(' ');
    expect(kpiRev()).toHaveAttribute('aria-pressed', 'false');
    expect(kpiRev()).toHaveFocus();
  });

  it('entra na ordem de Tab', async () => {
    const user = userEvent.setup();
    montar();
    for (let i = 0; i < 4; i++) await user.tab();
    expect(kpiRev()).toHaveFocus();
  });
});

describe('Tela: Biblioteca - KPI Procedimentos mostra todos', () => {
  afterEach(() => window.localStorage.clear());
  const montar = () =>
    render(
      <MemoryRouter>
        <Biblioteca />
      </MemoryRouter>,
    );
  const kpiTodos = () => screen.getByRole('button', { name: 'Mostrar todos os procedimentos, 33' });
  const status = () => screen.getByRole('status');
  const confirmado = () => screen.getByRole('button', { name: /^Filtrar: Confirmados/ });
  const semFiltros = () => {
    expect(status()).toHaveTextContent(/^33 procedimentos · mostrando 1 a 12/);
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
    expect(screen.getByRole('tab', { name: /Todos/ })).toHaveAttribute('aria-selected', 'true');
  };

  it('é button sem aria-pressed e sem estado ativo', () => {
    montar();
    expect(kpiTodos().tagName).toBe('BUTTON');
    expect(kpiTodos()).toHaveAttribute('type', 'button');
    expect(kpiTodos()).not.toHaveAttribute('aria-pressed');
    expect(kpiTodos()).toHaveTextContent('33 do catálogo · 0 do time');
  });

  it('reseta a partir de KPI ativo', () => {
    montar();
    fireEvent.click(confirmado());
    fireEvent.click(kpiTodos());
    expect(confirmado()).toHaveAttribute('aria-pressed', 'false');
    semFiltros();
  });

  it('reseta a partir de busca e filtros', () => {
    montar();
    fireEvent.change(screen.getByLabelText('Pesquisar'), { target: { value: 'zzzxxqq' } });
    fireEvent.change(screen.getByLabelText('Validação'), { target: { value: 'CONFIRMADO' } });
    fireEvent.change(screen.getByLabelText('Categoria'), {
      target: { value: obterCategorias()[0] },
    });
    fireEvent.click(kpiTodos());
    expect(screen.getByLabelText('Pesquisar')).toHaveValue('');
    expect(screen.getByLabelText('Validação')).toHaveValue('');
    expect(screen.getByLabelText('Categoria')).toHaveValue('');
    expect(screen.getByLabelText('Sistema')).toHaveValue('');
    semFiltros();
  });

  it('reseta a partir da aba Favoritos', () => {
    alternarFavorito((obterTodosProcedimentos()[0] as Procedimento).id);
    montar();
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(status()).toHaveTextContent(/^1 procedimento/);
    fireEvent.click(kpiTodos());
    semFiltros();
  });

  it('reseta a partir da página 2 e mantém os números dos KPIs', () => {
    montar();
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(status()).toHaveTextContent(/mostrando 13 a/);
    fireEvent.click(kpiTodos());
    semFiltros();
    expect(kpiTodos()).toHaveTextContent('33');
  });

  it('funciona por teclado e mantém o foco no botão', async () => {
    const user = userEvent.setup();
    montar();
    fireEvent.click(confirmado());
    kpiTodos().focus();
    await user.keyboard('{Enter}');
    semFiltros();
    expect(kpiTodos()).toHaveFocus();
    fireEvent.click(confirmado());
    await user.keyboard(' ');
    semFiltros();
    expect(kpiTodos()).toHaveFocus();
  });
});
