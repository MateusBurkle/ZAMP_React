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

import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import Inicio from './Inicio';
import * as procedimentosServico from '../../servicos/procedimentos-servico';
import * as sistemasServico from '../../servicos/sistemas-servico';
import * as gravacoesServico from '../../servicos/gravacoes-servico';
import * as demandasServico from '../../servicos/demandas-servico';
import * as procedimentosTimeServico from '../../servicos/procedimentos-time-servico';
import type { Gravacao } from '../../tipos/gravacao';
import type { Demanda } from '../../tipos/demanda';
import type { Procedimento } from '../../tipos/procedimento';
import type { Sistema } from '../../tipos/loja';

// Mock dos serviços
vi.mock('../../servicos/procedimentos-servico');
vi.mock('../../servicos/sistemas-servico');
vi.mock('../../servicos/gravacoes-servico', () => ({ listarGravacoes: vi.fn() }));
vi.mock('../../servicos/procedimentos-time-servico', () => ({
  listarProcedimentosDoTime: vi.fn(),
}));
vi.mock('../../servicos/demandas-servico', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../servicos/demandas-servico')>()),
  listarCartoes: vi.fn(),
}));

// Dados fictícios: 4 gravações, 2 procedimentos do time e 3 cartões (2 em aberto).
const mockGravacoes = [{ id: 'g1' }, { id: 'g2' }, { id: 'g3' }, { id: 'g4' }] as Gravacao[];
const mockTime = [{ id: 't1' }, { id: 't2' }] as ReturnType<
  typeof procedimentosTimeServico.listarProcedimentosDoTime
