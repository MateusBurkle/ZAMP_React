/**
 * Testes da exclusão de lojas na tela Mapa de lojas.
 * Usa o serviço real com o armazenamento do navegador limpo a cada teste
 * (lojas e pendências fictícias de src/dados/). A Loja Barra (RJ) tem 3 pendências,
 * a Loja Pituba (BA) tem 1 e a Loja Centro (SP) nenhuma.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  listarLojas,
  listarPendencias,
  listarPendenciasDaLoja,
} from '../../servicos/lojas-servico.ts';
import MapaLojas from './MapaLojas.tsx';

// Sem estado na URL a tela abre no estado mais grave dos alertas; estes testes partem do Brasil todo.
const URL_BRASIL_TODO = '/mapa?uf=todos';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

async function renderizar() {
  const user = userEvent.setup();
  const tela = render(
    <MemoryRouter initialEntries={[URL_BRASIL_TODO]}>
      <MapaLojas />
    </MemoryRouter>,
  );
  await screen.findByRole('region', { name: 'Resumo das lojas' });
  return { user, tela };
}

const mapa = () => screen.getByRole('group', { name: /Mapa do Brasil por estado/ });
const painel = () => screen.getByRole('complementary', { name: 'Lojas' });
const dialogo = () => screen.getByRole('alertdialog');
const resumo = () => screen.getByRole('region', { name: 'Resumo das lojas' });
// hidden: com o diálogo aberto o fundo fica aria-hidden, e a mensagem ainda precisa ser lida.
const confirmacao = () =>
  screen
    .getAllByRole('status', { hidden: true })
    .find((el) => el.classList.contains('mapa-lojas__confirmacao'));

async function idDaLoja(nome: string) {
  const loja = (await listarLojas()).find((l) => l.nome === nome);
  if (!loja) throw new Error(`Loja ${nome} não encontrada nos dados fictícios.`);
  return loja.id;
}

describe('Mapa de lojas: exclusão', () => {
  it('cada loja tem "Excluir <nome>" ao lado do editar', async () => {
    await renderizar();
    // Sem estado escolhido, a lista "Todas as lojas" é a única lista com nome "Lojas".
    const itens = within(within(painel()).getByRole('list', { name: 'Lojas' })).getAllByRole(
      'listitem',
    );
    expect(itens).toHaveLength(27);
    for (const item of itens) {
      const botoes = within(item).getAllByRole('button');
      expect(botoes).toHaveLength(2);
      expect(botoes[0]).toHaveAccessibleName(/^Editar /);
      expect(botoes[1]).toHaveAccessibleName(/^Excluir /);
    }
    expect(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('o diálogo mostra o nome, as pendências e o aviso, com foco em "Cancelar"', async () => {
    const { user } = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' }));

    const caixa = await screen.findByRole('alertdialog', { name: 'Excluir loja?' });
    expect(caixa).toHaveAttribute('aria-modal', 'true');
    expect(caixa).toHaveAccessibleDescription(
      'A loja Loja Barra (Rio de Janeiro · RJ) será excluída. ' +
        'As 3 pendências desta loja também serão excluídas. ' +
        'Esta ação não pode ser desfeita.',
    );
    expect(within(caixa).getByRole('button', { name: 'Excluir loja' })).toBeInTheDocument();
    expect(within(caixa).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  });

  it('sem pendências não fala delas; com uma usa o singular', async () => {
    const { user } = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Centro' }));
    expect(await screen.findByRole('alertdialog')).not.toHaveTextContent(/pendência/);
    await user.keyboard('{Escape}');

    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Pituba' }));
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'A pendência desta loja também será excluída.',
    );
  });

  it('o foco fica preso no diálogo', async () => {
    const { user } = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' }));
    const caixa = await screen.findByRole('alertdialog');
    const excluir = within(caixa).getByRole('button', { name: 'Excluir loja' });
    const cancelar = within(caixa).getByRole('button', { name: 'Cancelar' });

    await user.tab();
    expect(excluir).toHaveFocus();
    await user.tab();
    expect(cancelar).toHaveFocus();
    await user.tab({ shift: true });
    expect(excluir).toHaveFocus();
    await user.tab({ shift: true });
    expect(cancelar).toHaveFocus();
  });

  it('"Cancelar" e Esc fecham sem excluir e devolvem o foco ao botão de excluir', async () => {
    const { user } = await renderizar();
    const botao = () => within(painel()).getByRole('button', { name: 'Excluir Loja Barra' });

    await user.click(botao());
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Cancelar',
      }),
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(botao()).toHaveFocus();

    await user.click(botao());
    await screen.findByRole('alertdialog');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(botao()).toHaveFocus();

    expect(await listarLojas()).toHaveLength(27);
    expect(await listarPendenciasDaLoja(await idDaLoja('Loja Barra'))).toHaveLength(3);
    expect(confirmacao()).toHaveTextContent('');
  });

  it('confirmar exclui a loja e as pendências, recarrega e mantém o estado', async () => {
    const { user } = await renderizar();
    const id = await idDaLoja('Loja Barra');
    const pendenciasAntes = (await listarPendencias()).length;
    await user.click(within(mapa()).getByRole('button', { name: /^Rio de Janeiro:/ }));
    expect(within(painel()).getByText(/^5 lojas/)).toBeInTheDocument();

    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir loja' }),
    );

    expect(await screen.findByText('Loja "Loja Barra" excluída.')).toBe(confirmacao());
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cadastrar loja' })).toHaveFocus();

    // Lista, mapa e contagem atualizados; o estado continua selecionado.
    const rj = await within(mapa()).findByRole('button', { name: /^Rio de Janeiro:/ });
    expect(await within(painel()).findByText(/^4 lojas/)).toBeInTheDocument();
    expect(resumo()).toHaveTextContent('Lojas26em todo o Brasil');
    expect(rj).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(painel()).getByRole('heading', { name: 'Lojas no Rio de Janeiro' }),
    ).toBeInTheDocument();
    expect(within(painel()).queryByText('Loja Barra')).not.toBeInTheDocument();

    // Cascata: as 3 pendências da loja também saíram; as outras ficaram.
    expect(await listarPendenciasDaLoja(id)).toHaveLength(0);
    expect(await listarPendencias()).toHaveLength(pendenciasAntes - 3);
    expect((await listarLojas()).some((l) => l.id === id)).toBe(false);
  });

  it('a exclusão continua depois de recarregar a página', async () => {
    const { user, tela } = await renderizar();
    expect(
      within(resumo()).getByRole('button', { name: /27 estados: 10 atendidos/ }),
    ).toBeVisible();
    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Pituba' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir loja' }),
    );
    await screen.findByText('Loja "Loja Pituba" excluída.');

    tela.unmount();
    render(
      <MemoryRouter initialEntries={[URL_BRASIL_TODO]}>
        <MapaLojas />
      </MemoryRouter>,
    );
    // Bahia só tinha a Loja Pituba: um estado atendido a menos.
    expect(
      await within(await screen.findByRole('region', { name: 'Resumo das lojas' })).findByRole(
        'button',
        { name: /27 estados: 9 atendidos/ },
      ),
    ).toBeVisible();
    expect(resumo()).toHaveTextContent('Lojas26em todo o Brasil');
    expect(screen.queryByText('Loja Pituba')).not.toBeInTheDocument();
  });

  it('erro do serviço aparece como alerta no diálogo, que continua aberto', async () => {
    const { user } = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' }));
    await screen.findByRole('alertdialog');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('armazenamento cheio');
    });

    const excluir = within(dialogo()).getByRole('button', { name: 'Excluir loja' });
    await user.click(excluir);

    const alerta = await within(dialogo()).findByRole('alert');
    expect(alerta).toHaveTextContent('Não foi possível excluir a loja.');
    expect(dialogo()).toBeInTheDocument();
    expect(excluir).not.toHaveAttribute('aria-disabled');
    expect(confirmacao()).toHaveTextContent('');

    vi.restoreAllMocks();
    expect(await listarLojas()).toHaveLength(27);
    expect(await listarPendenciasDaLoja(await idDaLoja('Loja Barra'))).toHaveLength(3);
  });
});

describe('Mapa de lojas: fundo bloqueado com o diálogo aberto', () => {
  let raiz: HTMLDivElement;
  let outro: HTMLDivElement;

  beforeEach(() => {
    // Simula o index.html: a aplicação em #root e outro elemento já inerte no body.
    raiz = document.createElement('div');
    raiz.id = 'root';
    outro = document.createElement('div');
    outro.setAttribute('inert', '');
    outro.setAttribute('aria-hidden', 'false');
    document.body.append(raiz, outro);
    // Estilo próprio do body, que deve voltar igual ao fechar.
    document.body.style.overflow = 'scroll';
    document.body.style.paddingRight = '3px';
  });

  afterEach(() => {
    raiz.remove();
    outro.remove();
    document.body.removeAttribute('style');
  });

  async function abrir(nome = 'Loja Barra') {
    const user = userEvent.setup();
    const tela = render(
      <MemoryRouter initialEntries={[URL_BRASIL_TODO]}>
        <MapaLojas />
      </MemoryRouter>,
      { container: raiz },
    );
    await screen.findByRole('region', { name: 'Resumo das lojas' });
    await user.click(within(painel()).getByRole('button', { name: `Excluir ${nome}` }));
    const caixa = await screen.findByRole('alertdialog');
    return { user, tela, caixa };
  }

  function esperarRestaurado() {
    expect(raiz).not.toHaveAttribute('inert');
    expect(raiz).not.toHaveAttribute('aria-hidden');
    expect(outro).toHaveAttribute('inert', '');
    expect(outro).toHaveAttribute('aria-hidden', 'false');
    expect(document.body.style.overflow).toBe('scroll');
    expect(document.body.style.paddingRight).toBe('3px');
  }

  it('aplica inert e aria-hidden ao fundo, trava a rolagem e compensa a barra', async () => {
    // Janela de 1024px com barra de rolagem de 15px.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1009);
    const { user, caixa } = await abrir();

    // O diálogo fica fora de #root, direto no body, e não está dentro de nada inerte.
    expect(raiz).not.toContainElement(caixa);
    expect(caixa.parentElement?.parentElement).toBe(document.body);
    expect(caixa.closest('[inert]')).toBeNull();
    expect(caixa.closest('[aria-hidden="true"]')).toBeNull();

    expect(raiz).toHaveAttribute('inert', '');
    expect(raiz).toHaveAttribute('aria-hidden', 'true');
    expect(outro).toHaveAttribute('inert', '');
    expect(outro).toHaveAttribute('aria-hidden', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('18px');

    // Leitores de tela só enxergam o diálogo; ele continua operável.
    expect(screen.queryByRole('complementary', { name: 'Lojas' })).not.toBeInTheDocument();
    const cancelar = within(caixa).getByRole('button', { name: 'Cancelar' });
    expect(cancelar).toHaveFocus();
    await user.tab();
    expect(within(caixa).getByRole('button', { name: 'Excluir loja' })).toHaveFocus();
    await user.click(cancelar);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    esperarRestaurado();
    expect(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' })).toHaveFocus();
  });

  it('sem estilo próprio no body, o atributo style não sobra depois de fechar', async () => {
    document.body.removeAttribute('style');
    const { user } = await abrir();
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(document.body).not.toHaveAttribute('style');
  });

  it('Esc restaura o fundo ao estado anterior', async () => {
    const { user } = await abrir();
    expect(raiz).toHaveAttribute('inert');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    esperarRestaurado();
  });

  it('confirmar a exclusão restaura o fundo ao estado anterior', async () => {
    const { user, caixa } = await abrir('Loja Centro');
    expect(raiz).toHaveAttribute('inert');
    await user.click(within(caixa).getByRole('button', { name: 'Excluir loja' }));
    await screen.findByText('Loja "Loja Centro" excluída.');
    esperarRestaurado();
    expect(screen.getByRole('button', { name: 'Cadastrar loja' })).toHaveFocus();
  });

  it('desmontar a tela com o diálogo aberto restaura o fundo e remove o diálogo', async () => {
    const { tela } = await abrir();
    expect(raiz).toHaveAttribute('inert');
    tela.unmount();
    expect(screen.queryByRole('alertdialog', { hidden: true })).not.toBeInTheDocument();
    esperarRestaurado();
  });
});

describe('Mapa de lojas: atalhos globais com o diálogo aberto', () => {
  it('teclas não chegam a ouvintes do documento enquanto o diálogo está aberto', async () => {
    const ouvinte = vi.fn();
    document.addEventListener('keydown', ouvinte);
    try {
      const { user } = await renderizar();
      await user.click(within(painel()).getByRole('button', { name: 'Excluir Loja Barra' }));
      const caixa = await screen.findByRole('alertdialog');
      ouvinte.mockClear();

      await user.keyboard('{Control>}k{/Control}/');
      await user.tab();
      expect(ouvinte).not.toHaveBeenCalled();
      // O diálogo continua recebendo as teclas (Tab preso, Esc fecha).
      expect(within(caixa).getByRole('button', { name: 'Excluir loja' })).toHaveFocus();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

      await user.keyboard('/');
      expect(ouvinte).toHaveBeenCalled();
    } finally {
      document.removeEventListener('keydown', ouvinte);
    }
  });
});
