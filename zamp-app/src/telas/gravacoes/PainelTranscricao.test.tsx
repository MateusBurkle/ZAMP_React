/**
 * Testes do painel de transcrição (gvTrPainel) no detalhe da gravação.
 * Nenhuma gravação dos dados tem transcript: aqui só se usa texto fictício, numa gravação de
 * teste (GRAVACAO_FICTICIA) devolvida por um mock de obterGravacao. Sem o mock pontual, o
 * serviço real é usado (para conferir que as gravações atuais não mostram o painel).
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import DetalheGravacao from './DetalheGravacao.tsx';
import PainelTranscricao, { LIMITE_FALAS, LIMITE_TRECHOS } from './PainelTranscricao.tsx';
import * as servico from '../../servicos/gravacoes-servico.ts';
import type { Gravacao } from '../../tipos/gravacao.ts';

vi.mock('../../servicos/gravacoes-servico.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../servicos/gravacoes-servico.ts')>();
  return { ...original, obterGravacao: vi.fn(original.obterGravacao) };
});

/** Transcrição fictícia: 3 falas válidas (uma linha fora do formato é ignorada). */
const TRANSCRICAO_FICTICIA = [
  '[0:05] Bom dia, vamos abrir o painel de testes.',
  '[0:42] Agora conferimos a configuração da impressora fictícia.',
  'linha fora do formato não conta',
  '[1:30] O código de exemplo é XPTO 123.',
].join('\n');

const GRAVACAO_FICTICIA: Gravacao = {
  id: 'gravacao-ficticia-teste',
  source: 'F-99',
  title: 'Gravação fictícia de teste',
  date: '2026-01-15',
  durationSeconds: 120,
  description: 'Gravação criada só para os testes.',
  systems: [],
  hasTranscript: true,
  chapters: [],
  url: 'https://exemplo.invalido/video-ficticio',
  transcript: TRANSCRICAO_FICTICIA,
};

/** Transcrição fictícia gerada com `n` falas; todas contêm "repetição". */
function transcricaoGerada(n: number): string {
  return Array.from({ length: n }, (_, i) => `[${i}] Fala fictícia de repetição número ${i}`).join(
    '\n',
  );
}

afterEach(() => {
  vi.mocked(servico.obterGravacao).mockClear();
});

function painel() {
  const resumo = screen.getByText(/^Transcrição · \d+ falas$/);
  const details = resumo.closest('details');
  if (!details) throw new Error('Painel ausente.');
  return details;
}

