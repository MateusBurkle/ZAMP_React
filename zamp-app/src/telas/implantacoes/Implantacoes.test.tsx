/**
 * Testes básicos para a tela Implantações
 * Fase 1: carregamento de dados e estado inicial
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Implantacoes from './Implantacoes.tsx';
import * as lojasServico from '../../servicos/lojas-servico.ts';

vi.mock('../../servicos/lojas-servico.ts');

describe('Implantacoes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve renderizar com estado de carregamento', () => {
    vi.mocked(lojasServico.listarLojas).mockReturnValue(
      new Promise(() => {}), // nunca resolve
    );
    vi.mocked(lojasServico.listarPendencias).mockReturnValue(
      new Promise(() => {}),
    );

    render(<Implantacoes />);

    expect(screen.getByText('Carregando...')).toBeInTheDocument();
  });

  it('deve renderizar após carregar dados com sucesso', async () => {
    const lojasFixture = [
      {
        id: 'loja-001',
        nome: 'Loja Centro',
        uf: 'SP',
        cidade: 'São Paulo',
        situacao: 'ativa' as const,
      },
    ];

    const pendenciasFixture: never[] = [];

    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    // Aguarda a renderização do título ou de um KPI
    expect(await screen.findByText('Implantações')).toBeInTheDocument();
  });

  it('deve exibir mensagem de erro se falhar ao carregar', async () => {
    vi.mocked(lojasServico.listarLojas).mockRejectedValue(
      new Error('Erro ao carregar lojas'),
    );

    vi.mocked(lojasServico.listarPendencias).mockResolvedValue([]);

    render(<Implantacoes />);

    expect(await screen.findByText(/erro ao carregar dados/i)).toBeInTheDocument();
  });
});
