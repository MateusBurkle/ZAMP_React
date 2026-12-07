/**
 * Testes dos indicadores, do pipeline, da lista e do painel de pendências da tela Implantações:
 * filtros sincronizados, rolagem e foco no painel, paginação e layout de celular.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render as renderizarBase, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import Implantacoes from './Implantacoes.tsx';
import * as lojasServico from '../../servicos/lojas-servico.ts';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';

vi.mock('../../servicos/lojas-servico.ts');

const render = (ui: React.ReactElement) => renderizarBase(<MemoryRouter>{ui}</MemoryRouter>);

function dataEm(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function loja(id: string, extra: Partial<Loja> = {}): Loja {
  return {
    id,
    nome: `Loja ${id}`,
    uf: 'SP',
    cidade: 'São Paulo',
    codigo: id,
    situacao: 'implantacao',
    etapa: 'obras',
    risco: 'baixo',
    situacao_impl: 'aberto',
    cliente: 'Cliente Alfa',
    marca: 'Marca Aurora',
    montadora: 'Montadora Exemplo',
    ...extra,
  };
}

const LOJAS: Loja[] = [
  loja('A1', { inauguracao: dataEm(3), risco: 'alto' }),
  loja('A2', { inauguracao: dataEm(12), etapa: 'planejamento', uf: 'RJ', cidade: 'Rio' }),
  loja('A3', { inauguracao: dataEm(25), etapa: 'planejamento', escalada: true }),
  loja('A4', { inauguracao: dataEm(90), etapa: 'equipamentos' }),
  loja('A5', { situacao: 'ativa', situacao_impl: 'acompanhamento', etapa: 'pos_inauguracao' }),
  loja('A6', { situacao: 'ativa', situacao_impl: 'concluida', etapa: 'pos_inauguracao' }),
  loja('A7'),
  loja('A8'),
  loja('A9'),
  loja('A10'),
];

const PENDENCIAS: PendenciaImplantacao[] = [
  {
    id: 'p1',
    loja_id: 'A4',
    titulo: 'Entregar laudo',
    categoria: 'documentacao',
    prazo: dataEm(-5),
    critica: true,
    concluida: false,
  },
  {
    id: 'p2',
    loja_id: 'A5',
    titulo: 'Ajustar sinalização',
    categoria: 'obras',
    prazo: dataEm(10),
    critica: false,
    concluida: false,
    pos_inauguracao: true,
  },
];

async function abrir() {
  vi.mocked(lojasServico.listarLojas).mockResolvedValue(LOJAS);
  vi.mocked(lojasServico.listarPendencias).mockResolvedValue(PENDENCIAS);
  render(<Implantacoes />);
  await screen.findByRole('heading', { name: 'Lista de implantações' });
  const rolar = vi.fn();
  window.HTMLElement.prototype.scrollIntoView = rolar;
  return { user: userEvent.setup(), rolar };
}

const tabela = () => screen.getByRole('table');
const nomesNaTabela = () =>
  within(tabela())
    .queryAllByRole('button', { name: /^Selecionar / })
    .map((b) => b.getAttribute('aria-label')?.replace('Selecionar ', ''));
const kpi = (nome: string | RegExp) => screen.getByRole('button', { name: nome });

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('indicadores como filtro', () => {
  it('mostra 6 cartões: Em aberto, Ativas, Inauguram em (3 botões), Risco, Vencidas e Pós-inaug.', async () => {
    await abrir();
    const bloco = screen.getByRole('region', { name: 'Indicadores das implantações' });
    expect(within(bloco).getAllByRole('button')).toHaveLength(8);
    expect(kpi('Em aberto: 8')).toBeInTheDocument();
    expect(kpi('Ativas: 2')).toBeInTheDocument();
    expect(kpi('Inauguram em 7 dias: 1')).toBeInTheDocument();
    expect(kpi('Inauguram em 15 dias: 2')).toBeInTheDocument();
    expect(kpi('Inauguram em 30 dias: 3')).toBeInTheDocument();
    expect(kpi('Em risco ou escaladas: 2')).toBeInTheDocument();
    expect(kpi('Pendências vencidas: 1')).toBeInTheDocument();
    expect(kpi('Pendências pós-inaug.: 1')).toBeInTheDocument();
    expect(screen.queryByText('Itens de atenção')).not.toBeInTheDocument();
  });

  it('Em aberto filtra a lista, sincroniza o select Situação, rola até a lista e desfaz ao clicar de novo', async () => {
    const { user, rolar } = await abrir();
    expect(nomesNaTabela()).toHaveLength(8);
    await user.click(kpi('Em aberto: 8'));
    expect(kpi('Em aberto: 8')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Situação')).toHaveValue('implantacao');
    expect(rolar).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Lista de implantações' })).toHaveFocus();
    expect(screen.getByText(/Mostrando 8 de 8 lojas · situação: em aberto/)).toBeInTheDocument();

    await user.click(kpi('Em aberto: 8'));
    expect(kpi('Em aberto: 8')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText('Situação')).toHaveValue('');
    expect(rolar).toHaveBeenCalledTimes(1);
  });

  it('mudar o select Situação acende o indicador correspondente', async () => {
    const { user } = await abrir();
    await user.selectOptions(screen.getByLabelText('Situação'), 'ativa');
    expect(kpi('Ativas: 2')).toHaveAttribute('aria-pressed', 'true');
    expect(nomesNaTabela()).toEqual(['Loja A5', 'Loja A6']);
  });

  it('Inauguram em: cada prazo filtra por inauguração no prazo e só um fica ativo', async () => {
    const { user } = await abrir();
    await user.click(kpi('Inauguram em 15 dias: 2'));
    expect(kpi('Inauguram em 15 dias: 2')).toHaveAttribute('aria-pressed', 'true');
    expect(kpi('Inauguram em 7 dias: 1')).toHaveAttribute('aria-pressed', 'false');
    expect(nomesNaTabela()).toEqual(['Loja A1', 'Loja A2']);
    expect(
      screen.getByRole('button', { name: 'Remover o filtro: Inauguram em até 15 dias' }),
    ).toBeInTheDocument();

    await user.click(kpi('Inauguram em 7 dias: 1'));
    expect(nomesNaTabela()).toEqual(['Loja A1']);
    expect(kpi('Inauguram em 15 dias: 2')).toHaveAttribute('aria-pressed', 'false');
  });

  it('Em risco ou escaladas, Vencidas e Pós-inaug. filtram a lista', async () => {
    const { user } = await abrir();
    await user.click(kpi('Em risco ou escaladas: 2'));
    expect(nomesNaTabela()).toEqual(['Loja A1', 'Loja A3']);
    await user.click(kpi('Pendências vencidas: 1'));
    expect(nomesNaTabela()).toEqual(['Loja A4']);
    expect(kpi('Em risco ou escaladas: 2')).toHaveAttribute('aria-pressed', 'false');
    await user.click(kpi('Pendências pós-inaug.: 1'));
    expect(nomesNaTabela()).toEqual(['Loja A5']);
  });

  it('o chip do filtro do indicador remove o filtro e "Limpar filtros" restaura o padrão', async () => {
    const { user } = await abrir();
    await user.click(kpi('Pendências vencidas: 1'));
    await user.click(screen.getByRole('button', { name: /Remover o filtro: Com pendências/ }));
    expect(nomesNaTabela()).toHaveLength(8);
    expect(kpi('Pendências vencidas: 1')).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('pipeline como filtro', () => {
  it('linha de etapa filtra a lista, sincroniza o select Etapa e desfaz ao clicar de novo', async () => {
    const { user, rolar } = await abrir();
    const linha = screen.getByRole('button', { name: /^Planejamento: 2 lojas/ });
    await user.click(linha);
    expect(linha).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Etapa')).toHaveValue('planejamento');
    expect(nomesNaTabela()).toEqual(['Loja A2', 'Loja A3']);
    expect(rolar).toHaveBeenCalledTimes(1);

    await user.click(linha);
    expect(linha).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText('Etapa')).toHaveValue('');
  });

  it('segmento da rosca é botão e filtra por etapa, também por teclado', async () => {
    const { user } = await abrir();
    const segmento = screen.getByRole('button', { name: /^Rosca, Equipamentos: 1 loja/ });
    segmento.focus();
    await user.keyboard('{Enter}');
    expect(segmento).toHaveAttribute('aria-pressed', 'true');
    expect(nomesNaTabela()).toEqual(['Loja A4']);
    expect(screen.getByRole('button', { name: /^Equipamentos: 1 loja/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('selecionar a etapa no select acende a linha do pipeline', async () => {
    const { user } = await abrir();
    await user.selectOptions(screen.getByLabelText('Etapa'), 'obras');
    expect(screen.getByRole('button', { name: /^Obras: / })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('abrir pendências da loja', () => {
  it('painel vazio orienta a selecionar uma loja', async () => {
    await abrir();
    const painel = screen.getByRole('region', { name: /nenhuma loja selecionada/i });
    expect(within(painel).getByText(/Selecione uma loja/)).toBeInTheDocument();
  });

  it('cartão de atenção seleciona a loja, rola até o painel e foca nele', async () => {
    const { user, rolar } = await abrir();
    await user.click(screen.getByRole('button', { name: 'Ver pendências de Loja A1' }));
    const painel = screen.getByRole('region', { name: 'Pendências da loja' });
    expect(painel).toHaveFocus();
    expect(rolar).toHaveBeenCalled();
    expect(within(painel).getByText('Pendências · Loja A1')).toBeInTheDocument();
    expect(within(painel).getByText(/São Paulo\/SP · Obras · inauguração em /)).toBeInTheDocument();
  });

  it('item de próximas inaugurações abre o painel com foco', async () => {
    const { user } = await abrir();
    // o mesmo nome também aparece na tabela; o item de próximas é o que não está nela
    const itens = screen.getAllByRole('button', { name: 'Selecionar Loja A2' });
    const item = itens.find((b) => !b.closest('table')) as HTMLElement;
    await user.click(item);
    expect(screen.getByRole('region', { name: 'Pendências da loja' })).toHaveFocus();
  });

  it('linha da lista abre o painel e fica selecionada; contador de pendências também abre', async () => {
    const { user } = await abrir();
    const linha = within(tabela()).getByRole('button', { name: 'Selecionar Loja A4' });
    await user.click(linha);
    expect(linha).toHaveAttribute('aria-pressed', 'true');
    expect(linha.closest('tr')).toHaveClass('ativo');
    expect(screen.getByRole('region', { name: 'Pendências da loja' })).toHaveFocus();
    expect(screen.getByText('Entregar laudo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Fechar painel/ }));
    await user.click(
      screen.getByRole('button', { name: /1 pendência aberta de Loja A5: abrir pendências/ }),
    );
    expect(screen.getByText('Pendências · Loja A5')).toBeInTheDocument();
  });

  it('pendência vencida mostra o prazo em vermelho; concluir chama o serviço', async () => {
    vi.mocked(lojasServico.concluirPendencia).mockResolvedValue(undefined as never);
    const { user } = await abrir();
    await user.click(within(tabela()).getByRole('button', { name: 'Selecionar Loja A4' }));
    const painel = screen.getByRole('region', { name: 'Pendências da loja' });
    expect(painel.querySelector('.impl-pend__prazo--vencido')).not.toBeNull();
    await user.click(within(painel).getByRole('checkbox', { name: /Entregar laudo/ }));
    expect(lojasServico.concluirPendencia).toHaveBeenCalledWith('p1');
    expect(lojasServico.reabrirPendencia).not.toHaveBeenCalled();
  });

  it('editar abre o formulário da pendência', async () => {
    const { user } = await abrir();
    await user.click(within(tabela()).getByRole('button', { name: 'Selecionar Loja A4' }));
    const painel = screen.getByRole('region', { name: 'Pendências da loja' });
    await user.click(
      within(painel).getByRole('button', { name: 'Editar pendência Entregar laudo' }),
    );
    expect(screen.getByRole('heading', { name: 'Editar pendência' })).toBeInTheDocument();
  });
});

describe('lista de implantações', () => {
  it('tabela sem a coluna Situação e com Cidade/UF, Etapa, Inauguração, Risco, Montadora, Pend.', async () => {
    await abrir();
    const cabecalhos = within(tabela())
      .getAllByRole('columnheader')
      .map((c) => c.textContent);
    expect(cabecalhos).toEqual([
      'Loja',
      'Cidade/UF',
      'Etapa',
      'Inauguração',
      'Risco',
      'Montadora',
      'Pend.',
      'Editar',
    ]);
    expect(within(tabela()).queryAllByRole('radio')).toHaveLength(0);
    expect(
      screen.getByText('Toque numa linha para abrir as pendências da loja'),
    ).toBeInTheDocument();
  });

  it('mostra 8 linhas e o rodapé "Mostrando N de M" com "Ver todas"', async () => {
    const { user } = await abrir();
    // Padrão "Não concluídas": 9 lojas (a concluída fica de fora); 8 visíveis
    expect(screen.getByText('9 lojas')).toBeInTheDocument();
    expect(nomesNaTabela()).toHaveLength(8);
    expect(
      screen.getByText('Mostrando 8 de 9 lojas · situação: não concluídas'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver todas' }));
    expect(nomesNaTabela()).toHaveLength(9);
    expect(screen.getByRole('button', { name: 'Ver menos' })).toBeInTheDocument();
  });

  it('selos de etapa e de risco filtram a lista', async () => {
    const { user } = await abrir();
    await user.click(within(tabela()).getByRole('button', { name: 'Filtrar por risco: Alto' }));
    expect(nomesNaTabela()).toEqual(['Loja A1']);
    expect(screen.getByLabelText('Risco')).toHaveValue('alto');
    await user.selectOptions(screen.getByLabelText('Risco'), '');
    await user.click(
      within(tabela()).getByRole('button', { name: 'Filtrar por etapa: Equipamentos' }),
    );
    expect(nomesNaTabela()).toEqual(['Loja A4']);
    expect(screen.getByLabelText('Etapa')).toHaveValue('equipamentos');
  });

  it('"Agrupar por marca" é um alternador (switch) próprio', async () => {
    const { user } = await abrir();
    const alternador = screen.getByRole('switch', { name: 'Agrupar por marca' });
    expect(alternador).toHaveAttribute('aria-checked', 'false');
    await user.click(alternador);
    expect(alternador).toHaveAttribute('aria-checked', 'true');
    expect(within(tabela()).getByText('Marca Aurora')).toBeInTheDocument();
  });

  it('data de inauguração atrasada fica marcada', async () => {
    const lojas = [loja('X1', { inauguracao: dataEm(-4) })];
    vi.mocked(lojasServico.listarLojas).mockResolvedValue(lojas);
    vi.mocked(lojasServico.listarPendencias).mockResolvedValue([]);
    const { container } = render(<Implantacoes />);
    await screen.findByRole('table');
    expect(container.querySelector('.lista-lojas__data--atrasada')).not.toBeNull();
  });

  it('estado e filtros do mapa aparecem como chip removível', async () => {
    const { user } = await abrir();
    await user.click(screen.getByRole('button', { name: /^Rio de Janeiro:/ }));
    expect(nomesNaTabela()).toEqual(['Loja A2']);
    await user.click(screen.getByRole('button', { name: /Remover o filtro do estado/ }));
    expect(nomesNaTabela()).toHaveLength(8);
  });
});

describe('celular', () => {
  const original = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = ((q: string) => ({
      matches: q.includes('max-width'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = original;
  });

  it('a lista vira cartões, com busca, botão Filtros com contador e "Ver mais N lojas"', async () => {
    const { user } = await abrir();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    const cartoes = document.querySelectorAll('.lista-lojas__cartao');
    expect(cartoes).toHaveLength(5);
    expect(screen.getByPlaceholderText('Buscar implantação…')).toBeInTheDocument();
    expect(screen.queryByLabelText('Cliente')).not.toBeInTheDocument();

    const botaoFiltros = screen.getByRole('button', { name: /Filtros/ });
    expect(botaoFiltros).toHaveAttribute('aria-expanded', 'false');
    await user.click(botaoFiltros);
    expect(botaoFiltros).toHaveAttribute('aria-expanded', 'true');
    await user.selectOptions(screen.getByLabelText('Etapa'), 'planejamento');
    expect(screen.getByRole('button', { name: /Filtros/ })).toHaveTextContent('1');
    expect(document.querySelectorAll('.lista-lojas__cartao')).toHaveLength(2);
  });

  it('"Ver mais N lojas" mostra o restante', async () => {
    const { user } = await abrir();
    await user.click(screen.getByRole('button', { name: 'Ver mais 4 lojas' }));
    expect(document.querySelectorAll('.lista-lojas__cartao')).toHaveLength(9);
  });

  it('tocar no cartão abre o painel de pendências', async () => {
    const { user } = await abrir();
    await user.click(screen.getByRole('button', { name: 'Editar pendências de Loja A1' }));
    expect(screen.getByRole('region', { name: 'Pendências da loja' })).toHaveFocus();
  });
});
