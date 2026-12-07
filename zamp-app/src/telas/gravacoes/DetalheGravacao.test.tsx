/**
 * Testes da tela Gravação (detalhe), com os dados do projeto lidos pelo serviço real
 * (mesmo padrão de Gravacoes.test.tsx). Os valores esperados vêm do serviço sempre que possível.
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import Gravacoes from './Gravacoes.tsx';
import DetalheGravacao from './DetalheGravacao.tsx';
import { capituloAtual, lerPosicao } from './gravacoes-utilitarios.ts';
import { formatarTempo, listarGravacoes } from '../../servicos/gravacoes-servico.ts';
import { obterProcedimentoPorIdComTime } from '../../servicos/procedimentos-servico.ts';
import { obterNomeSistema } from '../../servicos/sistemas-servico.ts';
import type { Gravacao } from '../../tipos/gravacao.ts';

function Local() {
  const l = useLocation();
  return <output data-testid="local">{l.pathname + l.search}</output>;
}

function renderizar(caminho: string) {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <Routes>
        <Route path="/gravacoes" element={<Gravacoes />} />
        <Route path="/gravacoes/:id" element={<DetalheGravacao />} />
        <Route path="*" element={<p>Outra tela</p>} />
      </Routes>
      <Local />
    </MemoryRouter>,
  );
}

async function gravacaoPorFonte(fonte: string): Promise<Gravacao> {
  const g = (await listarGravacoes()).find((x) => x.source === fonte);
  if (!g) throw new Error(`Gravação ${fonte} ausente nos dados.`);
  return g;
}

async function listaCapitulos() {
  return screen.findByRole('list', { name: 'Capítulos' });
}

function regua() {
  return screen.getByRole('group', { name: 'Capítulos ao longo da gravação' });
}

describe('Gravação: utilitários de posição', () => {
  it('lê ?t= e usa 0 para valor ausente, inválido, infinito ou negativo', () => {
    expect(lerPosicao('125')).toBe(125);
    expect(lerPosicao(null)).toBe(0);
    expect(lerPosicao('abc')).toBe(0);
    expect(lerPosicao('-30')).toBe(0);
    expect(lerPosicao('Infinity')).toBe(0);
  });

  it('o capítulo atual é o último com início <= posição', () => {
    const cs = [
      { id: 'a', startSeconds: 10 },
      { id: 'b', startSeconds: 60 },
    ];
    expect(capituloAtual(cs, 0)).toBeUndefined();
    expect(capituloAtual(cs, 10)?.id).toBe('a');
    expect(capituloAtual(cs, 59)?.id).toBe('a');
    expect(capituloAtual(cs, 9999)?.id).toBe('b');
    expect(capituloAtual([], 50)).toBeUndefined();
  });
});

describe('Gravação: detalhe', () => {
  it('abre o detalhe ao clicar no cartão da lista', async () => {
    const usuario = userEvent.setup();
    const g = await gravacaoPorFonte('F-07');
    renderizar('/gravacoes');
    const lista = await screen.findByRole('list', { name: 'Lista de gravações' });
    const cartao = within(lista).getAllByRole('link', { name: g.title })[0];
    if (!cartao) throw new Error('Cartão ausente.');
    await usuario.click(cartao);
    expect(screen.getByTestId('local')).toHaveTextContent(`/gravacoes/${g.id}`);
    expect(await screen.findByRole('heading', { level: 1, name: g.title })).toBeInTheDocument();
  });

  it('mostra voltar, cabeçalho, bloco de assistir, régua, origem, sistemas e capítulos', async () => {
    const g = await gravacaoPorFonte('F-07');
    renderizar(`/gravacoes/${g.id}`);
    const capitulos = await listaCapitulos();

    const voltar = screen.getByRole('link', { name: 'Todas as gravações' });
    expect(voltar).toHaveAttribute('href', '/gravacoes');
    expect(voltar).toHaveClass('bk4');

    const cab = screen.getByRole('region', { name: 'Cabeçalho da gravação' });
    // Sobretítulo fica no DOM, mas oculto pelo style.css (.h4x .lbl3), como no protótipo;
    // o detalhe não tem regra própria que o reexiba.
    expect(cab.querySelector('.lbl3')?.textContent).toBe(
      `F-07 · 03/11/2026 · ${formatarTempo(g.durationSeconds)}`,
    );
    expect(within(cab).getByText(g.description)).toBeInTheDocument();

    const bloco = screen.getByRole('region', { name: 'Assistir à gravação' });
    expect(bloco).toHaveClass('gv-pl');
    const assistir = within(bloco).getByRole('link', { name: /Assistir no SharePoint/ });
    expect(assistir).toHaveAttribute('href', g.url);
    expect(assistir).toHaveAttribute('target', '_blank');
    expect(assistir).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(bloco).getByText(/Abre o vídeo em outra aba/)).toBeInTheDocument();
    // Sem ?t=: posição 0:00 e o primeiro capítulo (começa em 0) é o atual.
    expect(within(bloco).getByText(`Posição 0:00 · ${g.chapters[0]?.title}`)).toBeInTheDocument();
    expect(bloco.querySelector('.gv-av')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();

    const faixas = within(regua()).getAllByRole('link');
    expect(faixas).toHaveLength(g.chapters.length);
    g.chapters.forEach((c, i) => {
      expect(faixas[i]).toHaveAttribute('href', `/gravacoes/${g.id}?t=${c.startSeconds}`);
      expect(faixas[i]?.classList.contains('has')).toBe(!!c.procedureId);
    });
    expect(screen.getByText('em azul: capítulos ligados a um procedimento')).toBeInTheDocument();
    const eixo = Array.from(document.querySelectorAll('.ru4-ax span')).map((s) => s.textContent);
    expect(eixo).toEqual([
      '0:00',
      formatarTempo(g.durationSeconds / 2),
      formatarTempo(g.durationSeconds),
    ]);

    if (g.provenance) expect(screen.getByText(g.provenance)).toBeInTheDocument();

    const itens = within(capitulos).getAllByRole('listitem');
    expect(itens).toHaveLength(g.chapters.length);
    expect(
      within(itens[0] as HTMLElement).getAllByRole('link', {
        name: /Abrir o vídeo \(vá até 0:00\)/,
      })[0],
    ).toHaveAttribute('href', g.url);
  });

  it('mostra os sistemas como chips com link para /sistemas?sis=<id>', async () => {
    const g = await gravacaoPorFonte('F-06');
    renderizar(`/gravacoes/${g.id}`);
    await listaCapitulos();
    const chips = within(screen.getByRole('group', { name: 'Sistemas da gravação' })).getAllByRole(
      'link',
    );
    expect(chips).toHaveLength(g.systems.length);
    g.systems.forEach((s, i) => {
      expect(chips[i]).toHaveClass('chip3');
      expect(chips[i]).toHaveTextContent(obterNomeSistema(s));
      expect(chips[i]).toHaveAttribute('href', `/sistemas?sis=${encodeURIComponent(s)}`);
    });
  });

  it('liga o capítulo ao procedimento em /biblioteca/:id com o nome do procedimento', async () => {
    const g = await gravacaoPorFonte('F-06');
    renderizar(`/gravacoes/${g.id}`);
    const itens = within(await listaCapitulos()).getAllByRole('listitem');
    g.chapters.forEach((c, i) => {
      const item = itens[i] as HTMLElement;
      const proc = c.procedureId ? obterProcedimentoPorIdComTime(c.procedureId) : undefined;
      const link = item.querySelector('a[href^="/biblioteca/"]');
      if (proc) {
        expect(link).toHaveAttribute('href', `/biblioteca/${encodeURIComponent(proc.id)}`);
        expect(link).toHaveTextContent(proc.name);
      } else {
        expect(link).toBeNull();
      }
    });
    // F-06 não tem url: sem "Abrir o vídeo" e com o aviso de link ausente.
    expect(screen.queryByText(/Abrir o vídeo/)).toBeNull();
    expect(screen.getByText(/ainda não tem link do vídeo/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Assistir no SharePoint/ })).toBeNull();
  });

  it('?t= destaca o capítulo atual na régua e na lista', async () => {
    const g = await gravacaoPorFonte('F-06');
    const alvo = g.chapters[2];
    if (!alvo) throw new Error('Capítulo ausente.');
    renderizar(`/gravacoes/${g.id}?t=${alvo.startSeconds + 5}`);
    const itens = within(await listaCapitulos()).getAllByRole('listitem');

    expect(itens.filter((li) => li.classList.contains('on'))).toEqual([itens[2]]);
    const faixas = within(regua()).getAllByRole('link');
    expect(faixas.filter((a) => a.classList.contains('on'))).toEqual([faixas[2]]);
    expect(
      screen.getByText(`Posição ${formatarTempo(alvo.startSeconds + 5)} · ${alvo.title}`),
    ).toBeInTheDocument();
  });

  it('sem capítulo atual (t antes do primeiro) nada fica destacado', async () => {
    const g = await gravacaoPorFonte('F-06');
    renderizar(`/gravacoes/${g.id}?t=-20`);
    const itens = within(await listaCapitulos()).getAllByRole('listitem');
    expect(itens.some((li) => li.classList.contains('on'))).toBe(false);
    expect(screen.getByText('Posição 0:00')).toBeInTheDocument();
  });

  it('clicar na régua ou no horário muda ?t= e o destaque sem recarregar', async () => {
    const usuario = userEvent.setup();
    const g = await gravacaoPorFonte('F-06');
    const [, segundo, terceiro] = g.chapters;
    if (!segundo || !terceiro) throw new Error('Capítulos ausentes.');
    renderizar(`/gravacoes/${g.id}`);
    const lista = await listaCapitulos();
    const titulo = screen.getByRole('heading', { level: 1 });

    await usuario.click(within(regua()).getAllByRole('link')[1] as HTMLElement);
    expect(screen.getByTestId('local')).toHaveTextContent(
      `/gravacoes/${g.id}?t=${segundo.startSeconds}`,
    );
    expect(within(lista).getAllByRole('listitem')[1]).toHaveClass('on');
    expect(within(regua()).getAllByRole('link')[1]).toHaveClass('on');

    await usuario.click(
      within(lista).getByRole('link', {
        name: `Ir para ${formatarTempo(terceiro.startSeconds)}: ${terceiro.title}`,
      }),
    );
    expect(screen.getByTestId('local')).toHaveTextContent(`?t=${terceiro.startSeconds}`);
    expect(within(lista).getAllByRole('listitem')[2]).toHaveClass('on');
    expect(within(lista).getAllByRole('listitem')[1]).not.toHaveClass('on');
    // Mesmo elemento de título: a tela não foi remontada.
    expect(screen.getByRole('heading', { level: 1 })).toBe(titulo);
  });

  it('F-09: pendente, sem duração, sem capítulos e com url', async () => {
    const g = await gravacaoPorFonte('F-09');
    renderizar(`/gravacoes/${g.id}?t=90`);
    const capitulos = await listaCapitulos();

    const cab = screen.getByRole('region', { name: 'Cabeçalho da gravação' });
    expect(cab.querySelector('.lbl3')?.textContent).toBe(
      'F-09 · 05/11/2026 · duração não informada',
    );

    const bloco = screen.getByRole('region', { name: 'Assistir à gravação' });
    expect(within(bloco).getByRole('link', { name: /Assistir no SharePoint/ })).toHaveAttribute(
      'href',
      g.url,
    );
    expect(within(bloco).getByText('Posição 1:30')).toBeInTheDocument();
    expect(within(bloco).getByText(/Esta gravação ainda não foi mapeada/)).toHaveClass('gv-av');

    expect(within(regua()).queryAllByRole('link')).toHaveLength(0);
    const eixo = Array.from(document.querySelectorAll('.ru4-ax span')).map((s) => s.textContent);
    expect(eixo).toEqual(['0:00', '0:00', '0:00']);
    expect(within(capitulos).queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.queryByRole('group', { name: 'Sistemas da gravação' })).toBeNull();
  });

  it('id inexistente: mensagem de não encontrada com link para /gravacoes', async () => {
    renderizar('/gravacoes/nao-existe');
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Gravação não encontrada');
    expect(within(alerta).getByRole('link', { name: 'Ver todas as gravações' })).toHaveAttribute(
      'href',
      '/gravacoes',
    );
    expect(screen.queryByRole('list', { name: 'Capítulos' })).toBeNull();
  });
});

describe('Gravação: ícones do detalhe', () => {
  it('voltar usa o ícone back e o link do procedimento usa arrow', async () => {
    const g = await gravacaoPorFonte('F-06');
    renderizar(`/gravacoes/${g.id}`);
    const lista = await listaCapitulos();

    const voltar = screen.getByRole('link', { name: 'Todas as gravações' });
    expect(voltar.querySelector('path')).toHaveAttribute('d', 'M19 12H5M11 18l-6-6 6-6');

    const proc = lista.querySelector('a[href^="/biblioteca/"]');
    if (!proc) throw new Error('Nenhum capítulo de F-06 ligado a procedimento.');
    expect(proc.querySelector('path')).toHaveAttribute('d', 'M5 12h14M13 6l6 6-6 6');
  });
});

/*
 * Rolagem da lista de capítulos. O jsdom não calcula layout, então as medidas são simuladas:
 * cada <li> tem 100px de altura (offsetTop = índice * 100) e a <ol> mostra 300px.
 */
