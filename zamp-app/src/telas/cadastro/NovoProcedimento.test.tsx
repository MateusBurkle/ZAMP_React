/**
 * Testes: Tela Novo procedimento (ponto de partida; o editor está em EditorProcedimento.test.tsx)
 */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import { MODELOS } from './modelos-procedimento.ts';
import { obterTodosProcedimentos } from '../../servicos/procedimentos-servico.ts';
import { salvarProcedimentoDoTime } from '../../servicos/procedimentos-time-servico.ts';
import { novoRascunhoVazio, passoVazio } from './rascunho-utilitarios.ts';

const renderTela = () =>
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
        <Route path="/biblioteca" element={<p>Tela Biblioteca</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('Tela: Novo procedimento', () => {
  it('mostra cabeçalho, voltar e 3 cartões', () => {
    const { container } = renderTela();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll('.cr-opts > section.cr-opt')).toHaveLength(3);
    for (const t of ['Começar novo', 'A partir de um modelo', 'Copiar um existente']) {
      expect(screen.getByRole('heading', { level: 3, name: t })).toBeInTheDocument();
    }
  });

  it('lista os 5 modelos com nome e descrição', () => {
    renderTela();
    const card = screen
      .getByRole('heading', { name: 'A partir de um modelo' })
      .closest('section') as HTMLElement;
    expect(within(card).getAllByRole('button')).toHaveLength(5);
    for (const m of MODELOS) {
      expect(within(card).getByText(m.nome)).toBeInTheDocument();
    }
    expect(within(card).getByText(/Entrar, achar o menu certo.* 5 passos\./)).toBeInTheDocument();
  });

  it('filtra a cópia por nome ou sistema, sem acento, e mostra o vazio', async () => {
    const user = userEvent.setup();
    renderTela();
    const total = obterTodosProcedimentos().length;
    const card = screen
      .getByRole('heading', { name: 'Copiar um existente' })
      .closest('section') as HTMLElement;
    expect(within(card).getAllByRole('button')).toHaveLength(total);

    const busca = screen.getByRole('searchbox', { name: 'Buscar procedimento para copiar' });
    const alvo = obterTodosProcedimentos()[0];
    if (!alvo) throw new Error('catálogo vazio');
    await user.type(busca, alvo.name.toUpperCase());
    expect(within(card).getByText(alvo.name)).toBeInTheDocument();
    expect(within(card).getAllByRole('button').length).toBeLessThanOrEqual(total);

    await user.clear(busca);
    await user.type(busca, 'zzzz-inexistente');
    expect(within(card).queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText('Nada encontrado.')).toBeInTheDocument();
  });

  it('o link Procedimentos leva à Biblioteca', async () => {
    const user = userEvent.setup();
    renderTela();
    const voltar = screen.getByRole('link', { name: 'Procedimentos' });
    expect(voltar).toHaveAttribute('href', '/biblioteca');
    await user.click(voltar);
    expect(screen.getByText('Tela Biblioteca')).toBeInTheDocument();
  });

  it('escolhe por teclado e abre o editor', async () => {
    const user = userEvent.setup();
    renderTela();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Começar novo' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Entrada de material' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Novo procedimento' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
  });

  it('escolher um modelo abre o editor com o banner do modelo', async () => {
    const user = userEvent.setup();
    renderTela();
    await user.click(screen.getByRole('button', { name: /Acessar um sistema/ }));
    expect(screen.getByText('Modelo: Acessar um sistema')).toBeInTheDocument();
  });

  it('"Copiar um existente" lista o time primeiro e copia um item do time', async () => {
    const user = userEvent.setup();
    const res = salvarProcedimentoDoTime(
      {
        ...novoRascunhoVazio(),
        nome: 'Item do time fictício',
        sistema: 'outro',
        passos: [{ ...passoVazio(), titulo: 'Passo fictício' }],
      },
      'rascunho',
    );
    expect(res.ok).toBe(true);
    try {
      renderTela();
      const card = screen
        .getByRole('heading', { name: 'Copiar um existente' })
        .closest('section') as HTMLElement;
      const botoes = within(card).getAllByRole('button');
      expect(botoes).toHaveLength(obterTodosProcedimentos().length + 1);
      expect(botoes[0]).toHaveTextContent('Item do time fictício');
      await user.click(botoes[0] as HTMLElement);
      expect(screen.getByDisplayValue('Item do time fictício (cópia)')).toBeInTheDocument();
    } finally {
      window.localStorage.clear();
    }
  });
});