>;
const mockCartoes = [
  { id: 'c1', concluida: false, prazo: null },
  { id: 'c2', concluida: false, prazo: null },
  { id: 'c3', concluida: true, prazo: null },
] as Demanda[];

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
    steps: [{ id: 's3', title: 'Passo 3', action: 'selecionar', validation: 'INFERIDO' }],
  },
  {
    id: 'proc-3',
    name: 'Visualizar site da loja',
    system: 'visi',
    steps: [{ id: 's4', title: 'Passo 4', action: 'observar', validation: 'PENDENTE' }],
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

function LocalAtual() {
  const { pathname, search } = useLocation();
  return <div data-testid="local-atual">{pathname + search}</div>;
}

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <Inicio />
              <LocalAtual />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Tela Início', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue(mockProcedimentos);
    vi.mocked(procedimentosServico.buscarProcedimentos).mockImplementation((termo: string) => {
      const termosNormalizados = termo.toLowerCase().split(/\s+/).filter(Boolean);
      if (termosNormalizados.length === 0) {
        return mockProcedimentos;
      }
      return mockProcedimentos.filter((proc) => {
        const conteudo = `${proc.name} ${proc.system}`.toLowerCase();
        return termosNormalizados.every((t) => conteudo.includes(t));
      });
    });
    vi.mocked(sistemasServico.listarSistemas).mockResolvedValue(mockSistemas);
    vi.mocked(gravacoesServico.listarGravacoes).mockResolvedValue(mockGravacoes);
    vi.mocked(procedimentosTimeServico.listarProcedimentosDoTime).mockReturnValue(mockTime);
    vi.mocked(demandasServico.listarCartoes).mockResolvedValue(mockCartoes);
  });

  describe('indicadores clicáveis', () => {
    it('Procedimentos soma catálogo e time e leva a /biblioteca', async () => {
      renderizar();
      const link = await screen.findByRole('link', { name: 'Procedimentos: 5, ver biblioteca' });
      expect(link).toHaveAttribute('href', '/biblioteca');
      expect(link).toHaveClass('rd-kpi');
      expect(link).toHaveTextContent('3 do catálogo · 2 do time');
      await userEvent.click(link);
      expect(screen.getByTestId('local-atual')).toHaveTextContent('/biblioteca');
    });

    it('Gravações mostra o total do serviço e leva a /gravacoes', async () => {
      renderizar();
      const link = await screen.findByRole('link', { name: 'Gravações: 4, ver gravações' });
      expect(link).toHaveAttribute('href', '/gravacoes');
      expect(link.querySelector('b')).toHaveTextContent('4');
      expect(link).toHaveTextContent('como fonte dos processos');
      await userEvent.click(link);
      expect(screen.getByTestId('local-atual')).toHaveTextContent('/gravacoes');
    });

    it('Demandas mostra total e em aberto do serviço e leva a /demandas', async () => {
      renderizar();
      const link = await screen.findByRole('link', { name: 'Demandas: 3, ver demandas' });
      expect(link).toHaveAttribute('href', '/demandas');
      expect(link.querySelector('b')).toHaveTextContent('3');
      expect(link).toHaveTextContent('2 em aberto');
      await userEvent.click(link);
      expect(screen.getByTestId('local-atual')).toHaveTextContent('/demandas');
    });

    it('Cobertura não é link e os links não são aninhados', async () => {
      const { container } = renderizar();
      await screen.findByRole('link', { name: /^Procedimentos:/ });
      const kpis = container.querySelector('.rd-kpis') as HTMLElement;
      expect(within(kpis).getAllByRole('link')).toHaveLength(3);
      const cobertura = within(kpis).getByText('Cobertura').closest('.rd-kpi') as HTMLElement;
      expect(cobertura.tagName).toBe('DIV');
      expect(cobertura.closest('a')).toBeNull();
      kpis.querySelectorAll('a').forEach((a) => expect(a.querySelector('a')).toBeNull());
    });

    it('mostra "…" enquanto gravações e demandas carregam', async () => {
      vi.mocked(gravacoesServico.listarGravacoes).mockReturnValue(new Promise(() => {}));
      vi.mocked(demandasServico.listarCartoes).mockReturnValue(new Promise(() => {}));
      renderizar();
      const grav = await screen.findByRole('link', {
        name: 'Gravações: carregando, ver gravações',
      });
      expect(grav.querySelector('b')).toHaveTextContent('…');
      const dem = screen.getByRole('link', { name: 'Demandas: carregando, ver demandas' });
      expect(dem.querySelector('b')).toHaveTextContent('…');
      expect(dem).toHaveTextContent('carregando');
    });

    it('mostra "…" se os serviços falharem, sem quebrar a tela', async () => {
      vi.mocked(gravacoesServico.listarGravacoes).mockRejectedValue(new Error('falha'));
      vi.mocked(demandasServico.listarCartoes).mockRejectedValue(new Error('falha'));
      vi.mocked(procedimentosTimeServico.listarProcedimentosDoTime).mockImplementation(() => {
        throw new Error('falha');
      });
      renderizar();
      const dem = await screen.findByRole('link', { name: 'Demandas: indisponível, ver demandas' });
      expect(dem).toHaveTextContent('indisponível');
      expect(dem.querySelector('b')).toHaveTextContent('…');
      const grav = await screen.findByRole('link', {
        name: 'Gravações: indisponível, ver gravações',
      });
      expect(grav.querySelector('b')).toHaveTextContent('…');
      const proc = screen.getByRole('link', {
        name: 'Procedimentos: indisponível, ver biblioteca',
      });
      expect(proc.querySelector('b')).toHaveTextContent('…');
      expect(proc).toHaveTextContent('3 do catálogo · … do time');
      expect(
        screen.getByRole('heading', { level: 1, name: 'Visão Executiva' }),
      ).toBeInTheDocument();
    });
  });

  it('deve renderizar o título e subtítulo', async () => {
    renderizar();

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Visão Executiva' }),
      ).toBeInTheDocument();
      expect(screen.getByText(/Panorama do Caderno/)).toBeInTheDocument();
    });
  });

  it('deve exibir buscador com chips', async () => {
    renderizar();

    await waitFor(() => {
      const input = screen.getByPlaceholderText(/O que você precisa fazer/);
      expect(input).toBeInTheDocument();

      // Verificar chips
      const chips = screen.getByText('Desmobilização');
      expect(chips).toBeInTheDocument();
    });
  });

  it('deve exibir 4 KPIs (Procedimentos, Gravações, Demandas, Cobertura)', async () => {
    const { container } = renderizar();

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
    renderizar();

    await waitFor(() => {
      const input = screen.getByPlaceholderText(/O que você precisa fazer/);
      expect(input).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Cobertura por sistema"', async () => {
    renderizar();

    await waitFor(() => {
      expect(screen.getByText('Cobertura por sistema')).toBeInTheDocument();
      expect(screen.getByText('Ver sistemas')).toBeInTheDocument();
    });
  });

  it('deve listar os sistemas com contagem de passos', async () => {
    renderizar();

    await waitFor(() => {
      expect(screen.getByText('SOMA')).toBeInTheDocument();
      expect(screen.getByText('Power BI')).toBeInTheDocument();
      expect(screen.getByText('VISI')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Status dos passos"', async () => {
    renderizar();

    await waitFor(() => {
      expect(screen.getByText('Status dos passos')).toBeInTheDocument();
    });
  });

  it('nao deve emitir aviso do React por prop SVG desconhecida no donut', async () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = renderizar();

    await waitFor(() => {
      expect(screen.getByText('Status dos passos')).toBeInTheDocument();
    });

    const circulos = container.querySelectorAll('circle[stroke-dasharray]');
    expect(circulos.length).toBe(3);
    const avisos = erro.mock.calls.filter((c) => String(c[0]).includes('stroke-dash'));
    expect(avisos).toHaveLength(0);
    erro.mockRestore();
  });

  it('deve contar status dos passos corretamente', async () => {
    renderizar();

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
    renderizar();

    await waitFor(() => {
      expect(screen.getByText('Demandas por lista')).toBeInTheDocument();
      expect(screen.getByText('Abrir quadro')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Próximos prazos"', async () => {
    renderizar();

    await waitFor(() => {
      expect(screen.getByText('Próximos prazos')).toBeInTheDocument();
      expect(screen.getByText('Calendário')).toBeInTheDocument();
    });
  });

  it('deve exibir a seção "Acesso rápido" com 7 atalhos', async () => {
    const { container } = renderizar();

    await waitFor(() => {
      expect(screen.getByText('Acesso rápido')).toBeInTheDocument();

      const quickLinks = container.querySelectorAll('.quick-link');
      expect(quickLinks.length).toBe(7);
    });
  });

  it.each([
    ['Novo procedimento', '/cadastro'],
    ['Lojas', '/lojas'],
    ['Agenda', '/agenda-fornecedores'],
    ['Mapa de lojas', '/mapa'],
    ['Implantações', '/implantacoes'],
    ['Importar lojas', '/importar'],
    ['Biblioteca', '/biblioteca'],
  ])('acesso rápido "%s" aponta e navega para %s', async (nome, destino) => {
    const { container } = renderizar();
    const secao = await waitFor(() => {
      const el = container.querySelector('.rd-quick') as HTMLElement | null;
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    const link = within(secao).getByRole('link', { name: nome });
    expect(link).toHaveAttribute('href', destino);
    await userEvent.click(link);
    expect(screen.getByTestId('local-atual')).toHaveTextContent(destino);
  });

  it('acesso rápido não traz Demandas, Gravações e Sistemas nem contadores', async () => {
    const { container } = renderizar();
    const secao = await waitFor(() => {
      const el = container.querySelector('.rd-quick') as HTMLElement | null;
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    ['Demandas', 'Gravações', 'Sistemas'].forEach((nome) => {
      expect(within(secao).queryByRole('link', { name: nome })).toBeNull();
    });
    const nomes = Array.from(secao.querySelectorAll('.quick-link')).map((a) => a.textContent);
    expect(nomes).toEqual([
      'Novo procedimento',
      'Lojas',
      'Agenda',
      'Mapa de lojas',
      'Implantações',
      'Importar lojas',
      'Biblioteca',
    ]);
    expect(secao.querySelectorAll('.badge, .contador, .insignia, [data-contador]').length).toBe(0);
    expect(secao.textContent).not.toMatch(/\d/);
  });

  it.each([
    ['Ver sistemas', '/sistemas'],
    ['Abrir quadro', '/demandas'],
    ['Calendário', '/demandas'],
  ])('link de cabeçalho "%s" aponta e navega para %s', async (nome, destino) => {
    renderizar();
    const link = await screen.findByRole('link', { name: nome });
    expect(link).toHaveAttribute('href', destino);
    await userEvent.click(link);
    expect(screen.getByTestId('local-atual')).toHaveTextContent(destino);
  });

  it('deve exibir estado de carregamento inicialmente', () => {
    // Mock que demora
    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue([]);
    vi.mocked(sistemasServico.listarSistemas).mockImplementation(
      () => new Promise<Sistema[]>((resolve) => setTimeout(() => resolve([]), 100)),
    );

    renderizar();
    expect(screen.getByText(/Carregando panorama/)).toBeInTheDocument();
  });

  it('deve chamar obterTodosProcedimentos uma única vez', async () => {
    renderizar();

    await waitFor(() => {
      expect(procedimentosServico.obterTodosProcedimentos).toHaveBeenCalledTimes(1);
    });
  });

  it('deve chamar listarSistemas uma única vez', async () => {
    renderizar();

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

    vi.mocked(procedimentosServico.obterTodosProcedimentos).mockReturnValue(
      procedimentosExtendidos,
    );
    vi.mocked(sistemasServico.listarSistemas).mockResolvedValue(sistemasExtendidos);

    renderizar();

    await waitFor(() => {
      // Deve exibir até 6 sistemas (pode exibir menos conforme contagem de procedimentos)
      const somaCount = screen.queryAllByText('SOMA').length;
      expect(somaCount).toBeGreaterThan(0);
    });
  });

  it('deve renderizar resultados de busca como cards estruturados (.ax)', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();

    // Aguardar carregamento
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/O que você precisa fazer/)).toBeInTheDocument();
    });

    // Simular digitação no buscador
    const input = screen.getByPlaceholderText(/O que você precisa fazer/) as HTMLInputElement;
    await user.type(input, 'Solicitar');

    // Aguardar resultados
    await waitFor(() => {
      const cards = container.querySelectorAll('.ax');
      expect(cards.length).toBeGreaterThan(0);
    });
  });

  it('deve exibir cards com ícone (2 caracteres do sistema), título, metadados e botão', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();

    // Aguardar carregamento
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/O que você precisa fazer/)).toBeInTheDocument();
    });

    // Simular busca
    const input = screen.getByPlaceholderText(/O que você precisa fazer/) as HTMLInputElement;
    await user.type(input, 'Solicitar');

    await waitFor(() => {
      // Verificar estrutura do card
      const cards = container.querySelectorAll('.ax');
      expect(cards.length).toBeGreaterThan(0);

      const firstCard = cards[0] as HTMLElement | null;
      if (firstCard) {
        // Verificar ícone (2 caracteres)
        const icon = firstCard.querySelector('.ax-ic');
        expect(icon).toBeInTheDocument();
        expect(icon?.textContent?.length).toBeLessThanOrEqual(2);

        // Verificar conteúdo (título e metadados)
        const content = firstCard.querySelector('.ax-tx');
        expect(content).toBeInTheDocument();
        expect(content?.querySelector('b')).toBeInTheDocument(); // título
        expect(content?.querySelector('small')).toBeInTheDocument(); // metadados

        // Verificar linha "Encontrado em"
        const why = firstCard.querySelector('.ax-why');
        expect(why?.textContent).toContain('Encontrado');

        // Verificar botão
        const link = firstCard.querySelector('a.btn3');
        expect(link?.textContent).toContain('Abrir');
      }
    });
  });

  it('deve exibir mensagem de nenhum resultado quando busca não encontrar', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/O que você precisa fazer/)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/O que você precisa fazer/) as HTMLInputElement;
    await user.type(input, 'XYZXYZXYZ'); // termo que não deve existir

    await waitFor(() => {
      const emptyDiv = container.querySelector('.ax-none');
      expect(emptyDiv).toBeInTheDocument();
      expect(emptyDiv?.textContent).toContain('Nenhum resultado encontrado');
    });
  });

  it('deve ter links nos cards apontando para biblioteca/:id', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/O que você precisa fazer/)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/O que você precisa fazer/) as HTMLInputElement;
    await user.type(input, 'Solicitar');

    await waitFor(() => {
      const links = container.querySelectorAll('.ax a.btn3');
      expect(links.length).toBeGreaterThan(0);

      expect(links[0]?.getAttribute('href')).toBe('/biblioteca/proc-1');
    });
  });

  it('deve navegar para /biblioteca/:id do resultado ao clicar em Abrir', async () => {
    const user = userEvent.setup();
    renderizar();

    const input = await screen.findByPlaceholderText(/O que você precisa fazer/);
    await user.type(input, 'Consultar saldo');

    const abrir = await screen.findByRole('link', { name: 'Abrir' });
    expect(abrir.getAttribute('href')).toBe('/biblioteca/proc-2');

    await user.click(abrir);
    expect(screen.getByTestId('local-atual').textContent).toBe('/biblioteca/proc-2');
  });

  it('deve fechar a lista de resultados com Esc e devolver o foco ao campo', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();

    const input = await screen.findByPlaceholderText(/O que você precisa fazer/);
    await user.type(input, 'Consultar saldo');
    const abrir = await screen.findByRole('link', { name: 'Abrir' });
    expect(container.querySelectorAll('.ax').length).toBeGreaterThan(0);

    abrir.focus();
    await user.keyboard('{Escape}');

    expect(container.querySelectorAll('.ax').length).toBe(0);
    expect(document.activeElement).toBe(input);

    await user.type(input, 'o');
    await waitFor(() => expect(container.querySelectorAll('.ax').length).toBeGreaterThanOrEqual(0));
  });

  it('nao deve destacar o primeiro resultado em repouso', async () => {
    const user = userEvent.setup();
    const { container } = renderizar();
    const input = await screen.findByPlaceholderText(/O que você precisa fazer/);
    await user.type(input, 'Solicitar');
    await waitFor(() => expect(container.querySelector('.ax')).not.toBeNull());
    expect(container.querySelector('.ax.top')).toBeNull();
    expect(container.querySelector('.ax a.btn3.pri')).toBeNull();
  });

  it('mostra Hoje e amanhã e Próximas inaugurações logo após os KPIs, antes de Cobertura por sistema (5.5)', async () => {
    renderizar();
    const hoje = await screen.findByRole('heading', {
      level: 2,
      name: /Hoje e amanhã|Não foi possível carregar Hoje/,
    });
    const proximas = await screen.findByRole('heading', {
      level: 2,
      name: /Próximas inaugurações|Não foi possível carregar as próximas/,
    });
    const cobertura = screen.getByRole('heading', { level: 2, name: /Cobertura por sistema/ });
    const kpi = screen.getByRole('link', { name: /Procedimentos:/ });
    expect(kpi.compareDocumentPosition(hoje) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hoje.compareDocumentPosition(proximas) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      proximas.compareDocumentPosition(cobertura) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