describe('Gravação: rolagem da lista de capítulos', () => {
  const ALTURA_VISIVEL = 300;
  const originais: [object, string, PropertyDescriptor | undefined][] = [];

  function simular(prototipo: object, nome: string, get: (this: HTMLElement) => number) {
    originais.push([prototipo, nome, Object.getOwnPropertyDescriptor(prototipo, nome)]);
    Object.defineProperty(prototipo, nome, { configurable: true, get });
  }

  function simularLayout(comRolagem: boolean) {
    simular(HTMLElement.prototype, 'offsetTop', function () {
      if (this.tagName !== 'LI' || !this.parentElement) return 0;
      return Array.from(this.parentElement.children).indexOf(this) * 100;
    });
    simular(Element.prototype, 'clientHeight', function () {
      return this.tagName === 'OL' ? ALTURA_VISIVEL : 0;
    });
    simular(Element.prototype, 'scrollHeight', function () {
      if (this.tagName !== 'OL') return 0;
      return comRolagem ? this.children.length * 100 : ALTURA_VISIVEL;
    });
  }

  afterEach(() => {
    for (const [prototipo, nome, descritor] of originais.reverse()) {
      if (descritor) Object.defineProperty(prototipo, nome, descritor);
      else Reflect.deleteProperty(prototipo, nome);
    }
    originais.length = 0;
    vi.restoreAllMocks();
  });

  it('ao carregar e ao trocar ?t=, rola só a lista até o capítulo atual', async () => {
    simularLayout(true);
    const rolarJanela = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const usuario = userEvent.setup();
    const g = await gravacaoPorFonte('F-06');
    const indice = g.chapters.length - 1;
    const ultimo = g.chapters[indice];
    if (!ultimo || indice < 2) throw new Error('F-06 precisa de ao menos 3 capítulos.');

    renderizar(`/gravacoes/${g.id}?t=${ultimo.startSeconds}`);
    const lista = await listaCapitulos();
    expect(lista.scrollTop).toBe(indice * 100 - ALTURA_VISIVEL / 3);

    await usuario.click(within(regua()).getAllByRole('link')[1] as HTMLElement);
    expect(within(lista).getAllByRole('listitem')[1]).toHaveClass('on');
    expect(lista.scrollTop).toBe(100 - ALTURA_VISIVEL / 3);

    expect(rolarJanela).not.toHaveBeenCalled();
  });

  it('sem rolagem própria (lista inteira visível), não mexe em nada', async () => {
    simularLayout(false);
    const rolarJanela = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const g = await gravacaoPorFonte('F-06');
    const ultimo = g.chapters[g.chapters.length - 1];
    if (!ultimo) throw new Error('Capítulo ausente.');

    renderizar(`/gravacoes/${g.id}?t=${ultimo.startSeconds}`);
    const lista = await listaCapitulos();
    expect(lista.scrollTop).toBe(0);
    expect(rolarJanela).not.toHaveBeenCalled();
  });
});
