/**
 * Testes da tela Mapa de lojas (somente leitura).
 * listarLojas é substituída por lojas fictícias para os números não dependerem de src/dados.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Loja } from '../../tipos/loja.ts';
import MapaLojas from './MapaLojas.tsx';

// vi.hoisted: o mock do serviço é içado para antes dos imports.
const { lojasFicticias } = vi.hoisted(() => {
  const lojasFicticias: Loja[] = [
    {
      id: 't-1',
      nome: 'Loja Alfa',
      uf: 'SP',
      cidade: 'São Paulo',
      codigo: 'LJ-A1',
      situacao: 'ativa',
    },
    {
      id: 't-2',
      nome: 'Loja Beta',
      uf: 'SP',
      cidade: 'Campinas',
      codigo: 'LJ-B2',
      situacao: 'implantacao',
      observacao: 'Obra em andamento.',
    },
    { id: 't-3', nome: 'Loja Gama', uf: 'RJ', cidade: 'Niterói', situacao: 'pausada' },
    {
      id: 't-4',
      nome: 'Loja Delta',
      uf: 'MG',
      cidade: 'Belo Horizonte',
      codigo: 'LJ-D4',
      situacao: 'encerrada',
    },
  ];
  return { lojasFicticias };
});

const { listarLojas } = vi.hoisted(() => ({ listarLojas: vi.fn<() => Promise<Loja[]>>() }));

// Só a leitura é substituída; as funções puras (contarLojasPorUf) são as reais.
vi.mock('../../servicos/lojas-servico.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../servicos/lojas-servico.ts')>()),
  listarLojas,
}));

beforeEach(() => {
  listarLojas.mockReset();
  listarLojas.mockResolvedValue(lojasFicticias);
});

/** Renderiza e espera as lojas carregarem. */
async function renderizar() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <MapaLojas />
    </MemoryRouter>,
  );
  await screen.findByRole('region', { name: 'Resumo das lojas' });
  // Os alertas chegam depois das lojas: espera o fim do carregamento (os totais saem de "disabled").
  await screen.findByRole('button', { name: /^Filtrar: vencidos/ });
  return user;
}

const mapa = () => screen.getByRole('group', { name: /Mapa do Brasil por estado/ });
const painel = () => screen.getByRole('complementary', { name: 'Lojas' });
const nomesDasLojasNoPainel = () =>
  within(painel())
    .queryAllByRole('listitem')
    .map((li) => li.querySelector('b')?.textContent)
    .filter((nome) => nome?.startsWith('Loja'));

