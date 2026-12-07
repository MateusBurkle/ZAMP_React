/**
 * Testes da tela Gravações com dados controlados: carregamento, lista vazia, erro e url.
 * Dados fictícios.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Gravacoes from './Gravacoes.tsx';
import * as servico from '../../servicos/gravacoes-servico.ts';
import type { Gravacao } from '../../tipos/gravacao.ts';

vi.mock('../../servicos/gravacoes-servico.ts', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../../servicos/gravacoes-servico.ts')>()),
  listarGravacoes: vi.fn(),
}));

const ficticia: Gravacao = {
  id: 'grav-ficticia',
  source: 'F-99',
  title: 'Reunião fictícia',
  date: '2026-01-15',
  durationSeconds: 125,
  description: 'Gravação de teste.',
  systems: ['sistema-a'],
  hasTranscript: true,
  chapters: [
    { id: 'c1', startSeconds: 0, title: 'Abertura', summary: '' },
    { id: 'c2', startSeconds: 60, title: 'Passo', summary: '', procedureId: 'proc-x' },
  ],
  url: 'https://exemplo.invalid/video',
};

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/gravacoes']}>
      <Gravacoes />
    </MemoryRouter>,
  );
}

describe('Gravações: estados', () => {
  it('mostra carregamento enquanto o serviço não responde', () => {
    vi.mocked(servico.listarGravacoes).mockReturnValue(new Promise(() => {}));
    renderizar();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando gravações');
    expect(screen.getByRole('heading', { level: 1, name: 'Gravações' })).toBeInTheDocument();
  });

  it('lista vazia: indicadores zerados e mensagem de vazio', async () => {
    vi.mocked(servico.listarGravacoes).mockResolvedValue([]);
    renderizar();
    expect(await screen.findByText('Nenhuma gravação cadastrada ainda.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Lista de gravações' })).not.toBeInTheDocument();
    const primeiro = document.querySelector('.rd-kpi');
    expect(primeiro?.querySelector('b')?.textContent).toBe('0');
    expect(primeiro?.querySelector('em')).toBeNull();
  });

  it('mostra erro quando a carga falha', async () => {
    vi.mocked(servico.listarGravacoes).mockRejectedValue(new Error('falha simulada'));
    renderizar();
    expect(await screen.findByRole('alert')).toHaveTextContent('falha simulada');
  });

  it('com url, mostra "Assistir" em nova aba, fora do link do cartão', async () => {
    vi.mocked(servico.listarGravacoes).mockResolvedValue([ficticia]);
    renderizar();
    const item = within(await screen.findByRole('list', { name: 'Lista de gravações' })).getByRole(
      'listitem',
    );
    const assistir = within(item).getByRole('link', {
      name: 'Assistir no SharePoint: Reunião fictícia',
    });
    expect(assistir).toHaveAttribute('href', 'https://exemplo.invalid/video');
    expect(assistir).toHaveAttribute('target', '_blank');
    expect(assistir).toHaveAttribute('rel', 'noopener noreferrer');
    expect(assistir.closest('a.gv-ass')?.parentElement).toBe(item);
    expect(within(item).getByRole('link', { name: 'Reunião fictícia' })).toHaveAttribute(
      'href',
      '/gravacoes/grav-ficticia',
    );
    expect(item.querySelector('.ru4 .has')).not.toBeNull();
    expect(item.querySelector('.gv-th i')?.textContent).toBe('2:05');
  });

  it('filtro sem resultado mostra mensagem de vazio e permite limpar', async () => {
    vi.mocked(servico.listarGravacoes).mockResolvedValue([{ ...ficticia, hasTranscript: false }]);
    render(
      <MemoryRouter initialEntries={['/gravacoes?filtro=legenda']}>
        <Gravacoes />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Nenhuma gravação com legenda.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Lista de gravações' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 de 1 gravações com legenda');
    screen.getByRole('button', { name: 'Limpar filtro' }).click();
    expect(await screen.findByRole('list', { name: 'Lista de gravações' })).toBeInTheDocument();
  });
});
