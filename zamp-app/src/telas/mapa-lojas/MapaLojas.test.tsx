/**
 * Testes da tela Mapa de lojas (somente leitura).
 * O serviço é substituído por lojas fictícias para os números não dependerem de src/dados.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Loja, SituacaoLoja } from '../../tipos/loja.ts';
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

vi.mock('../../servicos/lojas-servico.ts', () => ({
  obterTodasAsLojas: () => lojasFicticias,
  contarLojasPorUf: (situacao?: SituacaoLoja) => {
    const contagem: Record<string, number> = {};
    for (const l of lojasFicticias) {
      if (situacao && l.situacao !== situacao) continue;
      contagem[l.uf] = (contagem[l.uf] ?? 0) + 1;
    }
    return contagem;
  },
}));

function renderizar() {
  const user = userEvent.setup();
  render(<MapaLojas />);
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
  it('mostra o título da tela', () => {
    renderizar();
    expect(screen.getByRole('heading', { level: 1, name: 'Mapa de lojas' })).toBeInTheDocument();
  });

  it('barra de números: total, estados com loja, ativas e em implantação', () => {
    renderizar();
    const barra = screen.getByRole('region', { name: 'Resumo das lojas' });
    expect(barra).toHaveTextContent('4 lojas');
    expect(barra).toHaveTextContent('3 de 27 estados');
    expect(barra).toHaveTextContent('1 ativas');
    expect(barra).toHaveTextContent('1 em implantação');
  });

  it('desenha os 27 estados com contagem e a legenda das faixas', () => {
    renderizar();
    expect(within(mapa()).getAllByRole('button')).toHaveLength(27);
    const sp = within(mapa()).getByRole('button', { name: 'São Paulo: 2 lojas' });
    expect(sp).toHaveClass('mapa-brasil--faixa-2');
    expect(within(mapa()).getByRole('button', { name: 'Acre: 0 lojas' })).toHaveClass(
      'mapa-brasil--faixa-0',
    );
    const legenda = screen.getByRole('group', { name: 'Legenda do mapa' });
    for (const texto of ['Sem lojas', '1', '2 a 3', '4 a 9', '10 ou mais']) {
      expect(within(legenda).getByText(texto)).toBeInTheDocument();
    }
  });

  it('clicar num estado seleciona e mostra as lojas dele; clicar de novo volta ao Brasil todo', async () => {
    const user = renderizar();
    const sp = within(mapa()).getByRole('button', { name: 'São Paulo: 2 lojas' });
    expect(sp).toHaveAttribute('aria-pressed', 'false');

    await user.click(sp);
    expect(sp).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'São Paulo' }),
    ).toBeInTheDocument();
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Alfa', 'Loja Beta']);

    await user.click(sp);
    expect(sp).toHaveAttribute('aria-pressed', 'false');
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'Lojas por estado' }),
    ).toBeInTheDocument();
    expect(nomesDasLojasNoPainel()).toHaveLength(4);
  });

  it('seleciona pelo teclado (Enter e Espaço) e volta com "Ver o Brasil todo"', async () => {
    const user = renderizar();
    const rj = within(mapa()).getByRole('button', { name: 'Rio de Janeiro: 1 loja' });
    rj.focus();
    await user.keyboard('{Enter}');
    expect(rj).toHaveAttribute('aria-pressed', 'true');
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Gama']);

    await user.keyboard(' ');
    expect(rj).toHaveAttribute('aria-pressed', 'false');

    const mg = within(mapa()).getByRole('button', { name: 'Minas Gerais: 1 loja' });
    mg.focus();
    await user.keyboard(' ');
    expect(mg).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(painel()).getByRole('button', { name: 'Ver o Brasil todo' }));
    expect(mg).toHaveAttribute('aria-pressed', 'false');
    expect(nomesDasLojasNoPainel()).toHaveLength(4);
  });

  it('cada loja mostra nome, cidade · UF, código, observação e situação em português', async () => {
    const user = renderizar();
    await user.click(within(mapa()).getByRole('button', { name: 'São Paulo: 2 lojas' }));
    const beta = within(painel())
      .getAllByRole('listitem')
      .find((li) => li.textContent?.includes('Loja Beta'));
    expect(beta).toBeDefined();
    expect(beta).toHaveTextContent('Campinas · SP · cód. LJ-B2');
    expect(beta).toHaveTextContent('Obra em andamento.');
    expect(beta).toHaveTextContent('Em implantação');
  });

  it('lista de estados: mostra os 27 com nome, sigla e contagem, e também seleciona', async () => {
    const user = renderizar();
    const resumo = screen.getByText('Ver todos os estados em lista');
    expect(resumo.tagName).toBe('SUMMARY');
    await user.click(resumo);

    const lista = screen.getByRole('list', { name: 'Estados' });
    const botoes = within(lista).getAllByRole('button');
    expect(botoes).toHaveLength(27);
    // Ordem pelo nome do estado.
    expect(botoes[0]).toHaveTextContent('Acre AC0');

    const rj = within(lista).getByRole('button', { name: /Rio de Janeiro RJ/ });
    expect(rj).toHaveTextContent('1');
    await user.click(rj);
    expect(rj).toHaveAttribute('aria-pressed', 'true');
    expect(within(mapa()).getByRole('button', { name: 'Rio de Janeiro: 1 loja' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(nomesDasLojasNoPainel()).toEqual(['Loja Gama']);

    await user.click(rj);
    expect(rj).toHaveAttribute('aria-pressed', 'false');
  });

  it.each([
    ['nome', 'alfa', ['Loja Alfa']],
    ['cidade', 'niterói', ['Loja Gama']],
    ['código', 'lj-d4', ['Loja Delta']],
    ['nome do estado', 'minas', ['Loja Delta']],
    ['sigla do estado', 'RJ', ['Loja Gama']],
  ])('busca por %s', async (_campo, termo, esperado) => {
    const user = renderizar();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar lojas' }), termo);
    expect(nomesDasLojasNoPainel()).toEqual(esperado);
    expect(
      within(painel()).getByText(`${esperado.length} resultado no Brasil todo`),
    ).toBeInTheDocument();
  });

  it('busca sem resultado mostra aviso', async () => {
    const user = renderizar();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar lojas' }), 'inexistente');
    expect(within(painel()).getByText('0 resultados no Brasil todo')).toBeInTheDocument();
    expect(within(painel()).getByText('Nada encontrado. Tente outra palavra.')).toBeInTheDocument();
  });

  it('filtro de situação muda a lista e as cores do mapa', async () => {
    const user = renderizar();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por situação' }),
      'pausada',
    );

    expect(nomesDasLojasNoPainel()).toEqual(['Loja Gama']);
    expect(within(mapa()).getByRole('button', { name: 'São Paulo: 0 lojas' })).toHaveClass(
      'mapa-brasil--faixa-0',
    );
    expect(within(mapa()).getByRole('button', { name: 'Rio de Janeiro: 1 loja' })).toHaveClass(
      'mapa-brasil--faixa-1',
    );

    // Com estado selecionado, o cabeçalho indica a situação filtrada.
    await user.click(within(mapa()).getByRole('button', { name: 'São Paulo: 0 lojas' }));
    expect(within(painel()).getByText('0 lojas · pausada')).toBeInTheDocument();
    expect(
      within(painel()).getByText('Nenhuma loja em São Paulo com esta situação.'),
    ).toBeInTheDocument();
  });
});
