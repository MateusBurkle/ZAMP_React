/**
 * Testes da tela Gravações (lista), com os dados do projeto lidos pelo serviço real.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Gravacoes from './Gravacoes.tsx';
import { formatarDataGravacao } from './gravacoes-utilitarios.ts';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/gravacoes']}>
      <Gravacoes />
    </MemoryRouter>,
  );
}

async function lista() {
  return screen.findByRole('list', { name: 'Lista de gravações' });
}

describe('Gravações: lista', () => {
  it('mostra o cabeçalho "Fontes" / "Gravações" com a descrição', async () => {
    renderizar();
    const cab = screen.getByRole('region', { name: 'Cabeçalho de Gravações' });
    expect(within(cab).getByText('Fontes')).toBeInTheDocument();
    expect(within(cab).getByRole('heading', { level: 1, name: 'Gravações' })).toBeInTheDocument();
    expect(within(cab).getByText(/As reuniões que originaram o Caderno/)).toBeInTheDocument();
    await lista();
  });

  it('mostra os 4 indicadores com valores e subtítulos', async () => {
    renderizar();
    await lista();
    const kpis = Array.from(document.querySelectorAll('.rd-kpi')).map((k) => ({
      t: k.querySelector('small')?.textContent,
      n: k.querySelector('b')?.textContent,
      s: k.querySelector('em')?.textContent,
    }));
    expect(kpis).toEqual([
      { t: 'Gravações', n: '4', s: '5h52 de conteúdo' },
      { t: 'Com legenda', n: '1', s: '25% do total' },
      { t: 'Capítulos mapeados', n: '66', s: 'com horário e procedimento' },
      { t: 'Procedimentos', n: '33', s: 'gerados pelas gravações' },
    ]);
  });

  it('mostra um cartão por gravação com os dados do protótipo', async () => {
    renderizar();
    const itens = within(await lista()).getAllByRole('listitem');
    expect(itens).toHaveLength(4);

    const [primeiro, , terceiro] = itens;
    if (!primeiro || !terceiro) throw new Error('Cartões ausentes.');
    expect(primeiro.querySelector('.gv-th b')?.textContent).toBe('F-06');
    expect(primeiro.querySelector('.gv-th i')?.textContent).toBe('2:22:20');
    expect(primeiro.querySelector('.lbl3')?.textContent).toBe('30/10/2026 · sem legenda');
    expect(primeiro.querySelectorAll('.ru4 > span')).toHaveLength(16);
    expect(primeiro.querySelector('.ru4 a')).toBeNull();
    const contagens = Array.from(primeiro.querySelectorAll('.gv-s > span')).map(
      (e) => e.textContent,
    );
    expect(contagens[0]).toBe('16 capítulos');
    expect(contagens[1]).toMatch(/^\d+ procedimentos$/);
    expect(contagens[2]).toBe('5 sistemas');

    expect(terceiro.querySelector('.lbl3')?.textContent).toBe('04/11/2026 · com legenda');
  });

  it('cada cartão é um link acessível para /gravacoes/:id', async () => {
    renderizar();
    const itens = within(await lista()).getAllByRole('listitem');
    // O primeiro link de cada item é o cartão; o "Assistir" (quando há url) vem depois.
    const links = itens.map((li) => {
      const titulo = li.querySelector('.gv-t')?.textContent ?? '';
      return within(li).getByRole('link', { name: titulo });
    });
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/gravacoes/zamp-expansao-2026-10-30',
      '/gravacoes/celula-zamp-2026-11-03',
      '/gravacoes/treinamento-zamp-2026-11-04',
      '/gravacoes/bk-e-fogo-2026-11-05',
    ]);
    const titulo = itens[0]?.querySelector('.gv-t')?.textContent ?? '';
    expect(titulo).not.toBe('');
    expect(links[0]).toHaveAccessibleName(titulo);
    expect(links[0]).toHaveAccessibleDescription(/Fonte F-06, 30\/10\/2026, sem legenda/);
  });

  it('mostra "Assistir" em nova aba só em F-07, F-08 e F-09 (as que têm url)', async () => {
    renderizar();
    const itens = within(await lista()).getAllByRole('listitem');
    const comAssistir = itens
      .filter((li) => li.querySelector('a.gv-ass'))
      .map((li) => li.querySelector('.gv-th b')?.textContent);
    expect(comAssistir).toEqual(['F-07', 'F-08', 'F-09']);
    expect(screen.getAllByText('Assistir')).toHaveLength(3);

    itens.slice(1).forEach((li) => {
      const titulo = li.querySelector('.gv-t')?.textContent ?? '';
      const assistir = within(li).getByRole('link', { name: `Assistir no SharePoint: ${titulo}` });
      expect(assistir.getAttribute('href')).toMatch(
        /^https:\/\/istechbr-my\.sharepoint\.com\/.+\.mp4$/,
      );
      expect(assistir).toHaveAttribute('target', '_blank');
      expect(assistir).toHaveAttribute('rel', 'noopener noreferrer');
    });
    expect(itens[0]?.querySelector('a.gv-ass')).toBeNull();
    expect(screen.queryByRole('button', { name: /Adicionar gravação/ })).not.toBeInTheDocument();
  });

  it('cartão da F-09 (pendente) mostra duração 0:00, régua vazia e 0 capítulos', async () => {
    renderizar();
    const f09 = within(await lista()).getAllByRole('listitem')[3];
    if (!f09) throw new Error('Cartão da F-09 ausente.');
    expect(f09.querySelector('.gv-th b')?.textContent).toBe('F-09');
    expect(f09.querySelector('.gv-th i')?.textContent).toBe('0:00');
    expect(f09.querySelector('.lbl3')?.textContent).toBe('05/11/2026 · sem legenda');
    expect(f09.querySelector('.gv-t')?.textContent).toBe('Treinamento BK é Fogo');
    const regua = f09.querySelector('.ru4');
    expect(regua).not.toBeNull();
    expect(regua?.children).toHaveLength(0);
    expect(Array.from(f09.querySelectorAll('.gv-s > span')).map((e) => e.textContent)).toEqual([
      '0 capítulos',
      '0 procedimentos',
      '0 sistemas',
    ]);
    expect(
      within(f09).getByRole('link', { name: 'Treinamento BK é Fogo' }),
    ).toHaveAccessibleDescription(/duração 0:00\. 0 capítulos, 0 procedimentos, 0 sistemas\./);
  });
});

describe('formatarDataGravacao', () => {
  it('converte AAAA-MM-DD em DD/MM/AAAA', () => {
    expect(formatarDataGravacao('2026-01-02')).toBe('02/01/2026');
  });
});
