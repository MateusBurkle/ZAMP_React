/** Testes da tela Dados e papéis (lista de fluxo, comparação, cartões de papéis, atalhos e CSV). */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import DadosPapeis from './DadosPapeis.tsx';
import { lerAvisos, limparAvisos } from '../../componentes/avisos.ts';

function renderizar(url = '/dados') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <DadosPapeis />
    </MemoryRouter>,
  );
}

async function aguardarTela() {
  await screen.findByRole('heading', { level: 1, name: 'Por onde a informação passa' });
}

afterEach(() => {
  limparAvisos();
  vi.restoreAllMocks();
});

describe('DadosPapeis', () => {
  it('mostra cabeçalho, atalhos com contagens, lista, comparação e cartões', async () => {
    renderizar();
    await aguardarTela();
    expect(screen.getByRole('button', { name: /Exportar dados/ })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Seções' });
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Fluxo de dados 17', 'Projeto × Desmobilização 7', 'Papéis 7']);
    expect(screen.queryAllByRole('table')).toHaveLength(1); // só a comparação (role=table)
    const listas = screen.getAllByRole('list');
    const fluxo = listas.find((l) => l.classList.contains('fl4')) as HTMLElement;
    const papeis = listas.find((l) => l.classList.contains('rl4')) as HTMLElement;
    expect(within(fluxo).getAllByRole('listitem')).toHaveLength(17);
    expect(within(papeis).getAllByRole('listitem')).toHaveLength(7);
    const comp = screen.getByRole('table', { name: 'Comparação Projeto e Desmobilização' });
    expect(within(comp).getAllByRole('row')).toHaveLength(8);
    expect(within(comp).getAllByRole('columnheader')).toHaveLength(3);
    expect(within(comp).getAllByRole('rowheader')).toHaveLength(7);
    expect(within(comp).getAllByRole('cell')).toHaveLength(14);
    expect(screen.getByText('17 de 17 dados')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Fluxo de dados' })).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Projeto × Desmobilização no SOMA' }),
    ).toBeTruthy();
  });

  it('cada célula da comparação repete o rótulo da coluna para leitores de tela', async () => {
    renderizar();
    await aguardarTela();
    const comp = screen.getByRole('table', { name: 'Comparação Projeto e Desmobilização' });
    const celulas = within(comp).getAllByRole('cell');
    expect(celulas[0]?.textContent).toMatch(/^Projeto: /);
    expect(celulas[1]?.textContent).toMatch(/^Desmobilização de Loja: /);
    expect(celulas[0]?.getAttribute('data-l')).toBe('Projeto');
  });

  it('filtra por fluxo com as contagens esperadas', async () => {
    const user = userEvent.setup();
    renderizar();
    await aguardarTela();
    const esperado: Array<[string, string]> = [
      ['Comum aos fluxos', '3 de 17 dados'],
      ['Projeto', '9 de 17 dados'],
      ['Desmobilização de Loja', '5 de 17 dados'],
    ];
    for (const [rotulo, texto] of esperado) {
      await user.click(screen.getByRole('button', { name: rotulo }));
      expect(screen.getByText(texto)).toBeTruthy();
    }
    expect(screen.queryByRole('button', { name: 'Transversal' })).toBeNull();
  });

  it('busca e mostra o estado vazio com o texto do protótipo', async () => {
    const user = userEvent.setup();
    renderizar();
    await aguardarTela();
    await user.type(screen.getByRole('searchbox', { name: 'Pesquisar dados' }), 'zzzz');
    expect(screen.getByText('0 de 17 dados')).toBeTruthy();
    expect(screen.getByText('Nenhum dado encontrado')).toBeTruthy();
    expect(screen.getByText('Tente outra palavra ou limpe o filtro.')).toBeTruthy();
    expect(screen.queryByRole('table', { name: /Fluxo/ })).toBeNull();
  });

  it('lê o filtro inicial da URL', async () => {
    renderizar('/dados?dq=loja&fluxo=transversal');
    await aguardarTela();
    expect(
      screen.getByRole('button', { name: 'Comum aos fluxos' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('loja');
  });

  it('cartões de papéis têm iniciais ocultas, indício e certeza, sem botões de edição', async () => {
    renderizar();
    await aguardarTela();
    const papeis = screen
      .getAllByRole('list')
      .find((l) => l.classList.contains('rl4')) as HTMLElement;
    const primeiro = within(papeis).getAllByRole('listitem')[0] as HTMLElement;
    expect(primeiro.querySelector('.av4')?.getAttribute('aria-hidden')).toBe('true');
    expect(within(primeiro).getByText('Indício')).toBeTruthy();
    expect(within(primeiro).getByText('Certeza')).toBeTruthy();
    expect(within(papeis).queryAllByRole('button')).toHaveLength(0);
  });

  it('cabeçalho agrupa o botão em .h4x-r e o h2 do fluxo é só para leitores de tela', async () => {
    const { container } = renderizar();
    await aguardarTela();
    const botao = screen.getByRole('button', { name: 'Exportar dados' });
    expect(botao.parentElement?.classList.contains('h4x-r')).toBe(true);
    expect(
      screen
        .getByRole('heading', { level: 2, name: 'Fluxo de dados' })
        .classList.contains('sr-only'),
    ).toBe(true);
    expect(container.querySelector('ul.rl4')?.getAttribute('style')).toBeNull();
  });

  it('selo de evidência usa contorno fino e mantém título descritivo', async () => {
    renderizar();
    await aguardarTela();
    const selo = screen.getAllByText('Observado')[0] as HTMLElement;
    expect(selo.className).toContain('border-success/40');
    expect(selo.className).toContain('text-success');
    expect(selo.className).not.toContain('b3d');
    expect(selo.getAttribute('title')).toBeTruthy();
  });

  it('atalho rola até a seção e move o foco para o título', async () => {
    const user = userEvent.setup();
    const rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
    renderizar();
    await aguardarTela();
    await user.click(screen.getByRole('button', { name: /^Papéis/ }));
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { level: 2, name: 'Papéis e responsabilidades' }),
    );
    expect(rolar).toHaveBeenCalled();
  });

  it('Exportar dados baixa o CSV completo e anuncia o resultado', async () => {
    const user = userEvent.setup();
    let blob: Blob | undefined;
    URL.createObjectURL = vi.fn((b: Blob) => {
      blob = b;
      return 'blob:teste';
    });
    URL.revokeObjectURL = vi.fn();
    let nome = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      nome = this.download;
    });
    renderizar('/dados?fluxo=projeto');
    await aguardarTela();
    await user.click(screen.getByRole('button', { name: /Exportar dados/ }));
    expect(nome).toMatch(/^caderno-dados-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(blob?.type).toBe('text/csv;charset=utf-8');
    const bytes = await new Promise<Uint8Array>((ok) => {
      const leitor = new FileReader();
      leitor.onload = () => ok(new Uint8Array(leitor.result as ArrayBuffer));
      leitor.readAsArrayBuffer(blob as Blob);
    });
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]); // BOM UTF-8
    const conteudo = new TextDecoder().decode(bytes);
    expect(conteudo.split('\r\n')).toHaveLength(18);
    expect(lerAvisos()[0]?.texto).toBe(`17 linhas exportadas (${nome})`);
  });
});
