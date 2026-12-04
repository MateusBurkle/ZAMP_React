/** Testes do passeio rápido, dentro do layout real (rotas da aplicação). */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, describe, expect, it } from 'vitest';
import { routes } from '../app/rotas.tsx';
import { CHAVE_PASSEIO_VISTO } from '../servicos/passeio-servico.ts';

async function abrirPasseio() {
  const router = createMemoryRouter(routes, { initialEntries: ['/ajuda'] });
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  const botao = await screen.findByRole('button', { name: 'Fazer o passeio rápido' });
  await user.click(botao);
  return { router, user, botao };
}

const dialogo = () => screen.getByRole('dialog');
const itemMenu = (nome: string) =>
  within(screen.getByRole('navigation', { name: 'Menu principal', hidden: true })).getByRole(
    'link',
    { name: nome, hidden: true },
  );

afterEach(() => {
  window.localStorage.clear();
});

describe('Passeio rápido', () => {
  it('abre no passo 1, nomeado pelo título, vai ao Início e leva o foco ao Próximo', async () => {
    const { router } = await abrirPasseio();
    expect(dialogo().getAttribute('aria-modal')).toBe('true');
    expect(screen.getByRole('dialog', { name: 'Bem-vindo ao Fidax' })).toBeTruthy();
    expect(screen.getByText('Passo 1 de 8')).toBeTruthy();
    expect(document.querySelectorAll('.tut-dots i')).toHaveLength(8);
    expect(router.state.location.pathname).toBe('/');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Pular tutorial' })).toBeTruthy();
    expect(dialogo().querySelector('p b')?.textContent).toBe('consulta, cria e acompanha');
  });

  it('avança e volta pelos 8 passos, trocando de rota e destacando o menu', async () => {
    const { router, user } = await abrirPasseio();
    const rotas = [
      '/',
      '/',
      '/biblioteca',
      '/demandas',
      '/gravacoes',
      '/mapa',
      '/implantacoes',
      '/',
    ];
    for (let i = 1; i < 8; i++) {
      await user.click(screen.getByRole('button', { name: 'Próximo' }));
      expect(screen.getByText(`Passo ${i + 1} de 8`)).toBeTruthy();
      expect(router.state.location.pathname).toBe(rotas[i]);
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: i === 7 ? 'Abrir o guia completo' : 'Próximo' }),
      );
    }
    expect(screen.getByRole('button', { name: 'Concluir' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pular tutorial' })).toBeNull();
    expect(itemMenu('Início').className).toContain('tut-hl');

    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByText('Passo 7 de 8')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/implantacoes');
    expect(itemMenu('Implantações').className).toContain('tut-hl');
    expect(itemMenu('Início').className).not.toContain('tut-hl');
    // Passo 5 (Gravações) não tem item próprio no menu: nada destacado, como no protótipo.
    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByText('Passo 5 de 8')).toBeTruthy();
    expect(document.querySelectorAll('.menu__item.tut-hl')).toHaveLength(0);
  });

  it('fecha pelo X e pelo "Pular tutorial", marca como visto e tira o destaque', async () => {
    const { user } = await abrirPasseio();
    await user.click(screen.getByRole('button', { name: 'Fechar o tutorial' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.localStorage.getItem(CHAVE_PASSEIO_VISTO)).toBe('1');
    expect(document.querySelectorAll('.tut-hl')).toHaveLength(0);

    window.localStorage.clear();
    await user.click(screen.getByRole('link', { name: 'Ajuda' }));
    await user.click(await screen.findByRole('button', { name: 'Fazer o passeio rápido' }));
    await user.click(screen.getByRole('button', { name: 'Pular tutorial' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.localStorage.getItem(CHAVE_PASSEIO_VISTO)).toBe('1');
  });

  it('Esc fecha em qualquer passo e permanece na rota atual', async () => {
    const { router, user } = await abrirPasseio();
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(router.state.location.pathname).toBe('/biblioteca');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/biblioteca');
    expect(window.localStorage.getItem(CHAVE_PASSEIO_VISTO)).toBe('1');
  });

  it('Esc funciona mesmo após clicar no texto do cartão (foco no próprio cartão)', async () => {
    const { user } = await abrirPasseio();
    await user.click(screen.getByRole('heading', { name: 'Bem-vindo ao Fidax' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('último passo: "Concluir" fecha na rota atual e "Abrir o guia completo" vai a /ajuda', async () => {
    const { router, user } = await abrirPasseio();
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: 'Próximo' }));
    await user.click(screen.getByRole('button', { name: 'Concluir' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/');

    await user.click(screen.getByRole('link', { name: 'Ajuda' }));
    await user.click(await screen.findByRole('button', { name: 'Fazer o passeio rápido' }));
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: 'Próximo' }));
    await user.click(screen.getByRole('button', { name: 'Abrir o guia completo' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/ajuda');
  });

  it('Tab e Shift+Tab ficam presos nos botões do cartão', async () => {
    const { user } = await abrirPasseio();
    const fechar = screen.getByRole('button', { name: 'Fechar o tutorial' });
    const pular = screen.getByRole('button', { name: 'Pular tutorial' });
    // Passo 1: Voltar está desabilitado; focáveis = Fechar, Próximo, Pular.
    await user.tab();
    expect(document.activeElement).toBe(pular);
    await user.tab();
    expect(document.activeElement).toBe(fechar);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(pular);
  });

  it('bloqueia o fundo enquanto aberto e restaura ao fechar', async () => {
    const { user } = await abrirPasseio();
    const raiz = document.getElementById('root') ?? document.body.firstElementChild;
    const fundo = Array.from(document.body.children).filter((el) => !el.contains(dialogo()));
    expect(fundo.length).toBeGreaterThan(0);
    expect(
      fundo.every((el) => el.hasAttribute('inert') && el.getAttribute('aria-hidden') === 'true'),
    ).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(raiz).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(fundo.some((el) => el.hasAttribute('inert'))).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('ao fechar, o foco vai para o conteúdo principal (o botão de origem saiu da tela)', async () => {
    const { user } = await abrirPasseio();
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(document.getElementById('conteudo'));
  });
});
