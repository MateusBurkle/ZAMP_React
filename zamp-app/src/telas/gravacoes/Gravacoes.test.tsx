/**
 * Testes da tela Gravações (lista), com os dados do projeto lidos pelo serviço real.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import Gravacoes from './Gravacoes.tsx';
import { formatarDataGravacao } from './gravacoes-utilitarios.ts';

function renderizar(url = '/gravacoes') {
  return render(
    <MemoryRouter initialEntries={[url]}>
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

describe('Gravações: indicadores como filtro', () => {
  const fontes = () =>
    screen
      .getAllByRole('listitem')
      .map((li) => li.querySelector('.gv-th b')?.textContent)
      .filter(Boolean);

  async function abrir(url?: string) {
    renderizar(url);
    await screen.findByRole('list', { name: 'Lista de gravações' }).catch(() => null);
    await screen.findByRole('button', { name: /^Filtrar: Com legenda/ });
  }

  it('os 4 indicadores são botões; só o primeiro não usa aria-pressed', async () => {
    await abrir();
    expect(screen.getByRole('button', { name: /^Mostrar todas as gravações, 4/ })).toBeVisible();
    for (const nome of ['Com legenda', 'Capítulos mapeados', 'Procedimentos']) {
      expect(screen.getByRole('button', { name: new RegExp(`^Filtrar: ${nome}`) })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    }
    expect(screen.queryByRole('button', { name: 'Limpar filtro' })).not.toBeInTheDocument();
  });

  it('Com legenda filtra só as gravações com legenda e alterna ao clicar de novo', async () => {
    const u = userEvent.setup();
    await abrir();
    const botao = screen.getByRole('button', { name: 'Filtrar: Com legenda, 1, 1 gravações' });
    await u.click(botao);
    expect(botao).toHaveAttribute('aria-pressed', 'true');
    expect(fontes()).toEqual(['F-08']);
    expect(screen.getByRole('status')).toHaveTextContent('1 de 4 gravações com legenda');
    await u.click(botao);
    expect(botao).toHaveAttribute('aria-pressed', 'false');
    expect(fontes()).toHaveLength(4);
  });

  it('Capítulos mapeados filtra as gravações com capítulos (exclui a pendente F-09)', async () => {
    const u = userEvent.setup();
    await abrir();
    const botao = screen.getByRole('button', {
      name: /^Filtrar: Capítulos mapeados, 66, 3 gravações/,
    });
    await u.click(botao);
    expect(botao).toHaveAttribute('aria-pressed', 'true');
    expect(fontes()).toEqual(['F-06', 'F-07', 'F-08']);
    expect(screen.getByRole('status')).toHaveTextContent('3 de 4 gravações com capítulos mapeados');
  });

  it('Procedimentos filtra as gravações com procedimentos ligados', async () => {
    const u = userEvent.setup();
    await abrir();
    const botao = screen.getByRole('button', {
      name: /^Filtrar: Procedimentos, 33, \d+ gravações/,
    });
    await u.click(botao);
    expect(botao).toHaveAttribute('aria-pressed', 'true');
    const f = fontes();
    expect(f.length).toBeGreaterThan(0);
    expect(f).not.toContain('F-09');
    for (const li of screen.getAllByRole('listitem')) {
      expect(li.querySelector('.gv-s > span:nth-child(2)')?.textContent).not.toBe(
        '0 procedimentos',
      );
    }
  });

  it('só um filtro ativo por vez; trocar de indicador desmarca o anterior', async () => {
    const u = userEvent.setup();
    await abrir();
    const legenda = screen.getByRole('button', { name: /^Filtrar: Com legenda/ });
    const caps = screen.getByRole('button', { name: /^Filtrar: Capítulos mapeados/ });
    await u.click(legenda);
    await u.click(caps);
    expect(legenda).toHaveAttribute('aria-pressed', 'false');
    expect(caps).toHaveAttribute('aria-pressed', 'true');
  });

  it('"Limpar filtro" e o indicador Gravações removem o filtro', async () => {
    const u = userEvent.setup();
    await abrir();
    await u.click(screen.getByRole('button', { name: /^Filtrar: Com legenda/ }));
    await u.click(screen.getByRole('button', { name: 'Limpar filtro' }));
    expect(fontes()).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Limpar filtro' })).not.toBeInTheDocument();

    await u.click(screen.getByRole('button', { name: /^Filtrar: Com legenda/ }));
    await u.click(screen.getByRole('button', { name: /^Mostrar todas as gravações/ }));
    expect(fontes()).toHaveLength(4);
  });

  it('o filtro vem da URL (?filtro=legenda) e valor inválido é ignorado', async () => {
    await abrir('/gravacoes?filtro=legenda');
    expect(fontes()).toEqual(['F-08']);
    expect(screen.getByRole('button', { name: /^Filtrar: Com legenda/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('valor inválido em ?filtro= mostra todas', async () => {
    await abrir('/gravacoes?filtro=xyz');
    expect(fontes()).toHaveLength(4);
  });
});

describe('formatarDataGravacao', () => {
  it('converte AAAA-MM-DD em DD/MM/AAAA', () => {
    expect(formatarDataGravacao('2026-01-02')).toBe('02/01/2026');
  });
});

describe('Gravações: filtro por sistema (?sistema=)', () => {
  it('lista só as gravações do sistema, com a barra e "Limpar filtro"', async () => {
    const usuario = userEvent.setup();
    renderizar('/gravacoes?sistema=soma');
    const itens = within(await lista()).getAllByRole('listitem');
    expect(itens).toHaveLength(2);
    expect(screen.getByRole('status').textContent).toBe('2 de 2 gravações do sistema SOMA');
    await usuario.click(screen.getByRole('button', { name: 'Limpar filtro' }));
    expect(within(await lista()).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Limpar filtro' })).toBeNull();
  });

  it('combina com ?filtro= (aria-pressed, estado vazio) e limpa os dois de uma vez', async () => {
    const usuario = userEvent.setup();
    renderizar('/gravacoes?sistema=soma&filtro=legenda');
    expect(
      await screen.findByText('Nenhuma gravação do sistema SOMA com legenda.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status').textContent).toBe(
      '0 de 2 gravações do sistema SOMA com legenda',
    );
    const kpi = screen.getByRole('button', { name: /Com legenda/ });
    expect(kpi.getAttribute('aria-pressed')).toBe('true');
    await usuario.click(screen.getByRole('button', { name: 'Limpar filtro' }));
    expect(within(await lista()).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('mostra o estado vazio quando o sistema não tem gravações', async () => {
    renderizar('/gravacoes?sistema=storepulse');
    expect(
      await screen.findByText('Nenhuma gravação do sistema StorePulse3S (3S Checkout).'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status').textContent).toBe(
      '0 de 0 gravações do sistema StorePulse3S (3S Checkout)',
    );
    expect(screen.queryByRole('list', { name: 'Lista de gravações' })).toBeNull();
  });

  it('ignora um sistema inválido', async () => {
    renderizar('/gravacoes?sistema=nao-existe');
    expect(within(await lista()).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Limpar filtro' })).toBeNull();
  });
});
