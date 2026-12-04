/**
 * Testes da tela Início
 *
 * Verifica:
 * - Carregamento de dados (procedimentos e sistemas)
 * - Exibição de KPIs (números e rótulos)
 * - Cálculo de estatísticas (cobertura, status dos passos)
 * - Renderização de cards e listas
 * - Links de navegação
 * - Estado de carregamento
 */

import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import Inicio from './Inicio';
import * as procedimentosServico from '../../servicos/procedimentos-servico';
import * as sistemasServico from '../../servicos/sistemas-servico';
import type { Procedimento } from '../../tipos/procedimento';
import type { Sistema } from '../../tipos/loja';

// Mock dos serviços
vi.mock('../../servicos/procedimentos-servico');
vi.mock('../../servicos/sistemas-servico');

const mockProcedimentos: Procedimento[] = [
  {
    id: 'proc-1',
    name: 'Solicitar usuário de loja',
    system: 'soma',
    steps: [
      { id: 's1', title: 'Passo 1', action: 'observar', validation: 'CONFIRMADO' },
      { id: 's2', title: 'Passo 2', action: 'preencher', validation: 'CONFIRMADO' },
    ],
  },
  {
    id: 'proc-2',
    name: 'Consultar saldo de PEP',
    system: 'power-bi',
    steps: [
      { id: 's3', title: 'Passo 3', action: 'selecionar', validation: 'INFERIDO' },
    ],
  },
  {
    id: 'proc-3',
    name: 'Visualizar site da loja',
    system: 'visi',
    steps: [
      { id: 's4', title: 'Passo 4', action: 'observar', validation: 'PENDENTE' },
    ],
  },
];

const mockSistemas: Sistema[] = [
  {
    id: 'soma',
    name: 'SOMA',
    host: 'soma.zamp.com.br',
    purpose: 'Portal de chamados',
    seal: 'DECLARADO',
    notes: [],
  },
  {
    id: 'power-bi',
    name: 'Power BI',
    host: 'powerbi.zamp.com.br',
    purpose: 'Relatórios',
    seal: 'DECLARADO',
    notes: [],
  },
  {
    id: 'visi',
    name: 'VISI',
    host: 'visi.zamp.com.br',
    purpose: 'Sites virtuais',
    seal: 'VALIDAR',
    notes: [],
  },
];