describe('Gravação: painel de transcrição', () => {
  it('não aparece em nenhuma gravação atual dos dados (sem transcript)', async () => {
    const gravacoes = await servico.listarGravacoes();
    expect(gravacoes.every((g) => !g.transcript)).toBe(true);
    for (const g of gravacoes) {
      const { container, unmount } = render(
        <MemoryRouter initialEntries={[`/gravacoes/${g.id}`]}>
          <Routes>
            <Route path="/gravacoes/:id" element={<DetalheGravacao />} />
          </Routes>
        </MemoryRouter>,
      );
      await screen.findByRole('heading', { level: 1, name: g.title });
      expect(container.querySelector('.gv-trp')).toBeNull();
      expect(screen.queryByRole('searchbox', { name: 'Pesquisar na transcrição' })).toBeNull();
      unmount();
    }
  });

  it('aparece no detalhe, abaixo do bloco de assistir, quando a gravação tem transcript', async () => {
    vi.mocked(servico.obterGravacao).mockResolvedValueOnce(GRAVACAO_FICTICIA);
    const { container } = render(
      <MemoryRouter initialEntries={[`/gravacoes/${GRAVACAO_FICTICIA.id}`]}>
        <Routes>
          <Route path="/gravacoes/:id" element={<DetalheGravacao />} />
        </Routes>
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { level: 1, name: GRAVACAO_FICTICIA.title });
    const details = container.querySelector('details.gv-trp');
    expect(details).not.toBeNull();
    expect(details?.querySelector('summary')).toHaveTextContent('Transcrição · 3 falas');
    // Fica antes da régua de capítulos, dentro da coluna principal.
    const regua = container.querySelector('.ru4-wrap');
    expect(regua).not.toBeNull();
    if (details && regua) {
      expect(
        details.compareDocumentPosition(regua) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
  });

  it('não renderiza nada sem transcript', () => {
    const { container } = render(<PainelTranscricao gravacao={{ transcript: '' }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('sem pesquisa: resumo com o número de falas e lista completa com horário', () => {
    const { container } = render(<PainelTranscricao gravacao={GRAVACAO_FICTICIA} />);
    const details = painel();
    expect(details).toHaveClass('gv-trp');
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('Transcrição · 3 falas')).toBeInTheDocument();
    const lista = container.querySelector('.gv-trf');
    expect(lista).not.toBeNull();
    const falas = lista?.querySelectorAll('p') ?? [];
    expect(falas).toHaveLength(3);
    expect(falas[0]?.querySelector('.mono3')).toHaveTextContent('0:05');
    expect(falas[0]).toHaveTextContent('0:05 Bom dia, vamos abrir o painel de testes.');
    expect(falas[2]?.querySelector('.mono3')).toHaveTextContent('1:30');
    expect(screen.queryByText(/Mostrando as primeiras/)).toBeNull();
  });

  it('campo de pesquisa com rótulo e placeholder; abre o painel pelo teclado', async () => {
    const usuario = userEvent.setup();
    render(<PainelTranscricao gravacao={GRAVACAO_FICTICIA} />);
    const details = painel();
    const campo = within(details).getByRole('searchbox', { name: 'Pesquisar na transcrição' });
    expect(campo).toHaveAttribute('type', 'search');
    expect(campo).toHaveAttribute('placeholder', 'Pesquisar na transcrição (ex.: ID CTF)');
    expect(campo).toHaveClass('ia-in');
    expect(campo.parentElement).toHaveClass('gv-trq');

    // Tab até o resumo, Enter abre; Tab chega ao campo e a pesquisa funciona.
    await usuario.tab();
    expect(details.querySelector('summary')).toHaveFocus();
    // Enter/Espaço no <summary> é comportamento nativo do navegador que o jsdom não simula;
    // o clique no resumo equivale à ativação por teclado.
    const resumo = details.querySelector('summary');
    if (!resumo) throw new Error('Resumo ausente.');
    await usuario.click(resumo);
    expect(details).toHaveAttribute('open');
    await usuario.tab();
    expect(campo).toHaveFocus();
    await usuario.keyboard('xpto');
    expect(within(details).getByRole('status')).toHaveTextContent('1 trecho');
  });

  it('pesquisa sem acento acha texto com acento e destaca o termo em <mark>', async () => {
    const usuario = userEvent.setup();
    render(<PainelTranscricao gravacao={GRAVACAO_FICTICIA} />);
    const details = painel();
    await usuario.type(
      within(details).getByRole('searchbox', { name: 'Pesquisar na transcrição' }),
      'CONFIGURACAO',
    );
    expect(details).toHaveAttribute('open');
    expect(within(details).getByRole('status')).toHaveTextContent(/^1 trecho$/);
    const lista = within(details).getByRole('list', { name: 'Trechos encontrados na transcrição' });
    expect(lista).toHaveClass('gv-trl');
    const itens = within(lista).getAllByRole('listitem');
    expect(itens).toHaveLength(1);
    const item = itens[0];
    if (!item) throw new Error('Trecho ausente.');
    expect(item.querySelector('.mono3')).toHaveTextContent('0:42');
    expect(item.querySelector('mark')).toHaveTextContent(/^configuração$/);
    expect(item).toHaveTextContent('Agora conferimos a configuração da impressora fictícia.');
    const link = within(item).getByRole('link', { name: 'Abrir o vídeo (vá até 0:42)' });
    expect(link).toHaveAttribute('href', GRAVACAO_FICTICIA.url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // A lista completa some durante a pesquisa.
    expect(details.querySelector('.gv-trf')).toBeNull();
  });

  it('sem url, os trechos não têm link para o vídeo; sem resultado, mostra 0 trechos', async () => {
    const usuario = userEvent.setup();
    render(<PainelTranscricao gravacao={{ ...GRAVACAO_FICTICIA, url: undefined }} />);
    const campo = screen.getByRole('searchbox', { name: 'Pesquisar na transcrição' });
    await usuario.type(campo, 'painel');
    expect(screen.getByRole('status')).toHaveTextContent(/^1 trecho$/);
    expect(screen.queryByRole('link')).toBeNull();
    await usuario.clear(campo);
    await usuario.type(campo, 'inexistente');
    expect(screen.getByRole('status')).toHaveTextContent(/^0 trechos$/);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('com 1 caractere a pesquisa não filtra', async () => {
    const usuario = userEvent.setup();
    const { container } = render(<PainelTranscricao gravacao={GRAVACAO_FICTICIA} />);
    await usuario.type(screen.getByRole('searchbox', { name: 'Pesquisar na transcrição' }), 'x');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByRole('list')).toBeNull();
    expect(container.querySelectorAll('.gv-trf p')).toHaveLength(3);
    expect(container.querySelector('mark')).toBeNull();
  });

  it(`com pesquisa, mostra no máximo ${LIMITE_TRECHOS} trechos e avisa`, async () => {
    const usuario = userEvent.setup();
    render(<PainelTranscricao gravacao={{ transcript: transcricaoGerada(75) }} />);
    expect(screen.getByText('Transcrição · 75 falas')).toBeInTheDocument();
    await usuario.type(
      screen.getByRole('searchbox', { name: 'Pesquisar na transcrição' }),
      'REPETICAO',
    );
    expect(screen.getByRole('status')).toHaveTextContent('75 trechos (mostrando 60)');
    expect(screen.getAllByRole('listitem')).toHaveLength(LIMITE_TRECHOS);
  });

  it(`com exatamente ${LIMITE_TRECHOS} trechos, não mostra "(mostrando 60)"`, async () => {
    const usuario = userEvent.setup();
    render(<PainelTranscricao gravacao={{ transcript: transcricaoGerada(LIMITE_TRECHOS) }} />);
    await usuario.type(screen.getByRole('searchbox', { name: 'Pesquisar na transcrição' }), 'fala');
    expect(screen.getByRole('status')).toHaveTextContent(/^60 trechos$/);
  });

  it(`sem pesquisa, mostra no máximo ${LIMITE_FALAS} falas e o aviso`, () => {
    const { container } = render(
      <PainelTranscricao gravacao={{ transcript: transcricaoGerada(450) }} />,
    );
    expect(screen.getByText('Transcrição · 450 falas')).toBeInTheDocument();
    const regiao = screen.getByRole('region', { name: 'Falas da transcrição' });
    expect(regiao).toHaveAttribute('tabindex', '0');
    expect(container.querySelectorAll('.gv-trf p .mono3')).toHaveLength(LIMITE_FALAS);
    expect(
      screen.getByText('Mostrando as primeiras 400 falas. Use a pesquisa para achar o resto.'),
    ).toHaveClass('cap3');
  });

  it(`com exatamente ${LIMITE_FALAS} falas, não mostra o aviso`, () => {
    render(<PainelTranscricao gravacao={{ transcript: transcricaoGerada(LIMITE_FALAS) }} />);
    expect(screen.queryByText(/Mostrando as primeiras/)).toBeNull();
  });
});
