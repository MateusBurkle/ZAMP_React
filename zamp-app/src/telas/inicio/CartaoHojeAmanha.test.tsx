/**
 * Testes do cartão "Hoje e amanhã" do Início. Usa os serviços reais com o armazenamento limpo e
 * "hoje" injetado em 08/12/2026. Dados de exemplo nesse dia: hoje = inauguração da Loja Barra + 5
 * agendamentos (3 agendados e 2 concluídos); amanhã = 1 agendamento; em atraso = ID SiTef (4 dias).
 */

import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as servico from '../../servicos/hoje-amanha-servico.ts';
import type { ItemHoje } from '../../utilitarios/hoje-amanha-regras.ts';
import CartaoHojeAmanha from './CartaoHojeAmanha.tsx';

vi.mock('../../servicos/hoje-amanha-servico.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../servicos/hoje-amanha-servico.ts')>();
  return { ...original, carregarItensHojeAmanha: vi.fn(original.carregarItensHojeAmanha) };
});

const HOJE = '2026-12-08';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function abrir(hoje = HOJE) {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CartaoHojeAmanha obterHoje={() => hoje} />
    </MemoryRouter>,
  );
  await screen.findByRole('group', { name: 'Filtrar por tipo' });
  return user;
}

const tile = (nome: RegExp) =>
  within(screen.getByRole('group', { name: 'Filtrar por tipo' })).getByRole('button', {
    name: nome,
  });

