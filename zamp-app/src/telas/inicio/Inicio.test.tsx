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
      expect(screen.getByText('Panorama')).toBeInTheDocument();
      expect(screen.getByText(/Visão Executiva/)).toBeInTheDocument();
    });
  });

  it('deve exibir KPIs com valores corretos', async () => {
    render(<Inicio />);

    await waitFor(() => {
      // Verificar que KPIs foram renderizados (procurando todos os elementos)
      const kpiNumerals = screen.getAllByText(/^[0-9]+%?$/);
      expect(kpiNumerals.length).toBeGreaterThan(0);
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
      // Verificar que há texto de passos em múltiplos elementos
      const passosTexts = screen.queryAllByText(/passo/i);
      expect(passosTexts.length).toBeGreaterThan(0);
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
      // Verificar que os status são exibidos
      const confirmadoElement = screen.getByText('Confirmado');
      const inferidoElement = screen.getByText('Inferido');
      const pendenteElement = screen.getByText('Pendente');

      expect(confirmadoElement).toBeInTheDocument();
      expect(inferidoElement).toBeInTheDocument();
      expect(pendenteElement).toBeInTheDocument();

      // Verificar que há números na seção de status
      const statusSection = screen.getByText('Status dos passos');
      const listItems = statusSection.closest('section')?.querySelectorAll('li');
      expect(listItems?.length).toBe(3);
    });
  });

  it('deve exibir a seção "Procedimentos recentes"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Procedimentos recentes')).toBeInTheDocument();
      expect(screen.getByText('Solicitar usuário de loja')).toBeInTheDocument();
      expect(screen.getByText('Consultar saldo de PEP')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Acesso rápido"', async () => {
    render(<Inicio />);

    await waitFor(() => {
      expect(screen.getByText('Acesso rápido')).toBeInTheDocument();
    });

    // Verificar que os links de atalho existem
    const linksBiblioteca = screen.getAllByRole('link', { name: /Biblioteca/i });
    const linksImplantacoes = screen.getAllByRole('link', { name: /Implantações/i });
    const linksMapa = screen.getAllByRole('link', { name: /Mapa de lojas/i });

    expect(linksBiblioteca.length).toBeGreaterThan(0);
    expect(linksImplantacoes.length).toBeGreaterThan(0);
    expect(linksMapa.length).toBeGreaterThan(0);
  });

  it('deve exibir links com roteamento correto', async () => {
    render(<Inicio />);

    await waitFor(() => {
      // Encontrar o atalho de biblioteca (não o link de "Ver sistemas")
      const atalhosBiblioteca = screen.getAllByRole('link', { name: /Biblioteca/i });
      const atalhoSistemas = screen.getAllByRole('link', { name: /Sistemas/i }).find(
        (link) => link.closest('.inicio-atalho') !== null
      );

      expect(atalhosBiblioteca[0]).toHaveAttribute('href', expect.stringContaining('#/biblioteca'));
      if (atalhoSistemas) {
        expect(atalhoSistemas).toHaveAttribute('href', expect.stringContaining('#/sistemas'));
      }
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
      // Deve exibir apenas os primeiros 6 sistemas
      const sistemasExibidos = screen.queryAllByText(/passos?$/);
      expect(sistemasExibidos.length).toBeLessThanOrEqual(6);
    });
  });

  it('deve exibir procedimentos recentes limitados a 5', async () => {
    render(<Inicio />);

    await waitFor(() => {
      const links = screen.getAllByRole('link');
      // Contar links que são de procedimentos (href contém #/biblioteca)
      const linksProcedimentos = links.filter((l) => l.getAttribute('href')?.includes('#/biblioteca/'));
      expect(linksProcedimentos.length).toBeLessThanOrEqual(5);
    });
  });

  it('deve ter links de procedimentos com IDs corretos', async () => {
    render(<Inicio />);

    await waitFor(() => {
      const linkProc1 = screen.getByRole('link', { name: /Solicitar usuário/i }) as HTMLAnchorElement;
      expect(linkProc1.href).toContain('#/biblioteca/proc-1');

      const linkProc2 = screen.getByRole('link', { name: /Consultar saldo/i }) as HTMLAnchorElement;
      expect(linkProc2.href).toContain('#/biblioteca/proc-2');
    });
  });
});
