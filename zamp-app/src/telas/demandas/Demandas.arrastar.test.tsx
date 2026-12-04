/**
 * Testes do arrastar e soltar do Quadro (cartões e listas). O jsdom não tem layout nem
 * DataTransfer: os eventos de drag são disparados com `fireEvent` e um dataTransfer falso, e
 * as medidas (getBoundingClientRect) são simuladas por `medir`. Lacuna: o arrasto real do
 * navegador (imagem fantasma, Esc cancelando, rolagem automática) só se confere no navegador.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createEvent,
  fireEvent as fe,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import Demandas from './Demandas.tsx';
import {
  criarCartao,
  criarLista,
  listarCartoes,
  listarListas,
  listarQuadros,
} from '../../servicos/demandas-servico.ts';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/demandas']}>
      <Routes>
        <Route path="/demandas" element={<Demandas />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function carregada() {
  const tela = renderizar();
  await screen.findByRole('heading', { level: 1, name: 'Demandas' });
  await waitFor(() => expect(screen.queryByText('Carregando demandas…')).toBeNull());
  return tela;
}

const lista = (nome: string) => screen.getByRole('region', { name: nome });
const artigos = (nome: string) => [...lista(nome).querySelectorAll<HTMLElement>('article.dm-card')];
const titulosDa = (nome: string) =>
  artigos(nome).map((a) => a.querySelector('.dm-t')?.textContent ?? '');
const nomesDasListas = () => screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'));
const artigo = (titulo: string) => {
  const art = screen.getByRole('button', { name: titulo }).closest('article');
  if (!art) throw new Error(`Cartão não encontrado: ${titulo}`);
  return art;
};

/** O jsdom não traz DragEvent: clientX/clientY não passam pelo init, então entram à mão. */
const fireEvent = {
  ...fe,
  dragOver: (el: Element, init: { clientX?: number; clientY?: number; dataTransfer?: unknown }) =>
    fe(el, comPonteiro(createEvent.dragOver(el, init), init)),
  drop: (el: Element, init: { clientX?: number; clientY?: number; dataTransfer?: unknown }) =>
    fe(el, comPonteiro(createEvent.drop(el, init), init)),
};

function comPonteiro(ev: Event, init: { clientX?: number; clientY?: number }) {
  Object.defineProperty(ev, 'clientX', { value: init.clientX ?? 0 });
  Object.defineProperty(ev, 'clientY', { value: init.clientY ?? 0 });
  return ev;
}

function dt() {
  return { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: '', dropEffect: '' };
}

/** Cada item ocupa 100 unidades (vertical para cartões, horizontal para listas). */
function medir(itens: readonly Element[], horizontal: boolean) {
  itens.forEach((el, i) => {
    const r = horizontal
      ? { left: i * 100, top: 0, width: 100, height: 100 }
      : { left: 0, top: i * 100, width: 100, height: 100 };
    (el as HTMLElement).getBoundingClientRect = () => ({
      ...r,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => r,
    });
  });
}

const medirCartoes = () =>
  screen
    .getAllByRole('region')
    .forEach((r) => medir([...r.querySelectorAll('article.dm-card')], false));
const medirListas = () =>
  medir([...document.querySelectorAll('.dm-lists > section[data-dm-list]')], true);

/** Arrasta o cartão até a lista, na altura `y`, e solta. */
function arrastarCartao(titulo: string, destino: string, y: number, soltar = true) {
  medirCartoes();
  const origem = artigo(titulo);
  const alvo = lista(destino);
  fireEvent.dragStart(origem, { dataTransfer: dt() });
  fireEvent.dragOver(alvo, { clientY: y, dataTransfer: dt() });
  if (soltar) fireEvent.drop(alvo, { clientY: y, dataTransfer: dt() });
  return { origem, alvo };
}

