/**
 * Testes da tela Lojas (5.11). O serviço de lista é substituído por lojas fictícias.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LojaDaLista } from '../../servicos/lojas-lista-servico.ts';
import Lojas from './Lojas.tsx';

const UUID = '3f2b8c1e-aaaa-4bbb-8ccc-123456789abc';

const { listar } = vi.hoisted(() => ({ listar: vi.fn<() => Promise<LojaDaLista[]>>() }));

vi.mock('../../servicos/lojas-lista-servico.ts', () => ({ listarLojasDaLista: listar }));

const semChecklist = { gerado: false, concluidos: 0, total: 0 };

const dados: LojaDaLista[] = [
  {
    loja: {
      id: 'loja-001',
      nome: 'Aurora Norte',
      uf: 'SP',
      cidade: 'São Paulo',
      situacao: 'implantacao',
      marca: 'Marca A',
      numero: '0124',
      inauguracao: '2026-12-19',
    },
    checklist: { gerado: true, concluidos: 6, total: 8 },
    chamados: ['CH-0001'],
  },
  {
    loja: {
      id: UUID,
      nome: 'Parque das Araucárias',
      uf: 'PR',
      cidade: 'Curitiba',
      situacao: 'ativa',
      marca: 'Marca B',
    },
    checklist: { gerado: true, concluidos: 0, total: 6 },
    chamados: [],
  },
  {
    loja: {
      id: 'loja-003',
      nome: 'Lago do Cedro',
      uf: 'GO',
      cidade: 'Goiânia',
      situacao: 'pausada',
    },
    checklist: semChecklist,
    chamados: [],
  },
  {
    loja: {
      id: 'loja-004',
      nome: 'Praça Solar',
      uf: 'BA',
      cidade: 'Salvador',
      situacao: 'encerrada',
    },
    checklist: semChecklist,
    chamados: [],
  },
];

function Destino() {
  const { pathname } = useLocation();
  return <p>Destino {pathname}</p>;
}

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/lojas']}>
      <Routes>
        <Route path="/lojas" element={<Lojas />} />
        <Route path="*" element={<Destino />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  listar.mockReset();
  listar.mockResolvedValue(dados);
});

describe('Lojas: lista', () => {
  it('mostra cabeçalho, KPIs com o total do cadastro e as colunas', async () => {
    renderizar();
    expect(await screen.findByRole('heading', { level: 1, name: 'Lojas' })).toBeVisible();
    expect(screen.getByText('Operações de loja')).toBeVisible();
    const kpis = within(screen.getByRole('region', { name: 'Resumo das lojas por situação' }));
    expect(kpis.getByRole('button', { name: /Todas as lojas\s*4/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(kpis.getByRole('button', { name: /Em implantação\s*1/ })).toBeVisible();
    for (const col of [
      'ID',
      'Loja',
      'Marca',
      'Estado',
      'Situação',
      'Inauguração',
      'Checklist',
      'Ações',
    ]) {
      expect(screen.getByRole('columnheader', { name: col })).toBeVisible();
    }
    expect(screen.getByText('4 lojas')).toBeVisible();
  });

  it('mostra checklist, inauguração e travessão conforme o dado', async () => {
    renderizar();
    const linha = (await screen.findByRole('row', { name: /Aurora Norte/ })) as HTMLElement;
    expect(within(linha).getByText('loja-001')).toBeVisible();
    expect(within(linha).getByText('19/12/2026')).toBeVisible();
    expect(within(linha).getByText('6 de 8 concluídos')).toBeVisible();
    expect(within(linha).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');

    const comZero = screen.getByRole('row', { name: /Parque das Araucárias/ });
    expect(within(comZero).getByText('0 de 6 concluídos')).toBeVisible();
    expect(within(comZero).getByText('—', { selector: 'td' })).toBeVisible();

    const naoIniciada = screen.getByRole('row', { name: /Lago do Cedro/ });
    expect(within(naoIniciada).getByText('Não iniciado')).toBeVisible();
    expect(within(naoIniciada).queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('mostra o UUID inteiro e as ações levam às três rotas pelo id completo', async () => {
    renderizar();
    const linha = await screen.findByRole('row', { name: /Parque das Araucárias/ });
    expect(within(linha).getByText(UUID)).toBeVisible();
    expect(within(linha).getByRole('link', { name: /^Ficha/ })).toHaveAttribute(
      'href',
      `/lojas/${UUID}`,
    );
    expect(within(linha).getByRole('link', { name: /^Checklist/ })).toHaveAttribute(
      'href',
      `/lojas/${UUID}/checklist`,
    );
    expect(within(linha).getByRole('link', { name: /^Entrega/ })).toHaveAttribute(
      'href',
      `/lojas/${UUID}/entrega`,
    );
  });

  it('a ação Checklist navega para /lojas/:id/checklist', async () => {
    const user = userEvent.setup();
    renderizar();
    const linha = await screen.findByRole('row', { name: /Aurora Norte/ });
    await user.click(within(linha).getByRole('link', { name: /^Checklist/ }));
    expect(screen.getByText('Destino /lojas/loja-001/checklist')).toBeVisible();
  });
});

describe('Lojas: filtros', () => {
  it('o KPI aplica o filtro Situação e Todas as lojas limpa só esse filtro', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('row', { name: /Aurora Norte/ });

    await user.click(screen.getByRole('button', { name: /Pausada/ }));
    expect(screen.getByLabelText('Situação')).toHaveValue('pausada');
    expect(screen.getByRole('row', { name: /Lago do Cedro/ })).toBeVisible();
    expect(screen.queryByRole('row', { name: /Aurora Norte/ })).not.toBeInTheDocument();
    // Os KPIs continuam mostrando o cadastro inteiro.
    expect(screen.getByRole('button', { name: /Todas as lojas\s*4/ })).toBeVisible();

    await user.type(screen.getByLabelText('Buscar lojas'), 'cedro');
    await user.click(screen.getByRole('button', { name: /Todas as lojas/ }));
    expect(screen.getByLabelText('Situação')).toHaveValue('');
    expect(screen.getByLabelText('Buscar lojas')).toHaveValue('cedro');
    expect(screen.getAllByRole('row')).toHaveLength(2); // cabeçalho + 1 loja
  });

  it('Situação e Estado se combinam; Estado lista só UFs do cadastro', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('row', { name: /Aurora Norte/ });
    const estado = screen.getByLabelText('Estado');
    expect(within(estado).getAllByRole('option')).toHaveLength(5);

    await user.selectOptions(estado, 'PR');
    expect(screen.getAllByRole('row')).toHaveLength(2);
    await user.selectOptions(screen.getByLabelText('Situação'), 'pausada');
    expect(screen.getByText('Nenhuma loja encontrada')).toBeVisible();
  });

  it('busca pelo número da loja preservando zeros e pelo número do chamado', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('row', { name: /Aurora Norte/ });
    const busca = screen.getByLabelText('Buscar lojas');

    await user.type(busca, '0124');
    expect(screen.getByRole('row', { name: /Aurora Norte/ })).toBeVisible();
    await user.clear(busca);
    await user.type(busca, '00124');
    expect(screen.getByText('Nenhuma loja encontrada')).toBeVisible();
    await user.clear(busca);
    await user.type(busca, 'CH-0001');
    expect(screen.getByRole('row', { name: /Aurora Norte/ })).toBeVisible();
  });
});

describe('Lojas: estados', () => {
  it('busca sem resultado mantém o termo e Limpar filtros restaura a lista', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('row', { name: /Aurora Norte/ });
    await user.type(screen.getByLabelText('Buscar lojas'), 'CH-009999');

    expect(screen.getByText('Nenhuma loja encontrada')).toBeVisible();
    expect(
      screen.getByText('Nenhuma loja corresponde à busca ou aos filtros selecionados.'),
    ).toBeVisible();
    expect(screen.getByLabelText('Buscar lojas')).toHaveValue('CH-009999');
    expect(screen.getByText('0 lojas')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.getByLabelText('Buscar lojas')).toHaveValue('');
    expect(screen.getByRole('row', { name: /Aurora Norte/ })).toBeVisible();
  });

  it('cadastro vazio mostra contadores zerados e o botão Abrir Mapa', async () => {
    listar.mockResolvedValue([]);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText('Nenhuma loja cadastrada')).toBeVisible();
    for (const rotulo of ['Todas as lojas', 'Ativa', 'Em implantação', 'Pausada', 'Encerrada']) {
      expect(screen.getByRole('button', { name: new RegExp(`${rotulo}\\s*0`) })).toBeVisible();
    }
    await user.click(screen.getByRole('link', { name: 'Abrir Mapa' }));
    expect(screen.getByText('Destino /mapa')).toBeVisible();
  });

  it('mostra carregando e depois o erro com nova tentativa', async () => {
    listar.mockRejectedValueOnce(new Error('falha'));
    const user = userEvent.setup();
    renderizar();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando lojas');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as lojas',
    );
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(screen.getByRole('row', { name: /Aurora Norte/ })).toBeVisible());
  });
});
