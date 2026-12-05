import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CartaoProcedimento } from './CartaoProcedimento.tsx';
import type { Procedimento } from '../tipos/procedimento.ts';

const base: Procedimento = {
  id: 'time-abc',
  time: true,
  status: 'em_revisao',
  codigo: 'DEMO-001',
  system: 'outro',
  name: 'Procedimento fictício',
  objective: 'Objetivo fictício',
  steps: [{ id: 's1', title: 'Passo', action: 'clicar', validation: 'INFERIDO' }],
};

const montar = (p: Procedimento) =>
  render(
    <MemoryRouter>
      <ul>
        <CartaoProcedimento procedimento={p} favorito={false} aoAlternarFavorito={() => {}} />
      </ul>
    </MemoryRouter>,
  );

describe('CartaoProcedimento do time', () => {
  it('usa pc2 time, chip de status e código no lugar do selo de validação', () => {
    const { container } = montar(base);
    const li = container.querySelector('li.pc2') as HTMLElement;
    expect(li).toHaveClass('time');
    expect(li.className).not.toMatch(/\b(ok|warn|bad)\b/);
    expect(li.querySelector('.pc2-st .b3d.warn')).toHaveTextContent('Em revisão');
    expect(screen.queryByText('Inferido')).toBeNull();
    expect(screen.getByText('DEMO-001')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/biblioteca/time-abc');
    expect(
      screen.getByRole('button', { name: 'Adicionar aos favoritos: Procedimento fictício' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('rascunho usa a cor neutra e, sem código, mostra "do time"', () => {
    const { container } = montar({ ...base, status: 'rascunho', codigo: undefined });
    expect(container.querySelector('.pc2-st .b3d.mute')).toHaveTextContent('Rascunho');
    expect(screen.getByText('do time')).toBeInTheDocument();
  });

  it('item do catálogo não muda (selo de validação, sem chip de status)', () => {
    const { container } = montar({
      ...base,
      time: undefined,
      status: undefined,
      codigo: undefined,
    });
    expect(container.querySelector('li.pc2')).toHaveClass('warn');
    expect(container.querySelector('.b3d')).toBeNull();
    expect(screen.getByText('Inferido')).toBeInTheDocument();
  });
});
