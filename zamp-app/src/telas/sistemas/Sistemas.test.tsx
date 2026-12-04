/**
 * Testes para a tela Sistemas
 *
 * Testes que cobrem:
 * - Carregamento e exibição de sistemas
 * - Busca por nome e propósito
 * - Ordenação por coluna
 * - Estados de carregamento, erro e vazio
 * - Responsividade
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Sistemas from './Sistemas.tsx';
import * as sistemasServico from '../../servicos/sistemas-servico.ts';
import type { Sistema } from '../../tipos/loja.ts';

vi.mock('../../servicos/sistemas-servico.ts');

const sistemasFixture: Sistema[] = [
  {
    id: 'soma',
    name: 'SOMA',
    host: 'soma.zamp.com.br',
    purpose: 'Portal de chamados e solicitações da ZAMP',
    seal: 'DECLARADO',
    notes: ['Menu superior: Tecnologia, Gente, Serviços'],
  },
  {
    id: 'power-bi',
    name: 'Power BI',
    host: 'app.powerbi.com',
    purpose: 'Relatórios da gestão de projetos e do Capex',
    seal: 'DECLARADO',
    notes: ['Relatórios de cronograma de aberturas'],
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    host: null,
    purpose: 'Conversa operacional interna',
    seal: 'DECLARADO',
    notes: ['Grupos de trabalho por projeto'],
  },
  {
    id: 'visi',
    name: 'VISI / INSIDE',
    host: 'visi.constructin.com.br',
    purpose: 'Sites virtuais das lojas com progresso e tour 360',
    seal: 'VALIDAR',
    notes: ['Validar integração com Loja 360'],
  },
];

describe('Sistemas - Testes de Integração', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Define mock padrão para buscar (retorna array vazio por padrão)
    const mockBuscar = vi.mocked(sistemasServico.buscarSistemasPorNome);
    mockBuscar.mockResolvedValue([]);
  });

  it('deve carregar e exibir a lista de sistemas', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockResolvedValueOnce(sistemasFixture);

    render(<Sistemas />);

    // Aguarda o carregamento e verifica se os sistemas aparecem
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
      expect(screen.getByText('Power BI')).toBeInTheDocument();
      expect(screen.getByText('Microsoft Teams')).toBeInTheDocument();
      expect(screen.getByText('VISI / INSIDE')).toBeInTheDocument();
    });

    // Verifica se o título aparece
    expect(screen.getByText('Sistemas')).toBeInTheDocument();

    // Verifica se a contagem está correta
    expect(screen.getByText(/4 sistemas integrados/)).toBeInTheDocument();
  });

  it('deve exibir estado vazio quando não há sistemas', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockResolvedValueOnce([]);

    render(<Sistemas />);

    await waitFor(() => {
      expect(screen.getByText('Nenhum sistema encontrado')).toBeInTheDocument();
      expect(
        screen.getByText(/Volte em breve para acompanhar os sistemas integrados/i)
      ).toBeInTheDocument();
    });
  });

  it('deve exibir erro quando o carregamento falha', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockRejectedValueOnce(new Error('Falha ao carregar dados'));

    render(<Sistemas />);

    await waitFor(() => {
      expect(screen.getByText('Erro ao carregar sistemas')).toBeInTheDocument();
      expect(screen.getByText('Falha ao carregar dados')).toBeInTheDocument();
    });
  });

  it('deve buscar sistemas por nome', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    const mockBuscar = vi.mocked(sistemasServico.buscarSistemasPorNome);
    mockListar.mockResolvedValueOnce(sistemasFixture);
    const somaFixture = sistemasFixture[0];
    if (somaFixture) {
      mockBuscar.mockResolvedValue([somaFixture]);
    }

    const user = userEvent.setup();
    render(<Sistemas />);

    // Aguarda o carregamento inicial
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    // Realiza a busca
    const inputBusca = screen.getByPlaceholderText(/Buscar por nome ou propósito/i);
    await user.type(inputBusca, 'portal');

    // Verifica se a busca foi chamada
    await waitFor(() => {
      expect(mockBuscar).toHaveBeenCalledWith('portal');
    });
  });

  it('deve ordenar por coluna ao clicar no cabeçalho', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockResolvedValueOnce(sistemasFixture);

    const user = userEvent.setup();
    render(<Sistemas />);

    // Aguarda o carregamento
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    // Encontra o botão de ordenação por Nome (está no header)
    const headers = screen.getAllByRole('columnheader');
    const nomeHeader = headers[0];
    const botaoNome = nomeHeader?.querySelector('button') as HTMLButtonElement | null;
    expect(botaoNome).toBeTruthy();

    if (!botaoNome) return; // Type guard

    // Estado inicial: ascending (▲)
    expect(botaoNome.innerHTML).toContain('▲');

    // Clica para mudar para descendente
    await user.click(botaoNome);
    await waitFor(() => {
      expect(botaoNome.innerHTML).toContain('▼');
    });

    // Clica novamente para voltar a ascendente
    await user.click(botaoNome);
    await waitFor(() => {
      expect(botaoNome.innerHTML).toContain('▲');
    });
  });

  it('deve exibir "Nenhum resultado" quando a busca não encontra matches', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    const mockBuscar = vi.mocked(sistemasServico.buscarSistemasPorNome);
    mockListar.mockResolvedValueOnce(sistemasFixture);
    mockBuscar.mockResolvedValueOnce([]);

    const user = userEvent.setup();
    render(<Sistemas />);

    // Aguarda o carregamento inicial
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    // Realiza uma busca que não encontra nada
    const inputBusca = screen.getByPlaceholderText(/Buscar por nome ou propósito/i);
    await user.type(inputBusca, 'sistema-inexistente');

    // Verifica se a mensagem de "nenhum resultado" aparece
    await waitFor(() => {
      expect(screen.getByText('Nenhum resultado encontrado')).toBeInTheDocument();
    });
  });

  it('deve limpar a busca e voltar aos resultados completos', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    const mockBuscar = vi.mocked(sistemasServico.buscarSistemasPorNome);
    mockListar.mockResolvedValueOnce(sistemasFixture);
    const somaFixture = sistemasFixture[0];
    if (somaFixture) {
      mockBuscar.mockResolvedValueOnce([somaFixture]);
    }

    const user = userEvent.setup();
    render(<Sistemas />);

    // Aguarda o carregamento inicial
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    const inputBusca = screen.getByPlaceholderText(/Buscar por nome ou propósito/i);

    // Busca por algo
    await user.type(inputBusca, 'soma');
    await waitFor(() => {
      expect(mockBuscar).toHaveBeenCalledWith('soma');
    });

    // Limpa a busca
    await user.clear(inputBusca);

    // Verifica se todos os sistemas voltam a aparecer
    await waitFor(() => {
      expect(screen.getByText('Power BI')).toBeInTheDocument();
      expect(screen.getByText('Microsoft Teams')).toBeInTheDocument();
      expect(screen.getByText('VISI / INSIDE')).toBeInTheDocument();
    });
  });

  it('deve exibir host como "—" quando não houver', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockResolvedValueOnce(sistemasFixture);

    render(<Sistemas />);

    // Aguarda o carregamento
    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    // Verifica se "Microsoft Teams" (sem host) mostra "—"
    const linhasTabela = screen.getAllByRole('row');
    const linhaTeams = linhasTabela.find((linha) => linha.textContent.includes('Microsoft Teams'));
    expect(linhaTeams).toBeInTheDocument();
    expect(linhaTeams?.textContent).toContain('—');
  });

  it('deve exibir selos com rótulos corretos', async () => {
    const mockListar = vi.mocked(sistemasServico.listarSistemas);
    mockListar.mockResolvedValueOnce(sistemasFixture);

    render(<Sistemas />);

    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
    });

    // Verifica se os rótulos de seal aparecem (pode haver múltiplos)
    const declarados = screen.getAllByText('Declarado');
    const validar = screen.getByText('Validar');
    expect(declarados.length).toBeGreaterThan(0);
    expect(validar).toBeInTheDocument();
  });
});
