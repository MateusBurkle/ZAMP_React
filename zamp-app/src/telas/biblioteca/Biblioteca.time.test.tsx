/**
 * Testes: Biblioteca com procedimentos do time (criados via serviço, dados fictícios).
 */

import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import Biblioteca from './Biblioteca.tsx';
import {
  salvarProcedimentoDoTime,
  type StatusTime,
} from '../../servicos/procedimentos-time-servico.ts';
import { alternarFavorito, registrarRecente } from '../../servicos/favoritos-servico.ts';
import { novoRascunhoVazio, passoVazio } from '../cadastro/rascunho-utilitarios.ts';

afterEach(() => window.localStorage.clear());

function salvar(nome: string, status: StatusTime, minuto: number, categoria = 'Cat fictícia') {
  const res = salvarProcedimentoDoTime(
    {
      ...novoRascunhoVazio(),
      nome,
      sistema: 'outro',
      categoria,
      passos: [{ ...passoVazio(), titulo: 'Passo fictício' }],
    },
    status,
    new Date(2026, 11, 5, 10, minuto),
  );
  if (!res.ok) throw new Error('falha ao salvar');
  return res.linha;
}

const montar = () =>
  render(
    <MemoryRouter>
      <Biblioteca />
    </MemoryRouter>,
  );

describe('Biblioteca com itens do time', () => {
  it('mostra o time antes do catálogo, com chip e código, e atualiza KPIs e contadores', () => {
    const a = salvar('Alfa fictício', 'rascunho', 1);
    const b = salvar('Beta fictício', 'em_revisao', 2);
    const { container } = montar();
    const cartoes = container.querySelectorAll('.pc2-grid > li.pc2');
    expect(cartoes).toHaveLength(12);
    expect(cartoes[0]).toHaveClass('time');
    expect(within(cartoes[0] as HTMLElement).getByText('Beta fictício')).toBeInTheDocument();
    expect(within(cartoes[0] as HTMLElement).getByText('Em revisão')).toBeInTheDocument();
    expect(within(cartoes[0] as HTMLElement).getByText(b.codigo)).toBeInTheDocument();
    expect(within(cartoes[1] as HTMLElement).getByText('Rascunho')).toBeInTheDocument();
    expect(within(cartoes[1] as HTMLElement).getByText(a.codigo)).toBeInTheDocument();
    expect(cartoes[2]).not.toHaveClass('time');

    expect(screen.getByText('33 do catálogo · 2 do time')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filtrar: Em revisão, 1' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mostrar todos os procedimentos, 35' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Todos\s*35/ })).toBeInTheDocument();
    expect(screen.getByText(/35 procedimentos · mostrando 1 a 12/)).toBeInTheDocument();
  });

  it('pagina 12 por página com o time incluído (35 = 3 páginas)', async () => {
    const user = userEvent.setup();
    salvar('Alfa fictício', 'rascunho', 1);
    salvar('Beta fictício', 'rascunho', 2);
    montar();
    expect(screen.getAllByRole('button', { name: /^\d+$/ })).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByText(/mostrando 25 a 35/)).toBeInTheDocument();
  });

  it('"Em revisão" ativo mostra só os em revisão; sem nenhum, mostra todos', async () => {
    const user = userEvent.setup();
    salvar('Alfa fictício', 'rascunho', 1);
    const { unmount } = montar();
    await user.click(screen.getByRole('button', { name: 'Filtrar: Em revisão, 0' }));
    expect(screen.getByText(/34 procedimentos/)).toBeInTheDocument();
    unmount();

    salvar('Beta fictício', 'em_revisao', 2);
    montar();
    await user.click(screen.getByRole('button', { name: 'Filtrar: Em revisão, 1' }));
    expect(screen.getByText(/^1 procedimento · mostrando 1 a 1/)).toBeInTheDocument();
    expect(screen.getByText('Beta fictício')).toBeInTheDocument();
  });

  it('busca, categoria e validação alcançam itens do time', async () => {
    const user = userEvent.setup();
    salvar('Zebra fictícia', 'rascunho', 1, 'Categoria zebra');
    montar();
    await user.type(screen.getByRole('searchbox'), 'zebra');
    expect(screen.getByText(/^1 procedimento/)).toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox'));
    await user.selectOptions(screen.getByLabelText('Categoria'), 'Categoria zebra');
    expect(screen.getByText('Zebra fictícia')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Categoria'), '');
    await user.selectOptions(screen.getByLabelText('Validação'), 'INFERIDO');
    expect(screen.getByText('Zebra fictícia')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Validação'), 'CONFIRMADO');
    expect(screen.queryByText('Zebra fictícia')).toBeNull();
  });

  it('Favoritos e Recentes contam e listam itens do time; item excluído não quebra', async () => {
    const user = userEvent.setup();
    const a = salvar('Alfa fictício', 'rascunho', 1);
    alternarFavorito(a.id);
    alternarFavorito('time-excluido');
    registrarRecente(a.id);
    registrarRecente('time-excluido');
    montar();
    expect(screen.getByRole('tab', { name: /Favoritos\s*1/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Recentes\s*1/ })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Favoritos/ }));
    expect(screen.getByText('Alfa fictício')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Recentes/ }));
    expect(screen.getByText('Alfa fictício')).toBeInTheDocument();
  });

  it('KPIs Confirmados e Pendentes consideram também o time (regra do protótipo)', () => {
    salvar('Alfa fictício', 'rascunho', 1);
    montar();
    // passo do rascunho vazio é INFERIDO: não muda "Confirmados"; total passa a 34
    expect(
      screen.getByRole('button', { name: 'Mostrar todos os procedimentos, 34' }),
    ).toBeInTheDocument();
  });
});