describe('MapaLojas', () => {
  it('mostra "Carregando lojas…" enquanto a lista não chega', async () => {
    let entregar: (lojas: Loja[]) => void = () => undefined;
    listarLojas.mockReturnValue(
      new Promise<Loja[]>((resolver) => {
        entregar = resolver;
      }),
    );
    render(
      <MemoryRouter>
        <MapaLojas />
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Carregando lojas…');
    expect(screen.queryByRole('region', { name: 'Resumo das lojas' })).not.toBeInTheDocument();

    entregar(lojasFicticias);
    expect(await screen.findByRole('region', { name: 'Resumo das lojas' })).toBeInTheDocument();
    expect(screen.queryByText('Carregando lojas…')).not.toBeInTheDocument();
  });

  it('mostra mensagem de erro se o carregamento falhar', async () => {
    listarLojas.mockRejectedValue(new Error('falha'));
    render(
      <MemoryRouter>
        <MapaLojas />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as lojas.',
    );
    expect(screen.queryByRole('group', { name: /Mapa do Brasil/ })).not.toBeInTheDocument();
  });

  it('sem lojas cadastradas mostra o aviso de lista vazia', async () => {
    listarLojas.mockResolvedValue([]);
    render(
      <MemoryRouter>
        <MapaLojas />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Nenhuma loja cadastrada ainda')).toBeInTheDocument();
  });

  it('mostra o título da tela', async () => {
    await renderizar();
    expect(screen.getByRole('heading', { level: 1, name: 'Mapa de lojas' })).toBeInTheDocument();
  });

  it('cada loja do painel tem o link para a ficha, com a origem "mapa"', async () => {
    await renderizar();
    const primeira = lojasFicticias[0] as Loja;
    const links = screen.getAllByRole('link', { name: `Abrir ficha de ${primeira.nome}` });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute('href', `/lojas/${primeira.id}`);
  });

  it('barra de números: total, estados com loja, ativas e em implantação', async () => {
    await renderizar();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    const cartao = (rotulo: string) => within(barra).getByText(rotulo).closest('button');
    expect(cartao('Lojas')).toHaveTextContent('4em todo o Brasil');
    expect(cartao('Estados atendidos')).toHaveTextContent('3de 27 estados');
    expect(cartao('Ativas')).toHaveTextContent('1em operação');
    expect(cartao('Em implantação')).toHaveTextContent('1abertura em andamento');
  });

  it('KPIs Ativas e Em implantação filtram, ficam pressionados e sincronizam com as abas', async () => {
    const user = await renderizar();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    const ativas = within(barra).getByRole('button', { name: /lojas ativas/ });
    const implantacao = within(barra).getByRole('button', { name: /lojas em implantação/ });
    const aba = (nome: RegExp) => within(painel()).getByRole('button', { name: nome });
    expect(ativas).toHaveClass('rd-kpi', 'rd-kpi-filtro');
    expect(ativas).toHaveAttribute('aria-pressed', 'false');
    expect(aba(/^Todas/)).toHaveAttribute('aria-pressed', 'true');

    await user.click(ativas);
    expect(ativas).toHaveAttribute('aria-pressed', 'true');
    expect(implantacao).toHaveAttribute('aria-pressed', 'false');
    expect(aba(/^Ativa /)).toHaveAttribute('aria-pressed', 'true');
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Alfa']);

    await user.click(implantacao);
    expect(ativas).toHaveAttribute('aria-pressed', 'false');
    expect(aba(/^Em implantação /)).toHaveAttribute('aria-pressed', 'true');

    await user.click(implantacao);
    expect(implantacao).toHaveAttribute('aria-pressed', 'false');
    expect(aba(/^Todas/)).toHaveAttribute('aria-pressed', 'true');
  });

  it('KPI Lojas limpa a situação; Estados atendidos só destaca o KPI e mantém o mapa azul', async () => {
    const user = await renderizar();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    const lojasKpi = within(barra).getByRole('button', { name: /Ver todas as lojas/ });
    const estadosKpi = within(barra).getByRole('button', { name: /Estados atendidos/ });
    // Ao entrar: nenhum estado selecionado e o KPI Lojas ativo
    expect(lojasKpi).toHaveAttribute('aria-pressed', 'true');
    expect(within(mapa()).queryByRole('button', { pressed: true })).toBeNull();

    await user.click(within(barra).getByRole('button', { name: /lojas ativas/ }));
    expect(lojasKpi).toHaveAttribute('aria-pressed', 'false');
    await user.click(lojasKpi);
    expect(lojasKpi).toHaveAttribute('aria-pressed', 'true');
    expect(within(painel()).getByRole('button', { name: /^Todas/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(estadosKpi);
    expect(estadosKpi).toHaveAttribute('aria-pressed', 'true');
    expect(lojasKpi).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: /lista dos 27 estados/ })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Lojas por estado' })).toBeInTheDocument();
  });

  it('KPI Ativas: o mapa conta só as lojas ativas por estado (mesmo tom azul)', async () => {
    const user = await renderizar();
    expect(within(mapa()).getByRole('button', { name: 'São Paulo: 2 lojas' })).toBeInTheDocument();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    await user.click(within(barra).getByRole('button', { name: /lojas ativas/ }));
    expect(within(mapa()).getByRole('button', { name: 'São Paulo: 1 loja' })).toBeInTheDocument();
    expect(within(mapa()).getByRole('button', { name: 'Rio de Janeiro: 0 lojas' })).toBeVisible();
    expect(mapa().closest('.mapa-brasil')).toHaveClass('mapa-brasil--tom-azul');
  });

  it('Vencidos deixa o KPI Lojas sem destaque e o mapa vermelho; os KPIs de lojas voltam ao azul', async () => {
    const user = await renderizar();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    const lojasKpi = within(barra).getByRole('button', { name: /Ver todas as lojas/ });
    await user.click(screen.getByRole('button', { name: /^Filtrar: vencidos/ }));
    expect(lojasKpi).toHaveAttribute('aria-pressed', 'false');
    expect(mapa().closest('.mapa-brasil')).toHaveClass('mapa-brasil--tom-vermelho');
    await user.click(within(barra).getByRole('button', { name: /Estados atendidos/ }));
    expect(mapa().closest('.mapa-brasil')).toHaveClass('mapa-brasil--tom-azul');
    expect(screen.getByRole('button', { name: /^Filtrar: vencidos/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('desenha os 27 estados e um só mapa azul por número de lojas, com legenda', async () => {
    await renderizar();
    expect(screen.getAllByRole('group', { name: /Mapa do Brasil por estado/ })).toHaveLength(1);
    expect(within(mapa()).getAllByRole('button')).toHaveLength(27);
    const sp = within(mapa()).getByRole('button', { name: 'São Paulo: 2 lojas' });
    expect(sp).toHaveClass('mapa-brasil--faixa-2');
    const cartaoMapa = screen.getByRole('region', { name: 'Lojas por estado' });
    expect(within(cartaoMapa).getByText('Sem lojas')).toBeInTheDocument();
    expect(within(cartaoMapa).getByText('10 ou mais')).toBeInTheDocument();
  });

  it('clicar num estado seleciona e mostra as lojas dele; clicar de novo volta ao Brasil todo', async () => {
    const user = await renderizar();
    const sp = within(mapa()).getByRole('button', { name: /^São Paulo:/ });
    expect(sp).toHaveAttribute('aria-pressed', 'false');
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'Lojas do Brasil todo' }),
    ).toBeInTheDocument();

    await user.click(sp);
    expect(sp).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'Lojas em São Paulo' }),
    ).toBeInTheDocument();
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Alfa', 'Loja Beta']);

    await user.click(sp);
    expect(sp).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('heading', { level: 2, name: 'Lojas por estado' })).toBeInTheDocument();
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'Lojas do Brasil todo' }),
    ).toBeInTheDocument();
    expect(nomesDasLojasNoPainel()).toHaveLength(4);
  });

  it('seleciona pelo teclado (Enter e Espaço) e volta pelo chip do estado', async () => {
    const user = await renderizar();
    const rj = within(mapa()).getByRole('button', { name: /^Rio de Janeiro:/ });
    rj.focus();
    await user.keyboard('{Enter}');
    expect(rj).toHaveAttribute('aria-pressed', 'true');
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Gama']);

    await user.keyboard(' ');
    expect(rj).toHaveAttribute('aria-pressed', 'false');

    const mg = within(mapa()).getByRole('button', { name: /^Minas Gerais:/ });
    mg.focus();
    await user.keyboard(' ');
    expect(mg).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(painel()).getByRole('button', { name: 'Limpar estado selecionado' }));
    expect(mg).toHaveAttribute('aria-pressed', 'false');
    expect(nomesDasLojasNoPainel()).toHaveLength(4);
  });

  it('cada loja mostra nome, cidade · UF, código, observação e situação em português', async () => {
    const user = await renderizar();
    await user.click(within(mapa()).getByRole('button', { name: /^São Paulo:/ }));
    const beta = within(painel())
      .getAllByRole('listitem')
      .find((li) => li.textContent?.includes('Loja Beta'));
    expect(beta).toBeDefined();
    expect(beta).toHaveTextContent('Campinas · SP · cód. LJ-B2');
    expect(beta).toHaveTextContent('Obra em andamento.');
    expect(beta).toHaveTextContent('Em implantação');
  });

  it.each([
    ['nome', 'alfa', ['Loja Alfa']],
    ['cidade', 'niterói', ['Loja Gama']],
    ['código', 'lj-d4', ['Loja Delta']],
    ['nome do estado', 'minas', ['Loja Delta']],
    ['sigla do estado', 'RJ', ['Loja Gama']],
  ])('busca por %s', async (_campo, termo, esperado) => {
    const user = await renderizar();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar lojas' }), termo);
    expect(nomesDasLojasNoPainel()).toEqual(esperado);
    expect(
      within(painel()).getByText(`${esperado.length} resultado no Brasil todo`),
    ).toBeInTheDocument();
  });

  it('busca sem resultado mostra aviso', async () => {
    const user = await renderizar();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar lojas' }), 'inexistente');
    expect(within(painel()).getByText('0 resultados no Brasil todo')).toBeInTheDocument();
    expect(within(painel()).getByText('Nada encontrado. Tente outra palavra.')).toBeInTheDocument();
  });

  it('aba de situação muda a lista e o subtítulo do estado', async () => {
    const user = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: /^Pausada / }));

    expect(nomesDasLojasNoPainel()).toEqual(['Loja Gama']);

    // Com estado selecionado, o subtítulo indica a situação filtrada.
    await user.click(within(mapa()).getByRole('button', { name: /^São Paulo:/ }));
    expect(within(painel()).getByText('0 lojas · pausada')).toBeInTheDocument();
    expect(
      within(painel()).getByText('Nenhuma loja em São Paulo com esta situação.'),
    ).toBeInTheDocument();
  });
});
