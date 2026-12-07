/**
 * Testes da tela Sistemas com dados controlados: sistema sem procedimentos e erro de carga.
 * Dados fictícios.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Sistemas from './Sistemas.tsx';
import * as servico from '../../servicos/sistemas-servico.ts';

vi.mock('../../servicos/sistemas-servico.ts', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../../servicos/sistemas-servico.ts')>()),
  listarSistemasEnriquecidos: vi.fn(),
}));

const semProcedimentos: servico.SistemaEnriquecido = {
  id: 'fic',
  name: 'Sistema Fictício',
  host: null,
  purpose: 'Sistema de teste sem tutorial',
  seal: 'VALIDAR',
  notes: [],
  procedimentos: [],
  validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
  totalProcedimentos: 0,
  gravacoes: [],
  totalGravacoes: 0,
};

function renderizar(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Sistemas />
    </MemoryRouter>,
  );
}

describe('Sistemas: estados', () => {
  it('cartão sem procedimentos mostra "Sem tutorial" e travessões', async () => {
    vi.mocked(servico.listarSistemasEnriquecidos).mockResolvedValue([semProcedimentos]);
    renderizar('/sistemas');
    expect(await screen.findByText('Sem tutorial')).toBeTruthy();
    expect(document.querySelectorAll('.sy-pill')[0]?.textContent).toBe('—');
    expect(document.querySelector('.sy-v.none')?.textContent).toBe('—');
  });

  it('detalhe sem procedimentos mostra mensagens de vazio', async () => {
    vi.mocked(servico.listarSistemasEnriquecidos).mockResolvedValue([semProcedimentos]);
    renderizar('/sistemas?sis=fic');
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistema Fictício' })).toBeTruthy();
    expect(screen.getByText('Nenhum procedimento para este sistema.')).toBeTruthy();
    expect(screen.getByText('Nenhuma gravação ligada a este sistema.')).toBeTruthy();
    expect(screen.getByText(/Ainda sem passos/)).toBeTruthy();
  });

  it('mostra mensagem de erro quando a carga falha', async () => {
    vi.mocked(servico.listarSistemasEnriquecidos).mockRejectedValue(new Error('falha simulada'));
    renderizar('/sistemas');
    expect((await screen.findByRole('alert')).textContent).toContain('falha simulada');
  });
});
