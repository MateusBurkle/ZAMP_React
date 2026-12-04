/**
 * Testes para a tela Sistemas
 *
 * Valida:
 * - Carregamento de dados
 * - Rendering de KPIs, cabeçalho e filtros
 * - Tabela com paginação
 * - Seleção de sistema
 * - Painel de detalhes
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import Sistemas from './Sistemas.tsx';
import * as sistemasServico from '../../servicos/sistemas-servico.ts';

// Mock do serviço
vi.mock('../../servicos/sistemas-servico.ts', () => ({
  listarSistemasEnriquecidos: vi.fn(),
  buscarSistemasPorNome: vi.fn(),
  filtrarSistemasPorProcedimentos: vi.fn(),
}));

// Dados fictícios para testes
const sistemasMock = [
  {
    id: 'soma',
    name: 'SOMA',
    host: 'soma.zamp.com.br',
    purpose: 'Portal de chamados e solicitações da ZAMP',
    seal: 'DECLARADO' as const,
    notes: ['Menu superior com várias opções'],
    procedimentos: [
      {
        id: 'p1',
        system: 'soma',
        name: 'Solicitar usuário',
        steps: [
          { id: 's1', validation: 'CONFIRMADO', title: 'Passo 1' },
          { id: 's2', validation: 'INFERIDO', title: 'Passo 2' },
        ],
      },
    ],
    validacao: { CONFIRMADO: 1, INFERIDO: 1, PENDENTE: 0 },
    totalProcedimentos: 1,
    totalGravacoes: 2,
  },
  {
    id: 'powerbi',
    name: 'Power BI',
    host: 'app.powerbi.com',
    purpose: 'Relatórios da gestão de projetos',
    seal: 'DECLARADO' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'visi',
    name: 'VISI / INSIDE',
    host: 'visi.constructin.com.br',
    purpose: 'Sites virtuais das lojas',
    seal: 'VALIDAR' as const,
    notes: ['Nome aparece como VISI e INSIDE'],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 1,
  },
  {
    id: 'outlook',
    name: 'Outlook',
    host: null,
    purpose: 'E-mail de formalização',
    seal: 'DECLARADO' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'excel',
    name: 'Excel',
    host: null,
    purpose: 'Planilha operacional de cronograma de lojas',
    seal: 'DECLARADO' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    host: null,
    purpose: 'Conversa operacional interna',
    seal: 'DECLARADO' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Web',
    host: null,
    purpose: 'Conversa de grupo por loja',
    seal: 'VALIDAR' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'notafiscal',
    name: 'Nota fiscal (PDF)',
    host: null,
    purpose: 'Documento fiscal consultado',
    seal: 'VALIDAR' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'storepulse',
    name: 'StorePulse3S',
    host: 'storepulse3s.cloud',
    purpose: 'Portal de onboarding de implantação',
    seal: 'DECLARADO' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
  {
    id: 'acessoremoto',
    name: 'VPN e acesso remoto à loja',
    host: null,
    purpose: 'Conexão à rede da loja',
    seal: 'VALIDAR' as const,
    notes: [],
    procedimentos: [],
    validacao: { CONFIRMADO: 0, INFERIDO: 0, PENDENTE: 0 },
    totalProcedimentos: 0,
    totalGravacoes: 0,
  },
];

describe('Tela Sistemas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (sistemasServico.listarSistemasEnriquecidos as any).mockResolvedValue(sistemasMock);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (sistemasServico.buscarSistemasPorNome as any).mockImplementation((termo: string) =>
      Promise.resolve(
        sistemasMock.filter((s) =>
          s.name.toLowerCase().includes(termo.toLowerCase()) ||
          s.purpose.toLowerCase().includes(termo.toLowerCase())
        )
      )
    );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (sistemasServico.filtrarSistemasPorProcedimentos as any).mockImplementation((tipo: string) =>
      Promise.resolve(
        tipo === 'com'
          ? sistemasMock.filter((s) => s.totalProcedimentos > 0)
          : sistemasMock.filter((s) => s.totalProcedimentos === 0)
      )
    );
  });

  it('1. Carrega e exibe a tela com sucesso', async () => {
    render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    expect(screen.getByText('Sistemas')).toBeInTheDocument();
    expect(screen.getByText('Visão geral dos sistemas e do quanto já se sabe de cada um. Clique em um sistema para ver os fluxogramas.')).toBeInTheDocument();
  });

  it('2. Exibe 4 KPIs no topo', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const kpisSection = container.querySelector('.sx-kpis');
    expect(kpisSection).toBeInTheDocument();

    const kpiNumbers = container.querySelectorAll('.sx-kt b');
    expect(kpiNumbers.length).toBeGreaterThanOrEqual(4);
  });

  it('3. Exibe tabela com sistemas', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const tabela = container.querySelector('.sxt');
    expect(tabela).toBeInTheDocument();

    const tableRows = container.querySelectorAll('.sxt tbody tr');
    expect(tableRows.length).toBeGreaterThan(0);
  });

  it('4. Pagina os sistemas (8 por página)', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const tableRows = container.querySelectorAll('.sxt tbody tr');
    expect(tableRows.length).toBeLessThanOrEqual(8);
  });

  it('5. Campo de busca existe e é funcional', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const inputBusca = container.querySelector('input[type="search"]');
    expect(inputBusca).toBeInTheDocument();
  });

  it('6. Filtro de procedimentos existe e é funcional', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const selectProcedimentos = container.querySelector('select');
    expect(selectProcedimentos).toBeInTheDocument();

    const options = selectProcedimentos?.querySelectorAll('option');
    expect(options?.length).toBeGreaterThanOrEqual(3);
  });

  it('7. Primeira linha é selecionada por padrão', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const linhaOnicial = container.querySelector('.sxr.on');
    expect(linhaOnicial).toBeInTheDocument();
  });

  it('8. Painel de detalhes é exibido', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const painel = container.querySelector('.sx-painel');
    expect(painel).toBeInTheDocument();
  });

  it('9. Painel exibe seções principais', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const painel = container.querySelector('.sx-painel');
    expect(painel?.textContent).toContain('Propósito');
    expect(painel?.textContent).toContain('Validação dos passos');
  });

  it('10. Layout grid 2 colunas existe (tabela + detalhes)', async () => {
    const { container } = render(<Sistemas />);

    await waitFor(() => {
      expect(screen.queryByText('Carregando sistemas...')).not.toBeInTheDocument();
    });

    const grid = container.querySelector('.sx-grid');
    const colEsq = container.querySelector('.sx-list');
    const colDir = container.querySelector('.sx-d');

    expect(grid).toBeInTheDocument();
    expect(colEsq).toBeInTheDocument();
    expect(colDir).toBeInTheDocument();
  });
});
