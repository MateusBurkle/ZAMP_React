/** Testes da tela Dados e papéis (duas tabelas, busca e filtro por fluxo). */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import DadosPapeis from './DadosPapeis.tsx';

function renderizar(url = '/dados') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <DadosPapeis />
    </MemoryRouter>,
  );
}

/** Tabelas da tela, tipadas como definidas. */
function tabelas(): [HTMLElement, HTMLElement] {
  const [a, b] = screen.getAllByRole('table');
  if (!a || !b) throw new Error('Esperadas duas tabelas.');
  return [a, b];
}

describe('DadosPapeis', () => {
  it('mostra título, tabela de campos e tabela de papéis com cabeçalhos semânticos', async () => {
    renderizar();
    expect(await screen.findByRole('heading', { level: 1, name: 'Dados e papéis' })).toBeTruthy();
    const [campos, papeis] = tabelas();
    expect(
      within(campos)
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual(['Dado', 'Origem', 'Finalidade', 'Fluxo', 'Evidência', 'Procedimento']);
    expect(within(campos).getAllByRole('row')).toHaveLength(18);
    expect(
      within(papeis)
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual(['Papel', 'O que faz', 'Indício', 'Certeza', 'Evidência']);
    expect(within(papeis).getAllByRole('row')).toHaveLength(8);
    expect(screen.getByText('17 de 17 dados')).toBeTruthy();
  });

  it('filtra por busca e por fluxo, e mostra o estado vazio', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('heading', { name: 'Dados e papéis' });
    await user.type(screen.getByRole('searchbox', { name: 'Pesquisar dados' }), 'zzzz');
    expect(screen.getByText('0 de 17 dados')).toBeTruthy();
    expect(screen.getByText(/Nenhum dado encontrado/)).toBeTruthy();
    await user.clear(screen.getByRole('searchbox'));
    const botao = screen.getByRole('button', { name: 'Projeto' });
    await user.click(botao);
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText('17 de 17 dados')).toBeNull();
  });

  it('lê o filtro inicial da URL', async () => {
    renderizar('/dados?dq=loja&fluxo=transversal');
    await screen.findByRole('heading', { name: 'Dados e papéis' });
    expect(screen.getByRole('button', { name: 'Transversal' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('loja');
  });

  it('é somente leitura: sem botões de edição nos papéis', async () => {
    renderizar();
    await screen.findByRole('heading', { name: 'Papéis e responsabilidades' });
    const papeis = tabelas()[1];
    expect(within(papeis).queryAllByRole('button')).toHaveLength(0);
  });
});
