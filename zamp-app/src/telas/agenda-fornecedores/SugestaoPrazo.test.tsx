/** Sugestão de data do modal de agendamento pela regra de prazo do fornecedor (5.6). */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { definirRegra } from '../../servicos/regras-prazo-servico.ts';
import type { Loja } from '../../tipos/loja.ts';
import FormularioAgendamento from './FormularioAgendamento.tsx';

const lojas: Loja[] = [
  {
    id: 'loja-x',
    nome: 'Loja Teste',
    marca: 'Marca Teste',
    numero: '1',
    uf: 'SP',
    cidade: 'Cidade',
    situacao: 'implantacao',
    inauguracao: '2027-05-14',
  },
];
const catalogo = { fornecedores: ['Fornecedor X'], montadoras: [] };

beforeEach(() => window.localStorage.clear());

describe('sugestão de data no agendamento', () => {
  it('mostra a sugestão e "Usar sugestão" preenche a data', async () => {
    await definirRegra('fornecedor:Fornecedor X', '5');
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FormularioAgendamento
          agendamento={{
            id: 'ag-t',
            lojaId: 'loja-x',
            fornecedor: 'Fornecedor X',
            servico: 'Montagem',
            situacao: 'a_agendar',
          }}
          lojas={lojas}
          catalogo={catalogo}
          onSalvo={vi.fn()}
          onCancelar={vi.fn()}
        />
      </MemoryRouter>,
    );
    await waitFor(() =>
      expect(
        screen.getByText(
          'Sugestão: 07/05/2027 · 5 dias úteis antes da inauguração (14/05/2027). Você pode confirmar ou ajustar a data.',
        ),
      ).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: 'Usar sugestão' }));
    expect(screen.getByLabelText('Data (opcional)')).toHaveValue('07/05/2027');
  });

  it('sem regra para o fornecedor, não há sugestão', async () => {
    render(
      <MemoryRouter>
        <FormularioAgendamento
          agendamento={{
            id: 'ag-t',
            lojaId: 'loja-x',
            fornecedor: 'Fornecedor X',
            servico: 'Montagem',
            situacao: 'a_agendar',
          }}
          lojas={lojas}
          catalogo={catalogo}
          onSalvo={vi.fn()}
          onCancelar={vi.fn()}
        />
      </MemoryRouter>,
    );
    await screen.findByLabelText('Data (opcional)');
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText(/Sugestão:/)).not.toBeInTheDocument();
  });
});