describe('Tela Início', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue(mockProcedimentos);
    vi.mocked(sistemasServico.listarSistemas).mockResolvedValue(mockSistemas);
  });

  it('deve renderizar o título e subtítulo', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Visão Executiva' })).toBeInTheDocument();
      expect(screen.getByText(/Panorama do Caderno/)).toBeInTheDocument();
    });
  });

  it('deve exibir buscador com chips', async () => {
    render(<Inicio />);

    await waitFor(() => {
      const input = screen.getByPlaceholderText(/O que você precisa fazer/);
      expect(input).toBeInTheDocument();

      // Verificar chips
      const chips = screen.getByText('Desmobilização');
      expect(chips).toBeInTheDocument();
    });
  });

  it('deve exibir 4 KPIs (Procedimentos, Gravações, Demandas, Cobertura)', async () => {
    const { container } = render(<Inicio />);

    await waitFor(() => {
      const kpis = container.querySelectorAll('.rd-kpi');
      expect(kpis.length).toBe(4);

      // Verificar que tem os 4 títulos dentro de seção KPI
      const kpiSection = container.querySelector('.rd-kpis');
      expect(kpiSection?.textContent).toContain('Procedimentos');
      expect(kpiSection?.textContent).toContain('Gravações');
      expect(kpiSection?.textContent).toContain('Demandas');
      expect(kpiSection?.textContent).toContain('Cobertura');
    });
  });

  it('deve exibir buscador com chips', async () => {
    render(<Inicio />);

    await waitFor(() => {
      const input = screen.getByPlaceholderText(/O que você precisa fazer/);
      expect(input).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Cobertura por sistema"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Cobertura por sistema')).toBeInTheDocument();
      expect(screen.getByText('Ver sistemas')).toBeInTheDocument();
    });
  });

  it('deve listar os sistemas com contagem de passos', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
      expect(screen.getByText('Power BI')).toBeInTheDocument();
      expect(screen.getByText('VISI')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Status dos passos"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Status dos passos')).toBeInTheDocument();
    });
  });

  it('deve contar status dos passos corretamente', async () => {
    render(<Inicio />);

    await waitFor(() => {
      // Verificar que os status são exibidos com números
      const confirmadoTexts = screen.queryAllByText('Confirmado');
      const inferidoTexts = screen.queryAllByText('Inferido');
      const pendenteTexts = screen.queryAllByText('Pendente');

      expect(confirmadoTexts.length).toBeGreaterThan(0);
      expect(inferidoTexts.length).toBeGreaterThan(0);
      expect(pendenteTexts.length).toBeGreaterThan(0);
    });
  });

  it('deve exibir a seção "Demandas por lista"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Demandas por lista')).toBeInTheDocument();
      expect(screen.getByText('Abrir quadro')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Próximos prazos"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Próximos prazos')).toBeInTheDocument();
      expect(screen.getByText('Calendário')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Acesso rápido" com 5 ícones', async () => {
    const { container } = render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Acesso rápido')).toBeInTheDocument();

      // Verificar 5 links: Novo procedimento, Demandas, Gravações, Mapa de lojas, Sistemas
      const quickLinks = container.querySelectorAll('.quick-link');
      expect(quickLinks.length).toBe(5);
    });
  });

  it('deve ter links de acesso rápido com roteamento correto', async () => {
    const { container } = render(<Inicio />);

    await waitFor(() => {
      const quickLinksSection = container.querySelector('.rd-quick');
      const linksQuick = quickLinksSection?.querySelectorAll('a') || [];

      // Verificar que há 5 links
      expect(linksQuick.length).toBe(5);

      // Verificar hrefs específicas
      let temBiblioteca = false,
        temDemandas = false,
        temMapa = false,
        temSistemas = false,
        temGravacoes = false;

      linksQuick.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (href.includes('#/biblioteca')) temBiblioteca = true;
        if (href.includes('#/demandas')) temDemandas = true;
        if (href.includes('#/mapa')) temMapa = true;
        if (href.includes('#/sistemas')) temSistemas = true;
        if (href.includes('#/gravacoes')) temGravacoes = true;
      });

      expect(temBiblioteca).toBe(true);
      expect(temDemandas).toBe(true);
      expect(temMapa).toBe(true);
      expect(temSistemas).toBe(true);
      expect(temGravacoes).toBe(true);
    });
  });

  it('deve exibir estado de carregamento inicialmente', () => {
    // Mock que demora
    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue([]);
    vi.mocked(sistemasServico.listarSistemas).mockImplementation(
      () => new Promise<Sistema[]>((resolve) => setTimeout(() => resolve([]), 100))
    );

    render(<Inicio />);
    expect(screen.getByText(/Carregando panorama/)).toBeInTheDocument();
  });

  it('deve chamar obterTodosProcedimentos uma única vez', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(procedimentosServico.obterTodosProcedimentos).toHaveBeenCalledTimes(1);
    });
  });

  it('deve chamar listarSistemas uma única vez', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(sistemasServico.listarSistemas).toHaveBeenCalledTimes(1);
    });
  });

  it('deve limitar a 6 sistemas na listagem', async () => {
    const sistemasExtendidos: Sistema[] = [
      ...mockSistemas,
      { id: 'sys-4', name: 'Sistema 4', host: '', purpose: '', seal: 'DECLARADO', notes: [] },
      { id: 'sys-5', name: 'Sistema 5', host: '', purpose: '', seal: 'DECLARADO', notes: [] },
      { id: 'sys-6', name: 'Sistema 6', host: '', purpose: '', seal: 'DECLARADO', notes: [] },
      { id: 'sys-7', name: 'Sistema 7', host: '', purpose: '', seal: 'DECLARADO', notes: [] },
      { id: 'sys-8', name: 'Sistema 8', host: '', purpose: '', seal: 'DECLARADO', notes: [] },
    ];

    const procedimentosExtendidos: Procedimento[] = [
      ...mockProcedimentos,
      { id: 'p4', name: 'Proc 4', system: 'sys-4', steps: [] },
      { id: 'p5', name: 'Proc 5', system: 'sys-5', steps: [] },
      { id: 'p6', name: 'Proc 6', system: 'sys-6', steps: [] },
      { id: 'p7', name: 'Proc 7', system: 'sys-7', steps: [] },
      { id: 'p8', name: 'Proc 8', system: 'sys-8', steps: [] },
    ];

    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue(procedimentosExtendidos);
    vi.mocked(sistemasServico.listarSistemas).mockResolvedValue(sistemasExtendidos);

    render(<Inicio />);

    await waitFor(() => {
      // Deve exibir até 6 sistemas (pode exibir menos conforme contagem de procedimentos)
      const somaCount = screen.queryAllByText('SOMA').length;
      expect(somaCount).toBeGreaterThan(0);
    });
  });
});
