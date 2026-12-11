/**
 * Testes do Painel HORSE (/horse). Usa os serviços reais com o armazenamento do navegador limpo a
 * cada teste e data fixa (10/12/2026). Lojas fictícias.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { atualizarSituacaoItem, gerarChecklist } from '../../servicos/checklist-servico.ts';
import {
  definirConferencia,
  definirLojaReferencia,
  marcarComoEnviada,
} from '../../servicos/horse-servico.ts';
import { criarLoja, type DadosLoja } from '../../servicos/lojas-servico.ts';
import { IDS_CONFERENCIA_PROPRIA } from '../../utilitarios/horse-regras.ts';
import HorsePainel from './HorsePainel.tsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 10, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

const base: DadosLoja = {
  nome: 'Vila das Palmeiras',
  uf: 'SP',
  cidade: 'São Paulo',
  situacao: 'implantacao',
  marca: 'Burger King',
  numero: '0421',
  inauguracao: '2026-12-22',
};

const criar = (extra: Partial<DadosLoja> = {}) => criarLoja({ ...base, ...extra });

async function conferirTudo(lojaId: string, refId: string) {
  await gerarChecklist(lojaId);
  for (const item of ['separacao-equipamentos', 'id-sitef', 'ip']) {
    await atualizarSituacaoItem(lojaId, item, 'concluido');
  }
  for (const id of IDS_CONFERENCIA_PROPRIA) await definirConferencia(lojaId, id, true);
  await definirLojaReferencia(lojaId, refId);
}

/** Cenário do Figma: 3 aguardando (1 vencida), 2 prontas, 1 enviada. */
async function cenario() {
  const ref = await criar({
    nome: 'Referência',
    numero: '0001',
    situacao: 'ativa',
    marca: 'Outra',
  });
  await criar();
  const praca = await criar({
    nome: 'Praça do Sol',
    numero: '0184',
    marca: 'Subway',
    uf: 'PE',
    inauguracao: '2026-12-24',
  });
  const estacao = await criar({
    nome: 'Estação das Flores',
    numero: '0927',
    uf: 'MG',
    inauguracao: '2026-12-29',
  });
  const patio = await criar({
    nome: 'Pátio do Cedro',
    numero: '0297',
    marca: 'Subway',
    uf: 'RS',
    inauguracao: '2026-12-23',
  });
  await criar({
    nome: 'Vale Sereno',
    numero: '0148',
    marca: 'Subway',
    uf: 'GO',
    inauguracao: undefined,
  });
  await criar({
    nome: 'Bosque do Luar',
    numero: '0248',
    marca: 'Starbucks',
    inauguracao: '2027-01-15',
  });
  for (const l of [praca, estacao, patio]) await conferirTudo(l.id, ref.id);
  await marcarComoEnviada(patio.id, '2026-12-10', '2026-12-10');
  return { praca, estacao, patio };
}

