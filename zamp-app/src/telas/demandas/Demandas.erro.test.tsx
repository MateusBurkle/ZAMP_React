/** Teste do estado de erro da tela Demandas: a leitura de quadros falha e depois funciona. */

import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

const falhas = vi.hoisted(() => ({ restantes: 1 }));

vi.mock('../../servicos/demandas-servico.ts', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('../../servicos/demandas-servico.ts')>();
  return {
    ...original,
    listarQuadros: async () => {
      if (falhas.restantes > 0) {
        falhas.restantes -= 1;
        throw new Error('Armazenamento indisponível.');
      }
      return original.listarQuadros();
    },
  };
});

import Demandas from './Demandas.tsx';

describe('Demandas: erro de carga', () => {
  it('mostra o alerta e recarrega ao tentar de novo', async () => {
    window.localStorage.clear();
    const usuario = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/demandas']}>
        <Demandas />
      </MemoryRouter>,
    );

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Não foi possível carregar as demandas.');
    expect(alerta).toHaveTextContent('Armazenamento indisponível.');
    expect(screen.getByRole('heading', { level: 1, name: 'Demandas' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('combobox', { name: 'Escolher quadro' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