const statusTexto = () =>
  screen
    .queryAllByRole('status')
    .map((s) => s.textContent ?? '')
    .join(' | ');

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Quadro: arrastar cartões', () => {
  it('muda o cartão de lista, grava na posição do indicador e anuncia o resultado', async () => {
    await carregada();
    const origem = titulosDa('A fazer');
    const destino = titulosDa('Em andamento');
    const movido = origem[0] as string;

    arrastarCartao(movido, 'Em andamento', 100); // entre o 1º (meio 50) e o 2º (meio 150)

    await waitFor(() => expect(titulosDa('Em andamento')).toContain(movido));
    const novos = titulosDa('Em andamento');
    expect(novos).toHaveLength(destino.length + 1);
    expect(novos.indexOf(movido)).toBe(1);
    expect(titulosDa('A fazer')).not.toContain(movido);
    expect(statusTexto()).toContain(
      `movido para a lista Em andamento, posição 2 de ${novos.length}`,
    );

    // Persistiu: remonta a tela e lê de novo.
    const gravado = (await listarCartoes()).find((c) => c.titulo === movido);
    const listas = await listarListas((await listarQuadros())[0]?.id as string);
    expect(listas.find((l) => l.id === gravado?.lista_id)?.nome).toBe('Em andamento');
  });

  it('reordena dentro da mesma lista (para o fim) e persiste depois de remontar', async () => {
    const { unmount } = await carregada();
    const antes = titulosDa('Em andamento');
    expect(antes.length).toBeGreaterThan(1);

    arrastarCartao(antes[0] as string, 'Em andamento', 9999);

    await waitFor(() => expect(titulosDa('Em andamento')[antes.length - 1]).toBe(antes[0]));
    expect(titulosDa('Em andamento').slice(0, -1)).toEqual(antes.slice(1));

    unmount();
    await carregada();
    expect(titulosDa('Em andamento')[antes.length - 1]).toBe(antes[0]);
  });

  it('solta numa lista vazia (posição 1 de 1)', async () => {
    const quadro = (await listarQuadros())[0];
    await criarLista(quadro?.id as string, 'Vazia');
    await carregada();
    expect(titulosDa('Vazia')).toEqual([]);
    const movido = titulosDa('A fazer')[0] as string;

    arrastarCartao(movido, 'Vazia', 0);

    await waitFor(() => expect(titulosDa('Vazia')).toEqual([movido]));
    expect(statusTexto()).toContain('posição 1 de 1');
  });

  it('mostra o indicador no ponto certo e a lista "sobre"; dragend limpa tudo sem gravar', async () => {
    await carregada();
    const antesTodos = await listarCartoes();
    const movido = titulosDa('A fazer')[0] as string;
    const { origem, alvo } = arrastarCartao(movido, 'Em andamento', 100, false);

    const cartoes = artigos('Em andamento');
    const indicador = alvo.querySelector('.dm-ind');
    expect(indicador).not.toBeNull();
    expect(indicador?.nextElementSibling).toBe(cartoes[1]);
    expect(alvo).toHaveClass('sobre');
    await waitFor(() => expect(origem).toHaveClass('arrastando'));

    // Indicador no fim da lista.
    fireEvent.dragOver(alvo, { clientY: 9999, dataTransfer: dt() });
    expect(alvo.querySelector('.dm-cards')?.lastElementChild).toHaveClass('dm-ind');

    // Esc (o navegador dispara só dragend) e soltar fora: nada muda.
    fireEvent.dragEnd(origem);
    expect(document.querySelector('.dm-ind')).toBeNull();
    expect(document.querySelector('.arrastando, .sobre')).toBeNull();
    expect(
      screen.queryAllByRole('status').filter((s) => s.textContent?.includes('movido')),
    ).toEqual([]);
    expect(await listarCartoes()).toEqual(antesTodos);
    // Um drop tardio, sem arrasto ativo, é ignorado.
    fireEvent.drop(alvo, { clientY: 0, dataTransfer: dt() });
    expect(await listarCartoes()).toEqual(antesTodos);
  });

  it('soltar onde o cartão já está não grava nem anuncia', async () => {
    await carregada();
    const antes = await listarCartoes();
    const primeiro = titulosDa('A fazer')[0] as string;
    arrastarCartao(primeiro, 'A fazer', 0);
    await waitFor(() => expect(document.querySelector('.dm-ind')).toBeNull());
    expect(await listarCartoes()).toEqual(antes);
    expect(statusTexto()).not.toContain('movido');
  });

  it('com filtro ativo, calcula a posição sobre a lista completa', async () => {
    const quadro = (await listarQuadros())[0];
    const nova = await criarLista(quadro?.id as string, 'Teste filtro');
    for (const t of ['Alfa zz', 'Beta', 'Gama zz']) await criarCartao(nova.id, t);
    await carregada();
    const usuario = userEvent.setup();
    await usuario.type(screen.getByRole('searchbox', { name: 'Filtrar cartões' }), 'zz');
    await waitFor(() => expect(titulosDa('Teste filtro')).toEqual(['Alfa zz', 'Gama zz']));

    // Beta está escondido entre os dois. Soltar Gama logo depois de Alfa (visível) a põe
    // depois de Alfa na lista completa, isto é, antes de Beta.
    arrastarCartao('Gama zz', 'Teste filtro', 60);
    await waitFor(() => expect(statusTexto()).toContain('posição 2 de 3'));
    await usuario.clear(screen.getByRole('searchbox', { name: 'Filtrar cartões' }));
    await waitFor(() => expect(titulosDa('Teste filtro')).toEqual(['Alfa zz', 'Gama zz', 'Beta']));
  });

  it('não começa o arrasto pela barra de movimento nem pelo select; pelo título começa', async () => {
    await carregada();
    const primeiro = titulosDa('A fazer')[0] as string;
    const art = artigo(primeiro);
    const select = within(art).getByRole('combobox');
    const botao = within(art).getByRole('button', { name: 'Mover para a próxima lista' });

    fireEvent.pointerDown(select);
    expect(fireEvent.dragStart(art, { dataTransfer: dt() })).toBe(false); // preventDefault
    fireEvent.pointerDown(botao);
    expect(fireEvent.dragStart(art, { dataTransfer: dt() })).toBe(false);
    fireEvent.pointerDown(within(art).getByRole('button', { name: primeiro }));
    expect(fireEvent.dragStart(art, { dataTransfer: dt() })).toBe(true);
    fireEvent.dragEnd(art);
  });

  it('com o modal do cartão aberto o arrasto fica desligado', async () => {
    const usuario = userEvent.setup();
    await carregada();
    const primeiro = titulosDa('A fazer')[0] as string;
    expect(artigo(primeiro)).toHaveAttribute('draggable', 'true');
    await usuario.click(screen.getByRole('button', { name: primeiro }));
    await screen.findByRole('dialog');
    expect(document.querySelectorAll('.dm-grip')).toHaveLength(0);
    expect(document.querySelector('article.dm-card[draggable="true"]')).toBeNull();
  });

  it('os botões de mover continuam funcionando', async () => {
    const usuario = userEvent.setup();
    await carregada();
    const primeiro = titulosDa('A fazer')[0] as string;
    await usuario.click(
      within(artigo(primeiro)).getByRole('button', { name: 'Mover para a próxima lista' }),
    );
    await waitFor(() => expect(titulosDa('Em andamento')).toContain(primeiro));
  });
});

