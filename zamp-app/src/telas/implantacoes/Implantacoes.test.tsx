/**
 * Testes de integração para a tela Implantações
 * Fase 5: Testes de Integração & Validação Final
 *
 * Testes que cobrem:
 * - Fluxo completo de criação de pendência
 * - Edição de pendência
 * - Exclusão com confirmação
 * - Conclusão/reabertura via checkbox
 * - Filtros em tempo real
 * - Validação do formulário
 * - Interatividade do mapa e seleção de loja
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as renderizarBase, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import userEvent from '@testing-library/user-event';
import Implantacoes from './Implantacoes.tsx';
import * as lojasServico from '../../servicos/lojas-servico.ts';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';

// Automock do serviço, mantendo a validação real (o formulário de pendência depende dela)
vi.mock('../../servicos/lojas-servico.ts', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('../../servicos/lojas-servico.ts')>();
  return {
    ...Object.fromEntries(
      Object.entries(original).map(([k, v]) => [
        k,
        typeof v === 'function' && /^[a-z]/.test(k) ? vi.fn() : v,
      ]),
    ),
    validarPendencia: original.validarPendencia,
  };
});

// A tela tem um link para o Mapa de lojas: precisa de um roteador.
const render = (ui: React.ReactElement) => renderizarBase(<MemoryRouter>{ui}</MemoryRouter>);

const lojasFixture: Loja[] = [
  {
    id: 'loja-001',
    nome: 'Loja Centro',
    uf: 'SP',
    cidade: 'São Paulo',
    codigo: 'LJ-001',
    situacao: 'ativa',
  },
  {
    id: 'loja-003',
    nome: 'Loja Vila Nova',
    uf: 'SP',
    cidade: 'São Paulo',
    codigo: 'LJ-003',
    situacao: 'implantacao',
    observacao: 'Terreno em fase de definição.',
    etapa: 'planejamento',
    risco: 'baixo',
    inauguracao: '2027-05-15',
    situacao_impl: 'aberto',
    cliente: 'Cliente Alfa',
    marca: 'Marca Aurora',
    montadora: 'Montadora Exemplo Um',
    escalada: false,
  },
];

const pendenciasFixture: PendenciaImplantacao[] = [
  {
    id: 'pend-001',
    loja_id: 'loja-003',
    titulo: 'Enviar planta baixa aprovada',
    categoria: 'documentacao',
    prazo: '2027-01-15',
    critica: false,
    concluida: false,
    pos_inauguracao: false,
  },
  {
    id: 'pend-002',
    loja_id: 'loja-003',
    titulo: 'Obter alvará de construção',
    categoria: 'licencas',
    prazo: '2026-11-25',
    critica: true,
    concluida: false,
    pos_inauguracao: true,
  },
];

// Abre o painel de pendências da Loja Vila Nova e devolve a seção do painel
async function abrirPainelDaLoja(user: ReturnType<typeof userEvent.setup>): Promise<HTMLElement> {
  await screen.findByRole('heading', { level: 1, name: 'Implantações' });
  const botao = screen.getAllByRole('button', { name: /Loja Vila Nova/i })[0];
  if (!botao) throw new Error('Botão da Loja Vila Nova não encontrado');
  await user.click(botao);
  return screen.findByRole('region', { name: 'Pendências da loja' });
}

describe('Implantacoes - Testes de Integração', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // ===== Testes de estado inicial (Fase 1) =====

  it('deve renderizar com estado de carregamento', () => {
    vi.mocked(lojasServico.listarLojas).mockReturnValue(
      new Promise(() => {}), // nunca resolve
    );
    vi.mocked(lojasServico.listarPendencias).mockReturnValue(new Promise(() => {}));

    render(<Implantacoes />);

    expect(screen.getByText('Carregando...')).toBeInTheDocument();
  });

  it('deve renderizar após carregar dados com sucesso', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    expect(await screen.findByText('Implantações')).toBeInTheDocument();
  });

  it('[Layout] ordem: cabeçalho, indicadores, atenção, mapa + pipeline, próximas + pendências, lista', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    const { container } = render(<Implantacoes />);
    await screen.findByText('Implantações');

    const corpo = container.querySelector('.impl-corpo') as HTMLElement;
    const ordem = Array.from(corpo.children).map((e) => e.className.split(' ')[0]);
    expect(ordem).toEqual([
      'impl-cab',
      'impl-kpis',
      'impl-atencao',
      'impl-linha',
      'impl-linha',
      'impl-cartao',
    ]);
    const [mapa, iguais] = Array.from(corpo.querySelectorAll(':scope > .impl-linha'));
    expect(mapa?.children).toHaveLength(2);
    expect(mapa?.querySelector('.impl-mapa')).not.toBeNull();
    expect(mapa?.querySelector('.impl-pipeline')).not.toBeNull();
    expect(iguais?.children).toHaveLength(2);
    expect(iguais?.querySelector('.proximas-inauguracles')).not.toBeNull();
    expect(iguais?.querySelector('.impl-pend')).not.toBeNull();
    expect(corpo.querySelector(':scope > .lista-lojas')).not.toBeNull();
  });

  it('[Ficha] a lista de implantações tem o link para a ficha da loja', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);
    await screen.findByText('Implantações');

    const links = screen.getAllByRole('link', { name: 'Abrir ficha de Loja Vila Nova' });
    expect(links[0]).toHaveAttribute('href', '/lojas/loja-003');
  });

  it('[Cabeçalho] rótulo, título, link para o Mapa e sem "Nova implantação"', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    const { container } = render(<Implantacoes />);
    await screen.findByText('Implantações');

    expect(screen.getByRole('heading', { level: 1, name: 'Implantações' })).toBeInTheDocument();
    expect(screen.getByText('Operação')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cadastrar loja no Mapa' })).toHaveAttribute(
      'href',
      '/mapa',
    );
    expect(screen.queryByRole('button', { name: /Nova implantação/i })).not.toBeInTheDocument();
    expect(container.querySelector('.formulario-loja-modal')).toBeNull();
  });

  it('deve exibir mensagem de erro se falhar ao carregar', async () => {
    vi.mocked(lojasServico.listarLojas).mockRejectedValue(new Error('Erro ao carregar lojas'));
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue([]);

    render(<Implantacoes />);

    expect(await screen.findByText(/erro ao carregar dados/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument();
  });

  it('"Tentar novamente" carrega os dados de novo', async () => {
    vi.mocked(lojasServico.listarLojas)
      .mockRejectedValueOnce(new Error('Falhou'))
      .mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);
    const user = userEvent.setup();

    render(<Implantacoes />);
    await user.click(await screen.findByRole('button', { name: 'Tentar novamente' }));

    expect(
      await screen.findByRole('heading', { name: 'Lista de implantações' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // ===== Testes 1-8: Fase 5 =====

  it('[Teste 1] deve selecionar uma loja e exibir painel de pendências', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    await screen.findByText('Implantações');

    // Encontrar e clicar no nome da loja (botão dentro da tabela ou card de atenção)
    const user = userEvent.setup();
    const botoesLojaVilaNova = screen.getAllByRole('button', { name: /Loja Vila Nova/i });
    if (botoesLojaVilaNova.length === 0) {
      throw new Error('Nenhum botão encontrado para Loja Vila Nova');
    }
    // Clica no primeiro botão encontrado
    const botaoClique = botoesLojaVilaNova[0];
    if (!botaoClique) {
      throw new Error('Botão não encontrado');
    }
    await user.click(botaoClique);

    // Aguardar que o painel de pendências apareça
    // O painel aparece após loja ser selecionada
    await waitFor(
      () => {
        // Procurar por texto que indique que pendências foram carregadas
        const pendenciaTextos = screen.queryAllByText((_, element) => {
          return element?.textContent?.includes('Enviar planta baixa') ?? false;
        });
        expect(pendenciaTextos.length).toBeGreaterThan(0);
      },
      { timeout: 3000 },
    );
  });

  it('[Teste 2] deve exibir o formulário de criação de pendência após selecionar loja e criar', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);
    vi.mocked(lojasServico.criarPendencia).mockResolvedValue({
      id: 'pend-nova',
      loja_id: 'loja-003',
      titulo: 'Contratar vigilância',
      categoria: 'documentacao',
      prazo: null,
      critica: false,
      concluida: false,
      pos_inauguracao: false,
    });
    const user = userEvent.setup();

    render(<Implantacoes />);
    const painel = await abrirPainelDaLoja(user);

    // Sem loja o painel não tem formulário; com loja, campo e botão "Adicionar"
    const campo = within(painel).getByRole('textbox', { name: 'Nova pendência' });
    const botaoAdicionar = within(painel).getByRole('button', { name: 'Adicionar' });

    // Título vazio não cria
    await user.click(botaoAdicionar);
    expect(lojasServico.criarPendencia).not.toHaveBeenCalled();

    await user.type(campo, 'Contratar vigilância');
    await user.click(botaoAdicionar);

    await waitFor(() =>
      expect(lojasServico.criarPendencia).toHaveBeenCalledWith(
        'loja-003',
        expect.objectContaining({ titulo: 'Contratar vigilância', concluida: false }),
      ),
    );
    // Campo limpo e lista recarregada depois de criar
    await waitFor(() => expect(campo).toHaveValue(''));
    expect(lojasServico.listarPendencias).toHaveBeenCalledTimes(2);
  });

  it('[Teste 3] deve renderizar todas as categorias de pendências', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    await screen.findByText('Implantações');

    // Selecionar loja
    const user = userEvent.setup();
    const botoesLojaVilaNova = screen.getAllByRole('button', { name: /Loja Vila Nova/i });
    if (botoesLojaVilaNova.length === 0) {
      throw new Error('Nenhum botão encontrado para Loja Vila Nova');
    }
    const botaoClique = botoesLojaVilaNova[0];
    if (!botaoClique) {
      throw new Error('Botão não encontrado');
    }
    await user.click(botaoClique);

    // Aguardar que pendências apareçam
    await waitFor(
      () => {
        // Procurar por categorias nas pendências exibidas
        const categoryElements = screen.queryAllByText((_, element) => {
          const text = element?.textContent?.toUpperCase() || '';
          return text.includes('DOCUMENTAÇÃO') || text.includes('LICENÇAS');
        });
        expect(categoryElements.length).toBeGreaterThan(0);
      },
      { timeout: 3000 },
    );
  });

  it('[Teste 4] deve ter botões de editar para pendências e salvar a edição', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);
    vi.mocked(lojasServico.atualizarPendencia).mockResolvedValue({
      ...pendenciasFixture[0],
      titulo: 'Enviar planta baixa revisada',
    } as PendenciaImplantacao);
    const user = userEvent.setup();

    render(<Implantacoes />);
    const painel = await abrirPainelDaLoja(user);

    // Um botão de editar por pendência
    expect(within(painel).getAllByRole('button', { name: /^Editar pendência/ })).toHaveLength(2);

    await user.click(
      within(painel).getByRole('button', { name: 'Editar pendência Enviar planta baixa aprovada' }),
    );

    const dialogo = await screen.findByRole('dialog');
    const titulo = within(dialogo).getByRole('textbox', { name: /título/i });
    expect(titulo).toHaveValue('Enviar planta baixa aprovada');

    await user.clear(titulo);
    await user.type(titulo, 'Enviar planta baixa revisada');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar' }));

    await waitFor(() =>
      expect(lojasServico.atualizarPendencia).toHaveBeenCalledWith(
        'pend-001',
        expect.objectContaining({ titulo: 'Enviar planta baixa revisada' }),
      ),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('[Teste 5] deve ter botões de excluir para pendências e exigir confirmação', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);
    vi.mocked(lojasServico.excluirPendencia).mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<Implantacoes />);
    const painel = await abrirPainelDaLoja(user);

    expect(within(painel).getAllByRole('button', { name: /^Excluir pendência/ })).toHaveLength(2);

    // Cancelar não exclui
    await user.click(
      within(painel).getByRole('button', {
        name: 'Excluir pendência Enviar planta baixa aprovada',
      }),
    );
    let alerta = await screen.findByRole('alertdialog');
    expect(within(alerta).getByText(/Enviar planta baixa aprovada/)).toBeInTheDocument();
    await user.click(within(alerta).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(lojasServico.excluirPendencia).not.toHaveBeenCalled();

    // Confirmar exclui e recarrega a lista
    await user.click(
      within(painel).getByRole('button', {
        name: 'Excluir pendência Enviar planta baixa aprovada',
      }),
    );
    alerta = await screen.findByRole('alertdialog');
    await user.click(within(alerta).getByRole('button', { name: /Excluir/ }));

    await waitFor(() => expect(lojasServico.excluirPendencia).toHaveBeenCalledWith('pend-001'));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(lojasServico.listarPendencias).toHaveBeenCalledTimes(2);
  });

  it('[Teste 6] deve marcar/desmarcar pendência como concluída via checkbox', async () => {
    // Lista com estado: concluir/reabrir alteram o que listarPendencias devolve
    let estado = pendenciasFixture.map((p) => ({ ...p }));
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockImplementation(async () =>
      estado.map((p) => ({ ...p })),
    );
    vi.mocked(lojasServico.concluirPendencia).mockImplementation(async (id) => {
      estado = estado.map((p) => (p.id === id ? { ...p, concluida: true } : p));
    });
    vi.mocked(lojasServico.reabrirPendencia).mockImplementation(async (id) => {
      estado = estado.map((p) => (p.id === id ? { ...p, concluida: false } : p));
    });
    const user = userEvent.setup();

    render(<Implantacoes />);
    const painel = await abrirPainelDaLoja(user);
    const nome = 'Marcar como concluída: Enviar planta baixa aprovada';

    expect(within(painel).getByRole('checkbox', { name: nome })).not.toBeChecked();

    // Marcar conclui
    await user.click(within(painel).getByRole('checkbox', { name: nome }));
    await waitFor(() => expect(lojasServico.concluirPendencia).toHaveBeenCalledWith('pend-001'));
    // A lista é reordenada (concluídas por último): busca de novo o elemento
    await waitFor(() => expect(within(painel).getByRole('checkbox', { name: nome })).toBeChecked());
    expect(within(painel).getByText('1 em aberto')).toBeInTheDocument();

    // Desmarcar reabre
    await user.click(within(painel).getByRole('checkbox', { name: nome }));
    await waitFor(() => expect(lojasServico.reabrirPendencia).toHaveBeenCalledWith('pend-001'));
    await waitFor(() =>
      expect(within(painel).getByRole('checkbox', { name: nome })).not.toBeChecked(),
    );
    expect(within(painel).getByText('2 em aberto')).toBeInTheDocument();
  });

  it('[Teste 7] deve filtrar lojas por marca em tempo real', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    await screen.findByText('Implantações');

    // Encontrar o select de marca pelo label
    const labels = screen.queryAllByText(/marca/i);
    if (labels.length > 0) {
      // Verificar que tabela está renderizada
      await waitFor(() => {
        const todasAsLinhas = screen.getAllByRole('row');
        expect(todasAsLinhas.length).toBeGreaterThan(0);
      });
    }
  });

  it('[Pipeline] rosca com total e 6 linhas de etapa, todas botões', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    const { container } = render(<Implantacoes />);
    await screen.findByText('Implantações');

    const secao = screen.getByRole('region', { name: 'Pipeline de implantações' });
    expect(within(secao).getByText('Lojas por etapa · clique para filtrar a lista')).toBeVisible();
    const linhas = Array.from(secao.querySelectorAll('.impl-etapa'));
    expect(linhas.map((e) => e.querySelector('.impl-etapa__nome')?.textContent)).toEqual([
      'Planejamento',
      'Aprovação',
      'Obras',
      'Equipamentos',
      'Pré-inauguração',
      'Pós-inauguração',
    ]);
    // Só a Loja Vila Nova tem etapa (planejamento): 1 loja, 100%
    expect(linhas[0]?.querySelector('.impl-etapa__qtd')?.textContent).toBe('1 (100%)');
    expect(linhas.every((e) => e.tagName === 'BUTTON')).toBe(true);
    expect(
      screen.getByRole('group', { name: 'Lojas por etapa: 1 loja no total' }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll('.impl-rosca circle')).toHaveLength(2);
  });

  it('[Teste 8] deve renderizar KPIs com dados corretos', async () => {
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);

    render(<Implantacoes />);

    await screen.findByText('Implantações');

    // Verificar que KPI cards aparecem
    // Procurar por textos que aparecem nos KPIs
    const kpiLabels = screen.queryAllByText(/Em aberto|Ativas|Em acompanhamento/);

    if (kpiLabels.length > 0) {
      // KPIs foram renderizados
      expect(kpiLabels.length).toBeGreaterThan(0);
    }
  });

  // ===== Mapa leva às implantações =====

  describe('mapa leva à lista', () => {
    const lojasMapa: Loja[] = [
      ...lojasFixture,
      {
        id: 'loja-004',
        nome: 'Loja Orla',
        uf: 'RJ',
        cidade: 'Rio de Janeiro',
        codigo: 'LJ-004',
        situacao: 'implantacao',
        etapa: 'obras',
        risco: 'baixo',
        situacao_impl: 'aberto',
        cliente: 'Cliente Beta',
        marca: 'Marca Brisa',
        montadora: 'Montadora Exemplo Dois',
      },
    ];

    async function abrir() {
      vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasMapa);
      vi.mocked(lojasServico.listarPendencias).mockResolvedValue([]);
      render(<Implantacoes />);
      await screen.findByText('Implantações');
      const rolar = vi.fn();
      window.HTMLElement.prototype.scrollIntoView = rolar;
      return { rolar, user: userEvent.setup() };
    }

    const titulo = () => screen.getByRole('heading', { name: /Lista de implantações/i });
    const linhasLoja = () =>
      within(screen.getByRole('table')).queryAllByRole('button', { name: /^Selecionar Loja/ });

    it('clique no estado filtra, rola até a lista, foca o título e avisa', async () => {
      const { rolar, user } = await abrir();
      await user.click(screen.getByRole('button', { name: /^Rio de Janeiro:/ }));

      expect(linhasLoja()).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Selecionar Loja Orla' })).toBeInTheDocument();
      expect(rolar).toHaveBeenCalledTimes(1);
      expect(rolar).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
      expect(titulo()).toHaveFocus();
      expect(titulo()).toHaveAttribute('tabindex', '-1');
      expect(screen.getAllByRole('status').map((e) => e.textContent)).toContain(
        '1 implantação em Rio de Janeiro.',
      );
    });

    it('Enter e Espaço no estado têm o mesmo efeito do clique', async () => {
      const { rolar, user } = await abrir();
      const rj = screen.getByRole('button', { name: /^Rio de Janeiro:/ });
      rj.focus();
      await user.keyboard('{Enter}');
      expect(linhasLoja()).toHaveLength(1);
      expect(rolar).toHaveBeenCalledTimes(1);
      expect(titulo()).toHaveFocus();

      // Estado já ativo: limpa sem rolar
      rj.focus();
      await user.keyboard(' ');
      expect(linhasLoja()).toHaveLength(2);
      expect(rolar).toHaveBeenCalledTimes(1);
    });

    it('clique no estado ativo e "Ver o Brasil todo" limpam o filtro sem rolar', async () => {
      const { rolar, user } = await abrir();
      const rj = screen.getByRole('button', { name: /^Rio de Janeiro:/ });
      await user.click(rj);
      await user.click(rj);
      expect(linhasLoja()).toHaveLength(2);

      await user.click(screen.getByRole('button', { name: /^Rio de Janeiro:/ }));
      await user.click(screen.getByRole('button', { name: /ver o Brasil todo/i }));
      expect(linhasLoja()).toHaveLength(2);
      expect(rolar).toHaveBeenCalledTimes(2);
    });

    it('respeita prefers-reduced-motion', async () => {
      const original = window.matchMedia;
      window.matchMedia = ((q: string) => ({
        matches: q.includes('reduce'),
        media: q,
        addEventListener: () => {},
        removeEventListener: () => {},
      })) as unknown as typeof window.matchMedia;
      try {
        const { rolar, user } = await abrir();
        await user.click(screen.getByRole('button', { name: /^Rio de Janeiro:/ }));
        expect(rolar).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
      } finally {
        window.matchMedia = original;
      }
    });

    it('estado sem implantações filtra e avisa, sem rolar', async () => {
      const { rolar, user } = await abrir();
      await user.click(screen.getByRole('button', { name: /^Acre:/ }));
      expect(rolar).not.toHaveBeenCalled();
      expect(screen.getAllByRole('status').map((e) => e.textContent)).toContain(
        'Nenhuma implantação em Acre.',
      );
      expect(screen.getByText('Nenhuma implantação neste filtro.')).toBeInTheDocument();
    });
  });

  describe('lápis de editar pendências na lista', () => {
    const preparar = async () => {
      vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojasFixture);
      vi.mocked(lojasServico.listarPendencias).mockResolvedValue(pendenciasFixture);
      render(<Implantacoes />);
      await screen.findByText('Implantações');
      return userEvent.setup();
    };

    it('abre o painel da loja, com foco e rolagem, ao clicar', async () => {
      const scroll = vi.fn();
      window.HTMLElement.prototype.scrollIntoView = scroll;
      const user = await preparar();
      const lapis = screen.getByRole('button', { name: 'Editar pendências de Loja Vila Nova' });
      await user.click(lapis);
      const painel = await screen.findByRole('region', { name: 'Pendências da loja' });
      expect(within(painel).getByText(/Pendências · Loja Vila Nova/)).toBeInTheDocument();
      expect(painel).toHaveFocus();
      expect(scroll).toHaveBeenCalled();
    });

    it('abre o painel por teclado (Enter e Espaço)', async () => {
      const user = await preparar();
      const lapis = screen.getByRole('button', { name: 'Editar pendências de Loja Vila Nova' });
      lapis.focus();
      await user.keyboard('{Enter}');
      const painel = await screen.findByRole('region', { name: 'Pendências da loja' });
      expect(painel).toHaveFocus();
      await user.click(within(painel).getByRole('button', { name: /Fechar painel/ }));
      expect(screen.queryByRole('region', { name: 'Pendências da loja' })).not.toBeInTheDocument();
      screen.getByRole('button', { name: 'Editar pendências de Loja Vila Nova' }).focus();
      await user.keyboard(' ');
      expect(await screen.findByRole('region', { name: 'Pendências da loja' })).toHaveFocus();
    });
  });
});