function abrir() {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(
    <MemoryRouter initialEntries={['/horse']}>
      <Routes>
        <Route path="/horse" element={<HorsePainel />} />
        <Route path="/lojas/:id/horse" element={<p>Tela da HORSE da loja</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

const kpi = (nome: string) => screen.getByRole('button', { name: new RegExp(`^${nome}`) });
const linhasDaTabela = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('Painel HORSE: lista e KPIs', () => {
  it('mostra cabeçalho, KPIs com o total do painel e as linhas na ordem do Figma', async () => {
    await cenario();
    abrir();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Painel HORSE' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Operações de loja')).toBeInTheDocument();
    await screen.findByRole('table');
    expect(kpi('Aguardando dados')).toHaveTextContent('3');
    expect(kpi('Pronta para envio')).toHaveTextContent('2');
    expect(kpi('Enviada')).toHaveTextContent('1');
    expect(kpi('Atrasadas')).toHaveTextContent('1');
    expect(screen.getByText('6 lojas')).toBeInTheDocument();
    expect(
      within(screen.getByRole('table'))
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual([
      'Marca',
      'Número',
      'Loja',
      'UF',
      'Inauguração',
      'Situação',
      'Itens que faltam',
      'Prazo de envio',
      'Ação',
    ]);
    const nomes = linhasDaTabela().map((r) => within(r).getAllByRole('cell')[2]?.textContent);
    expect(nomes).toEqual([
      'Vila das Palmeiras',
      'Praça do Sol',
      'Estação das Flores',
      'Pátio do Cedro',
      'Vale Sereno',
      'Bosque do Luar',
    ]);
  });

  it('prazos, selos, sem inauguração e Starbucks', async () => {
    await cenario();
    abrir();
    await screen.findByRole('table');
    const [vila, praca, estacao, patio, vale, bosque] = linhasDaTabela() as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    expect(within(vila).getByText('09/12/2026')).toBeInTheDocument();
    expect(within(vila).getByText('Vencido')).toBeInTheDocument();
    expect(within(vila).getByText('Faltam 22 itens')).toBeInTheDocument();
    expect(within(praca).getByText('11/12/2026')).toBeInTheDocument();
    expect(within(praca).getByText('Vence em breve')).toBeInTheDocument();
    expect(within(praca).getByText('Pronta para envio')).toBeInTheDocument();
    expect(within(praca).getByText('Nenhum')).toBeInTheDocument();
    expect(within(estacao).getByText('15/12/2026')).toBeInTheDocument();
    expect(within(estacao).queryByText(/Vencido|Vence em breve/)).toBeNull();
    expect(within(patio).getByText('Enviada')).toBeInTheDocument();
    expect(within(patio).getByText('10/12/2026')).toBeInTheDocument();
    expect(within(patio).queryByText(/Vencido|Vence em breve/)).toBeNull();
    expect(within(vale).getByText('Defina a inauguração')).toBeInTheDocument();
    expect(within(vale).getByText('—')).toBeInTheDocument();
    expect(within(bosque).getByText('Netlogic')).toBeInTheDocument();
    expect(within(bosque).getByText('Sem prazo e-Deploy')).toBeInTheDocument();
    expect(within(bosque).getByText('Por definir')).toBeInTheDocument();
    expect(within(bosque).getByText('15/01/2027')).toBeInTheDocument();
  });

  it('número preserva zeros à esquerda', async () => {
    await cenario();
    abrir();
    await screen.findByRole('table');
    expect(within(linhasDaTabela()[0] as HTMLElement).getByText('0421')).toBeInTheDocument();
  });

  it('marca fora do escopo e loja ativa sem dado de HORSE não entram', async () => {
    await criar({ nome: 'Outra Marca', marca: 'Outra' });
    await criar({ nome: 'Já ativa', situacao: 'ativa' });
    await criar({ nome: 'Entra', numero: '0002' });
    abrir();
    await screen.findByRole('table');
    expect(linhasDaTabela()).toHaveLength(1);
    expect(screen.queryByText('Outra Marca')).toBeNull();
    expect(screen.queryByText('Já ativa')).toBeNull();
  });

  it('loja ativa com dado de HORSE gravado entra', async () => {
    const l = await criar({ nome: 'Já ativa', situacao: 'ativa' });
    await definirConferencia(l.id, 'pos', true);
    abrir();
    await screen.findByRole('table');
    expect(screen.getByText('Já ativa')).toBeInTheDocument();
  });
});

describe('Painel HORSE: filtros', () => {
  it('KPI Atrasadas filtra, mostra a identificação e Limpar filtros; contagens não mudam', async () => {
    const user = (await cenario(), abrir());
    await screen.findByRole('table');
    expect(kpi('Atrasadas')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
    await user.click(kpi('Atrasadas'));
    expect(kpi('Atrasadas')).toHaveAttribute('aria-pressed', 'true');
    expect(linhasDaTabela()).toHaveLength(1);
    expect(screen.getByText('1 loja')).toBeInTheDocument();
    expect(screen.getByLabelText('Filtros aplicados')).toHaveTextContent('Atrasadas');
    expect(kpi('Aguardando dados')).toHaveTextContent('3');
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(linhasDaTabela()).toHaveLength(6);
    expect(kpi('Atrasadas')).toHaveAttribute('aria-pressed', 'false');
  });

  it('KPI de situação filtra, alterna e acompanha o seletor Situação', async () => {
    const user = (await cenario(), abrir());
    await screen.findByRole('table');
    await user.click(kpi('Pronta para envio'));
    expect(kpi('Pronta para envio')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Situação')).toHaveValue('pronta');
    expect(linhasDaTabela()).toHaveLength(2);
    await user.click(kpi('Pronta para envio'));
    expect(linhasDaTabela()).toHaveLength(6);
    await user.selectOptions(screen.getByLabelText('Situação'), 'enviada');
    expect(kpi('Enviada')).toHaveAttribute('aria-pressed', 'true');
    expect(linhasDaTabela()).toHaveLength(1);
  });

  it('busca por número ou nome e filtro de marca', async () => {
    const user = (await cenario(), abrir());
    await screen.findByRole('table');
    await user.type(screen.getByLabelText('Buscar lojas'), '0184');
    expect(linhasDaTabela()).toHaveLength(1);
    await user.clear(screen.getByLabelText('Buscar lojas'));
    await user.type(screen.getByLabelText('Buscar lojas'), 'palmeiras');
    expect(linhasDaTabela()).toHaveLength(1);
    await user.clear(screen.getByLabelText('Buscar lojas'));
    await user.selectOptions(screen.getByLabelText('Marca'), 'Subway');
    expect(linhasDaTabela()).toHaveLength(3);
    expect(
      within(screen.getByLabelText('Marca'))
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Todas as marcas', 'Burger King', 'Subway', 'Starbucks']);
  });

  it('busca sem resultado: mantém a busca e oferece Limpar filtros', async () => {
    const user = (await cenario(), abrir());
    await screen.findByRole('table');
    await user.type(screen.getByLabelText('Buscar lojas'), 'Loja Horizonte Azul');
    expect(screen.getByRole('heading', { name: 'Nenhuma loja encontrada' })).toBeInTheDocument();
    expect(screen.getByLabelText('Buscar lojas')).toHaveValue('Loja Horizonte Azul');
    expect(screen.getByText('0 lojas')).toBeInTheDocument();
    expect(kpi('Aguardando dados')).toHaveTextContent('3');
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.getByLabelText('Buscar lojas')).toHaveValue('');
    expect(linhasDaTabela()).toHaveLength(6);
  });
});

describe('Painel HORSE: vazio, erro e Abrir', () => {
  it('nenhuma loja para acompanhar: KPIs zerados e orientação', async () => {
    abrir();
    expect(
      await screen.findByRole('heading', { name: 'Nenhuma loja para acompanhar' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/aparecem aqui após o cadastro/)).toBeInTheDocument();
    for (const n of ['Aguardando dados', 'Pronta para envio', 'Enviada', 'Atrasadas']) {
      expect(kpi(n)).toHaveTextContent('0');
    }
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('Abrir leva à HORSE da loja, com nome acessível que identifica a loja', async () => {
    const loja = await criar();
    const user = abrir();
    const link = await screen.findByRole('link', { name: 'Abrir HORSE de Vila das Palmeiras' });
    expect(link).toHaveAttribute('href', `/lojas/${encodeURIComponent(loja.id)}/horse`);
    expect(link).toHaveTextContent('Abrir');
    await user.click(link);
    expect(screen.getByText('Tela da HORSE da loja')).toBeInTheDocument();
  });
});