describe('Quadro: arrastar listas', () => {
  const grip = (nome: string) => {
    const g = lista(nome).querySelector<HTMLElement>('.dm-grip');
    if (!g) throw new Error('Sem grip');
    return g;
  };

  it('reordena pelo grip, mostra o indicador e persiste', async () => {
    const { unmount } = await carregada();
    expect(nomesDasListas()).toEqual(['A fazer', 'Em andamento', 'Em revisão', 'Concluído']);
    expect(grip('A fazer')).toHaveAttribute('draggable', 'true');
    medirListas();
    const container = document.querySelector('.dm-lists') as HTMLElement;
    const imagem = dt();

    fireEvent.dragStart(grip('A fazer'), { dataTransfer: imagem });
    expect(imagem.setDragImage).toHaveBeenCalledWith(lista('A fazer'), 20, 20);
    // x = 250: depois do meio da 3ª (250 não é < 250) e antes do meio da 4ª (350).
    fireEvent.dragOver(lista('Em revisão'), { clientX: 250, dataTransfer: dt() });
    const indicador = container.querySelector('.dm-ind');
    expect(indicador?.nextElementSibling).toBe(lista('Concluído'));
    await waitFor(() => expect(lista('A fazer')).toHaveClass('arrastando'));

    fireEvent.drop(container, { clientX: 250, dataTransfer: dt() });
    await waitFor(() =>
      expect(nomesDasListas()).toEqual(['Em andamento', 'Em revisão', 'A fazer', 'Concluído']),
    );
    expect(statusTexto()).toContain('Lista A fazer movida para a posição 3 de 4');
    expect(document.querySelector('.dm-ind, .arrastando')).toBeNull();

    unmount();
    await carregada();
    expect(nomesDasListas()).toEqual(['Em andamento', 'Em revisão', 'A fazer', 'Concluído']);
  });

  it('arrasta para o fim (antes do "Adicionar outra lista")', async () => {
    await carregada();
    medirListas();
    const container = document.querySelector('.dm-lists') as HTMLElement;
    fireEvent.dragStart(grip('A fazer'), { dataTransfer: dt() });
    fireEvent.dragOver(container, { clientX: 9999, dataTransfer: dt() });
    expect(container.querySelector('.dm-ind')?.nextElementSibling).toHaveClass('dm-addl');
    fireEvent.drop(container, { clientX: 9999, dataTransfer: dt() });
    await waitFor(() => expect(nomesDasListas().at(-1)).toBe('A fazer'));
  });

  it('cancelar (dragend) não altera a ordem e limpa os estados', async () => {
    await carregada();
    medirListas();
    const container = document.querySelector('.dm-lists') as HTMLElement;
    fireEvent.dragStart(grip('A fazer'), { dataTransfer: dt() });
    fireEvent.dragOver(container, { clientX: 9999, dataTransfer: dt() });
    expect(container.querySelector('.dm-ind')).not.toBeNull();
    fireEvent.dragEnd(grip('A fazer'));
    expect(container.querySelector('.dm-ind')).toBeNull();
    expect(document.querySelector('.arrastando')).toBeNull();
    expect(nomesDasListas()).toEqual(['A fazer', 'Em andamento', 'Em revisão', 'Concluído']);
  });

  it('arrastar uma lista sobre cartões não move cartões', async () => {
    await carregada();
    medirListas();
    const antes = await listarCartoes();
    fireEvent.dragStart(grip('A fazer'), { dataTransfer: dt() });
    fireEvent.drop(lista('Em andamento'), { clientX: 0, dataTransfer: dt() });
    await waitFor(() => expect(document.querySelector('.arrastando')).toBeNull());
    expect(await listarCartoes()).toEqual(antes);
  });
});