describe('CartaoHojeAmanha: padrão', () => {
  it('mostra título, período, tiles com contagem e as duas colunas', async () => {
    await abrir();
    expect(screen.getByRole('heading', { level: 2, name: 'Hoje e amanhã' })).toBeInTheDocument();
    expect(screen.getByText('08/12/2026 e 09/12/2026')).toBeInTheDocument();
    expect(tile(/^Todos\s*8$/)).toHaveAttribute('aria-pressed', 'true');
    expect(tile(/^Inaugurações\s*1$/)).toBeInTheDocument();
    expect(tile(/^Agendamentos\s*6$/)).toBeInTheDocument();
    expect(tile(/^Prazos\s*0$/)).toBeInTheDocument();
    expect(tile(/^Em atraso\s*1$/)).toBeInTheDocument();
    const hoje = screen.getByRole('region', { name: 'Hoje' });
    expect(within(hoje).getByText('8/12/2026'.padStart(10, '0'))).toBeInTheDocument();
    expect(within(hoje).getByText('6 itens · 2 concluídos')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Amanhã' })).getByText('1 item'),
    ).toBeInTheDocument();
  });

  it('seção Em atraso: prazo vencido com "N dias de atraso", selo Vencido e link do checklist', async () => {
    await abrir();
    const atraso = screen.getByRole('region', { name: 'Em atraso' });
    expect(within(atraso).getByText('Loja Vila Nova')).toBeInTheDocument();
    expect(within(atraso).getByText('ID SiTef · prazo original 04/12/2026')).toBeInTheDocument();
    expect(within(atraso).getByText('4 dias de atraso')).toBeInTheDocument();
    expect(within(atraso).getByText('Vencido')).toBeInTheDocument();
    expect(within(atraso).getByRole('link', { name: /Abrir checklist/ })).toHaveAttribute(
      'href',
      '/lojas/loja-003/checklist',
    );
  });

  it('itens: inauguração abre a ficha; agendamento abre a agenda no dia do item', async () => {
    await abrir();
    const hoje = screen.getByRole('region', { name: 'Hoje' });
    expect(within(hoje).getByRole('link', { name: /Abrir ficha.*Loja Barra/ })).toHaveAttribute(
      'href',
      '/lojas/loja-012',
    );
    const amanha = screen.getByRole('region', { name: 'Amanhã' });
    expect(within(amanha).getByRole('link', { name: /Abrir agenda/ })).toHaveAttribute(
      'href',
      '/agenda-fornecedores?data=2026-12-09',
    );
    expect(
      within(hoje).getByText('Inauguração hoje · etapa Obras, implantação ativa'),
    ).toBeInTheDocument();
  });

  it('limite de 5: mostra primeiro os pendentes, depois os concluídos; expandir mantém o foco', async () => {
    const user = await abrir();
    const hoje = screen.getByRole('region', { name: 'Hoje' });
    // 6 itens: 4 pendentes + 2 concluídos; aparecem 4 pendentes e 1 concluído
    expect(within(hoje).getAllByRole('listitem')).toHaveLength(5);
    expect(within(hoje).getAllByText('Concluído')).toHaveLength(1);
    const botao = within(hoje).getByRole('button', { name: /Ver todos os 6 de hoje/ });
    expect(botao).toHaveAttribute('aria-expanded', 'false');
    await user.click(botao);
    const mais = within(hoje).getByRole('button', { name: 'Mostrar menos' });
    expect(mais).toBe(botao);
    expect(mais).toHaveAttribute('aria-expanded', 'true');
    expect(mais).toHaveFocus();
    expect(within(hoje).getAllByRole('listitem')).toHaveLength(6);
    expect(within(hoje).getAllByText('Concluído')).toHaveLength(2);
    expect(within(hoje).getByRole('status')).toHaveTextContent('6 itens exibidos');
    await user.click(mais);
    expect(within(hoje).getAllByRole('listitem')).toHaveLength(5);
    expect(botao).toHaveFocus();
  });

  it('filtro por tipo: Inaugurações esconde Em atraso; Em atraso mostra só a seção', async () => {
    const user = await abrir();
    await user.click(tile(/^Inaugurações/));
    expect(tile(/^Inaugurações/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: 'Em atraso' })).not.toBeInTheDocument();
    const hoje = screen.getByRole('region', { name: 'Hoje' });
    expect(within(hoje).getAllByRole('listitem')).toHaveLength(1);
    expect(
      within(screen.getByRole('region', { name: 'Amanhã' })).getByText(
        'Nada previsto para amanhã.',
      ),
    ).toBeInTheDocument();
    // clicar de novo volta para Todos
    await user.click(tile(/^Inaugurações/));
    expect(tile(/^Todos/)).toHaveAttribute('aria-pressed', 'true');
    await user.click(tile(/^Em atraso/));
    expect(screen.getByRole('region', { name: 'Em atraso' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Hoje' })).not.toBeInTheDocument();
  });
});

describe('CartaoHojeAmanha: períodos', () => {
  it('Mês: título, "Voltar ao padrão", aviso de atraso, grupos por dia e sem seção Em atraso', async () => {
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Mês' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeInTheDocument();
    expect(screen.getByText('Período escolhido')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Em atraso' })).not.toBeInTheDocument();
    expect(screen.getByText('1 item em atraso')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Em atraso/ })).not.toBeInTheDocument();
    // dias com itens do mês, em ordem; o vencido aparece no próprio dia (04/12) com o selo Vencido
    const titulos = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titulos[0]).toMatch(/^Quarta-feira02\/12\/2026/);
    expect(titulos.some((t) => /Terça-feira08\/12\/2026 \(hoje\)/.test(t ?? ''))).toBe(true);
    expect(titulos.some((t) => /Quarta-feira09\/12\/2026 \(amanhã\)/.test(t ?? ''))).toBe(true);
    expect(screen.getByText('Prazo vencido')).toBeInTheDocument();
    // navegação: próximo mês e "Este mês"
    await user.click(screen.getByRole('button', { name: 'Ir para o próximo mês' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir agenda/ })).toHaveAttribute(
      'href',
      '/agenda-fornecedores?data=2027-01-20',
    );
    for (let i = 0; i < 4; i += 1) {
      await user.click(screen.getByRole('button', { name: 'Ir para o mês anterior' }));
    }
    expect(screen.getByRole('heading', { level: 2, name: 'Setembro de 2026' })).toBeInTheDocument();
    expect(screen.getByText('Nada previsto neste período')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Este mês' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeInTheDocument();
  });

  it('aviso "Ver em hoje e amanhã" e "Voltar ao padrão" voltam ao padrão', async () => {
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Dia' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Terça-feira, 08/12/2026' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ver em hoje e amanhã/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Hoje e amanhã' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mês' }));
    await user.click(screen.getByRole('button', { name: /Voltar ao padrão/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Hoje e amanhã' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Em atraso' })).toBeInTheDocument();
  });

  it('Dia: navega com anterior, próximo e "Ir para hoje"', async () => {
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Dia' }));
    await user.click(screen.getByRole('button', { name: 'Ir para o próximo dia' }));
    await user.click(screen.getByRole('button', { name: 'Ir para o próximo dia' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Quinta-feira, 10/12/2026' }),
    ).toBeInTheDocument();
    // 10/12: ag-004, ag-011 e o prazo do IP (vence em breve)
    expect(tile(/^Agendamentos\s*2$/)).toBeInTheDocument();
    expect(tile(/^Prazos\s*1$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ir para hoje' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Terça-feira, 08/12/2026' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ir para o dia anterior' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Segunda-feira, 07/12/2026' }),
    ).toBeInTheDocument();
  });

  it('Ano: 12 meses com acordeão; o mês atual vem aberto e os demais abrem ao tocar', async () => {
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Ano' }));
    expect(screen.getByRole('heading', { level: 2, name: '2026' })).toBeInTheDocument();
    expect(screen.getAllByText('sem itens').length).toBeGreaterThanOrEqual(9);
    const dezembro = screen.getByRole('button', { name: /Dezembro/ });
    expect(dezembro).toHaveAttribute('aria-expanded', 'true');
    const dias = screen.getAllByRole('heading', { level: 3 }).length;
    await user.click(dezembro);
    expect(dezembro).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeLessThan(dias);
    await user.click(screen.getByRole('button', { name: 'Ir para o próximo ano' }));
    expect(screen.getByRole('heading', { level: 2, name: '2027' })).toBeInTheDocument();
    // 2027: nenhum mês aberto por padrão; janeiro tem o agendamento ag-015 (20/01)
    const janeiro = screen.getByRole('button', { name: /Janeiro/ });
    expect(janeiro).toHaveAttribute('aria-expanded', 'false');
    await user.click(janeiro);
    expect(screen.getByRole('link', { name: /Abrir agenda/ })).toHaveAttribute(
      'href',
      '/agenda-fornecedores?data=2027-01-20',
    );
  });
});

