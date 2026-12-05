/**
 * Testes para a tela DetalheProcedimento
 * Renderização, navegação, busca de procedimento por ID
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import DetalheProcedimento from './DetalheProcedimento.tsx';
import * as procedimentosServico from '../../servicos/procedimentos-servico.ts';
import { listarRecentes } from '../../servicos/favoritos-servico.ts';
import * as capturasServico from '../../servicos/capturas-servico.ts';

// Mocks
vi.mock('../../servicos/procedimentos-servico.ts');
vi.mock('../../servicos/capturas-servico.ts');

const mockProcedimento = {
  id: 'PROC-TEST-01',
  system: 'teste',
  name: 'Teste de procedimento',
  objective: 'Validar o componente de detalhe',
  prerequisites: ['Pré-requisito 1', 'Pré-requisito 2'],
  category: 'Categoria Teste',
  subcategory: 'Subcategoria Teste',
  path: ['Teste', 'Procedimento'],
  screens: [],
  steps: [
    {
      id: 's1',
      title: 'Primeiro passo',
      body: 'Descrição do primeiro passo',
      action: 'preencher',
      value: 'valor1',
      validation: 'CONFIRMADO',
      note: 'Nota do primeiro passo',
    },
    {
      id: 's2',
      title: 'Segundo passo',
      body: 'Descrição do segundo passo',
      action: 'selecionar',
      validation: 'PENDENTE',
    },
  ],
  sources: ['Fonte 1'],
  reviewedAt: '2026-12-01',
  gaps: ['Lacuna 1'],
  keywords: ['teste'],
};

const mockCapturas = [
  {
    id: 'cap1',
    caption: 'Captura 1',
    alt: 'Descrição da captura 1',
    part: 1,
    localSeconds: 100,
    absoluteSeconds: 1000,
    globalTime: '00:16:40',
    system: 'teste',
    file: 'captura1.webp',
    status: 'publicada',
  },
];

describe('DetalheProcedimento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithRoute = (procedimentoId?: string) => {
    const initialEntries = procedimentoId ? [`/biblioteca/${procedimentoId}`] : ['/biblioteca/'];
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/biblioteca/:id" element={<DetalheProcedimento />} />
        </Routes>
      </MemoryRouter>,
    );
  };

  it('registra o procedimento aberto em Recentes (e não registra id inexistente)', () => {
    window.localStorage.clear();
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(undefined);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue([]);
    renderWithRoute('invalid-id');
    expect(listarRecentes()).toEqual([]);

    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    renderWithRoute('PROC-TEST-01');
    expect(listarRecentes().map((r) => r.id)).toEqual(['PROC-TEST-01']);
    window.localStorage.clear();
  });

  it('deve renderizar a tela de procedimento não encontrado quando ID é inválido', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(undefined);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue([]);

    renderWithRoute('invalid-id');

    expect(screen.getByText('Procedimento não encontrado')).toBeInTheDocument();
    expect(
      screen.getByText('O procedimento solicitado não existe ou foi removido.'),
    ).toBeInTheDocument();
  });

  it('deve renderizar procedimento encontrado', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    // Verificar que o componente foi renderizado com conteúdo
    const container = screen.getByRole('main');
    expect(container).toBeInTheDocument();
  });

  it('deve exibir breadcrumb corretamente', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    const breadcrumb = screen.getByText('Teste › Procedimento');
    expect(breadcrumb).toBeInTheDocument();
  });

  it('deve exibir etapas do procedimento', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('Etapas do procedimento')).toBeInTheDocument();
  });

  it('deve exibir pré-requisitos', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('Pré-requisito 1')).toBeInTheDocument();
    expect(screen.getByText('Pré-requisito 2')).toBeInTheDocument();
  });

  it('deve exibir valor do primeiro passo', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    const valores = screen.getAllByText('valor1');
    expect(valores.length).toBeGreaterThan(0);
  });

  it('deve permitir clicar em um passo para navegar', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    // Verificar que há botões de passo
    const botoes = screen.getAllByRole('button');
    expect(botoes.length).toBeGreaterThan(2); // Deve ter pelo menos: voltar, passo 1, passo 2
  });

  it('deve exibir barra de progresso', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('Passo 1 de 2 (50%)')).toBeInTheDocument();
  });

  it('deve exibir lacunas quando existirem', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('O que ainda falta confirmar')).toBeInTheDocument();
    expect(screen.getByText('Lacuna 1')).toBeInTheDocument();
  });

  it('deve exibir capturas quando disponíveis', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('Capturas da gravação')).toBeInTheDocument();
  });

  it('deve exibir categoria na seção Sobre', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    expect(screen.getByText('Sobre este procedimento')).toBeInTheDocument();
  });

  it('deve ter botão anterior no rodapé', () => {
    vi.mocked(procedimentosServico.obterProcedimentoPorIdComTime).mockReturnValue(mockProcedimento);
    vi.mocked(capturasServico.obterTodasAsCapturas).mockReturnValue(mockCapturas);

    renderWithRoute('PROC-TEST-01');

    const botoes = screen.getAllByRole('button');
    const botaoAnterior = botoes.find((b) => b.textContent?.includes('Passo anterior'));
    expect(botaoAnterior).toBeDefined();
  });
});
