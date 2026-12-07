import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProximasInauguracles } from './ProximasInauguracles.tsx';
import type { Loja } from '../../tipos/loja.ts';

const HOJE = '2026-12-04';
const hoje = () => HOJE;

function loja(id: string, nome: string, inauguracao?: string): Loja {
  return {
    id,
    nome,
    uf: 'SP',
    cidade: 'Barueri',
    codigo: id,
    situacao: 'implantacao',
    etapa: 'obras',
    inauguracao,
  } as Loja;
}

const LOJAS: Loja[] = [
  loja('a', 'Loja Distante', '2027-03-01'),
  loja('b', 'Loja Passada', '2026-11-20'),
  loja('c', 'Loja Hoje', '2026-12-04'),
  loja('d', 'Loja Amanhã', '2026-12-05'),
  loja('e', 'Loja Janeiro 20', '2027-01-20'),
  loja('f', 'Loja Janeiro 25', '2027-01-25'),
  loja('g', 'Loja Sem Data'),
  loja('h', 'Loja Formato Ruim', '05/01/2027'),
];

const nomes = () =>
  screen.getAllByRole('button', { name: /^Selecionar / }).map((b) => b.getAttribute('aria-label'));

describe('ProximasInauguracles', () => {
  it('ordena da mais próxima para a mais distante e oculta passadas, sem data e formato inválido', () => {
    render(<ProximasInauguracles lojas={LOJAS} obterHoje={hoje} />);
    expect(nomes()).toEqual([
      'Selecionar Loja Hoje',
      'Selecionar Loja Amanhã',
      'Selecionar Loja Janeiro 20',
      'Selecionar Loja Janeiro 25',
      'Selecionar Loja Distante',
    ]);
    expect(screen.queryByText('Loja Passada')).not.toBeInTheDocument();
    expect(screen.getByText('04/12/2026')).toBeInTheDocument();
    expect(screen.getAllByRole('status').some((s) => s.textContent === '5 inaugurações')).toBe(
      true,
    );
  });

  it('não exibe o link "Ver todas" (com lista e no estado vazio)', () => {
    const { unmount } = render(<ProximasInauguracles lojas={LOJAS} obterHoje={hoje} />);
    expect(screen.queryByText(/ver todas/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    unmount();
    render(<ProximasInauguracles lojas={[]} obterHoje={hoje} />);
    expect(screen.queryByText(/ver todas/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('Ano e Mês listam só valores existentes; Dia depende do mês', async () => {
    const u = userEvent.setup();
    render(<ProximasInauguracles lojas={LOJAS} obterHoje={hoje} />);
    const ano = screen.getByLabelText('Ano');
    const mes = screen.getByLabelText('Mês');
    const dia = screen.getByLabelText('Dia');
    expect(dia).toBeDisabled();
    expect(
      within(ano)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Todos', '2026', '2027']);

    await u.selectOptions(ano, '2027');
    expect(
      within(mes)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Todos', 'Janeiro', 'Março']);
    expect(dia).toBeDisabled();

    await u.selectOptions(mes, '01');
    expect(dia).toBeEnabled();
    expect(
      within(dia)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Todos', '20', '25']);
    expect(nomes()).toEqual(['Selecionar Loja Janeiro 20', 'Selecionar Loja Janeiro 25']);

    await u.selectOptions(dia, '25');
    expect(nomes()).toEqual(['Selecionar Loja Janeiro 25']);
    expect(screen.getAllByRole('status').some((s) => s.textContent === '1 inauguração')).toBe(true);
  });

  it('mudar o ano reinicia mês e dia; mudar o mês reinicia o dia', async () => {
    const u = userEvent.setup();
    render(<ProximasInauguracles lojas={LOJAS} obterHoje={hoje} />);
    const ano = screen.getByLabelText('Ano') as HTMLSelectElement;
    const mes = screen.getByLabelText('Mês') as HTMLSelectElement;
    const dia = screen.getByLabelText('Dia') as HTMLSelectElement;

    await u.selectOptions(ano, '2027');
    await u.selectOptions(mes, '01');
    await u.selectOptions(dia, '20');
    await u.selectOptions(mes, '03');
    expect(dia.value).toBe('');
    expect(nomes()).toEqual(['Selecionar Loja Distante']);

    await u.selectOptions(ano, '2026');
    expect(mes.value).toBe('');
    expect(dia.value).toBe('');
    expect(dia).toBeDisabled();
  });

  it('mostra mensagem de vazio e Limpar filtros volta ao padrão', async () => {
    const u = userEvent.setup();
    const lojas = [loja('x', 'A', '2026-12-10'), loja('y', 'B', '2027-12-10')];
    render(<ProximasInauguracles lojas={lojas} obterHoje={hoje} />);
    const limpar = screen.getByRole('button', { name: 'Limpar filtros' });
    expect(limpar).toBeDisabled();

    await u.selectOptions(screen.getByLabelText('Ano'), '2026');
    await u.selectOptions(screen.getByLabelText('Mês'), '12');
    await u.selectOptions(screen.getByLabelText('Dia'), '10');
    expect(nomes()).toEqual(['Selecionar A']);
    expect(limpar).toBeEnabled();

    await u.click(limpar);
    expect(nomes()).toEqual(['Selecionar A', 'Selecionar B']);
    expect((screen.getByLabelText('Ano') as HTMLSelectElement).value).toBe('');
  });

  it('sem nenhuma inauguração futura mostra o aviso geral', () => {
    render(<ProximasInauguracles lojas={[loja('p', 'P', '2026-01-01')]} obterHoje={hoje} />);
    expect(screen.getByText('Nenhuma inauguração futura com data cadastrada.')).toBeInTheDocument();
  });

  it('chama onSelecionar ao clicar em uma loja', async () => {
    const u = userEvent.setup();
    const ids: string[] = [];
    render(
      <ProximasInauguracles lojas={LOJAS} obterHoje={hoje} onSelecionar={(i) => ids.push(i)} />,
    );
    await u.click(screen.getByRole('button', { name: 'Selecionar Loja Hoje' }));
    expect(ids).toEqual(['c']);
  });
});