describe('CartaoHojeAmanha: vazio, carregando e erro', () => {
  it('vazio: "Nada previsto para hoje e amanhã" e nenhuma seção de atraso', async () => {
    await abrir('2025-03-10');
    expect(screen.getByText('Nada previsto para hoje e amanhã')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Em atraso' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Em atraso/ })).not.toBeInTheDocument();
  });

  it('vazio com atraso: mantém a seção Em atraso acima da mensagem', async () => {
    await abrir('2027-03-10');
    expect(screen.getByText('Nada previsto para hoje e amanhã')).toBeInTheDocument();
    const atraso = screen.getByRole('region', { name: 'Em atraso' });
    expect(within(atraso).getAllByRole('listitem').length).toBeGreaterThan(0);
  });

  it('carregando: esqueleto com 5 tiles, aria-busy e texto para leitor de tela', async () => {
    let resolver: (
      v: Awaited<ReturnType<typeof servico.carregarItensHojeAmanha>>,
    ) => void = () => {};
    vi.mocked(servico.carregarItensHojeAmanha).mockReturnValueOnce(
      new Promise((r) => {
        resolver = r;
      }),
    );
    const { container } = render(
      <MemoryRouter>
        <CartaoHojeAmanha obterHoje={() => HOJE} />
      </MemoryRouter>,
    );
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando');
    expect(container.querySelectorAll('.hoje-tile--esq')).toHaveLength(5);
    expect(screen.getByRole('heading', { level: 2, name: 'Hoje e amanhã' })).toBeInTheDocument();
    await act(async () => resolver({ itens: [] }));
    await screen.findByText('Nada previsto para hoje e amanhã');
  });

  it('erro: cartão de erro com "Tentar novamente", que recarrega', async () => {
    vi.mocked(servico.carregarItensHojeAmanha).mockRejectedValueOnce(new Error('falha'));
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CartaoHojeAmanha obterHoje={() => HOJE} />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(/Ocorreu um erro/);
    expect(
      screen.getByRole('heading', { level: 2, name: /Não foi possível carregar/ }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() =>
      expect(screen.getByRole('group', { name: 'Filtrar por tipo' })).toBeInTheDocument(),
    );
  });
});

describe('CartaoHojeAmanha: cartão estreito (abas)', () => {
  function estreito() {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 600,
      height: 400,
      top: 0,
      left: 0,
      right: 600,
      bottom: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
  }

  it('mostra abas Hoje | Amanhã com setas; a aba escolhida define o painel', async () => {
    estreito();
    const user = await abrir();
    const lista = screen.getByRole('tablist', { name: 'Dia' });
    const abaHoje = within(lista).getByRole('tab', { name: /^Hoje\s*6$/ });
    const abaAmanha = within(lista).getByRole('tab', { name: /^Amanhã\s*1$/ });
    expect(abaHoje).toHaveAttribute('aria-selected', 'true');
    expect(abaHoje).toHaveAttribute('tabindex', '0');
    expect(abaAmanha).toHaveAttribute('tabindex', '-1');
    expect(screen.queryByRole('region', { name: 'Hoje' })).not.toBeInTheDocument();
    abaHoje.focus();
    await user.keyboard('{ArrowRight}');
    expect(abaAmanha).toHaveAttribute('aria-selected', 'true');
    expect(abaAmanha).toHaveFocus();
    const painel = screen.getByRole('tabpanel');
    expect(within(painel).getAllByRole('listitem')).toHaveLength(1);
    await user.keyboard('{ArrowLeft}');
    expect(abaHoje).toHaveFocus();
    await user.keyboard('{End}');
    expect(abaAmanha).toHaveFocus();
    await user.keyboard('{Home}');
    expect(abaHoje).toHaveFocus();
  });

  it('o limite de 5 pertence à aba exibida e volta recolhido ao mudar de aba', async () => {
    estreito();
    const user = await abrir();
    const painel = () => screen.getByRole('tabpanel');
    await user.click(within(painel()).getByRole('button', { name: /Ver todos os 6 de hoje/ }));
    expect(within(painel()).getAllByRole('listitem')).toHaveLength(6);
    await user.click(screen.getByRole('tab', { name: /^Amanhã/ }));
    await user.click(screen.getByRole('tab', { name: /^Hoje/ }));
    expect(within(painel()).getAllByRole('listitem')).toHaveLength(5);
  });
});

describe('CartaoHojeAmanha: avisos de HORSE (5.3f)', () => {
  const horse = (extra: Partial<ItemHoje> = {}): ItemHoje => ({
    id: 'horse:loja-h1',
    tipo: 'horse',
    data: '2026-12-09',
    lojaId: 'loja-h1',
    lojaNome: 'Loja Vila das Palmeiras',
    lojaCodigo: 'BK 0421',
    detalheBase: 'Envio à e-Deploy',
    selo: 'vence_em_breve',
    concluido: false,
    vencido: false,
    ...extra,
  });

  async function abrirComHorse(extras: ItemHoje[] = [horse()]) {
    const original = await vi
      .importActual<typeof import('../../servicos/hoje-amanha-servico.ts')>(
        '../../servicos/hoje-amanha-servico.ts',
      )
      .then((m) => m.carregarItensHojeAmanha(HOJE));
    vi.mocked(servico.carregarItensHojeAmanha).mockResolvedValueOnce({
      itens: [...original.itens, ...extras],
    });
    return abrir();
  }

  it('mostra a linha em Amanhã e o filtro HORSE entre Prazos e Em atraso, sem somar em Todos', async () => {
    await abrirComHorse();
    const nomes = within(screen.getByRole('group', { name: 'Filtrar por tipo' }))
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(nomes).toEqual([
      'Todos9',
      'Inaugurações1',
      'Agendamentos6',
      'Prazos1',
      'HORSE1',
      'Em atraso1',
    ]);
    const amanha = screen.getByRole('region', { name: 'Amanhã' });
    expect(within(amanha).getByText('2 itens')).toBeInTheDocument();
    expect(within(amanha).getByText('Loja Vila das Palmeiras')).toBeInTheDocument();
    expect(within(amanha).getByText('BK 0421')).toBeInTheDocument();
    expect(
      within(amanha).getByText('Envio à e-Deploy · prazo amanhã, 09/12/2026'),
    ).toBeInTheDocument();
    expect(within(amanha).getByText('Vence em breve')).toBeInTheDocument();
    expect(
      within(amanha).getByRole('link', {
        name: 'Abrir HORSE: Loja Vila das Palmeiras, prazo de envio',
      }),
    ).toHaveAttribute('href', '/lojas/loja-h1/horse');
  });

  it('entra também no filtro Prazos', async () => {
    const user = await abrirComHorse();
    await user.click(tile(/^Prazos/));
    expect(
      within(screen.getByRole('region', { name: 'Amanhã' })).getByText('Loja Vila das Palmeiras'),
    ).toBeInTheDocument();
  });

  it('filtro HORSE: só os avisos, sem Em atraso; acionar de novo volta a Todos', async () => {
    const user = await abrirComHorse();
    await user.click(tile(/^HORSE/));
    expect(tile(/^HORSE/)).toHaveAttribute('aria-pressed', 'true');
    expect(tile(/^Todos/)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('region', { name: 'Em atraso' })).not.toBeInTheDocument();
    expect(tile(/^Em atraso/)).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Hoje' })).getByText('Nada previsto para hoje.'),
    ).toBeInTheDocument();
    const amanha = screen.getByRole('region', { name: 'Amanhã' });
    expect(within(amanha).getAllByRole('listitem')).toHaveLength(1);
    expect(within(amanha).getByText('Loja Vila das Palmeiras')).toBeInTheDocument();
    await user.click(tile(/^HORSE/));
    expect(tile(/^Todos/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('region', { name: 'Em atraso' })).toBeInTheDocument();
  });

  it('HORSE vencida entra em Em atraso com os dias de atraso e não conta no filtro HORSE', async () => {
    await abrirComHorse([
      horse({
        id: 'horse:loja-h2',
        lojaId: 'loja-h2',
        data: '2026-12-05',
        selo: 'vencido',
        vencido: true,
      }),
    ]);
    const atraso = screen.getByRole('region', { name: 'Em atraso' });
    expect(within(atraso).getByText('2')).toBeInTheDocument();
    expect(
      within(atraso).getByText('Envio à e-Deploy · prazo original 05/12/2026'),
    ).toBeInTheDocument();
    expect(within(atraso).getByText('3 dias de atraso')).toBeInTheDocument();
    expect(tile(/^HORSE\s*0$/)).toBeInTheDocument();
  });

  it('sem avisos: o filtro HORSE existe com 0 e mostra o vazio', async () => {
    const user = await abrir();
    expect(tile(/^HORSE\s*0$/)).toBeInTheDocument();
    await user.click(tile(/^HORSE/));
    expect(screen.getByText('Nada previsto para hoje e amanhã')).toBeInTheDocument();
  });
});
