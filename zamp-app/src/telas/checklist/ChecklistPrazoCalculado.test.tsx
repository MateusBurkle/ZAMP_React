/**
 * Integração do checklist com as regras de prazo (5.6): prazo calculado, "Ajustado manualmente",
 * "Restaurar prazo calculado" e "Sem regra de prazo". Data fixada em 08/12/2026.
 *  - loja-003: inauguração 15/05/2027 (sábado); item Links tem prazo digitado (18/12/2026).
 *  - loja-001: sem inauguração.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { obterChecklistDaLoja } from '../../servicos/checklist-servico.ts';
import { definirRegra } from '../../servicos/regras-prazo-servico.ts';
import Checklist from './Checklist.tsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

async function abrir(id: string) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[`/lojas/${id}/checklist`]}>
      <Routes>
        <Route path="/lojas/:id/checklist" element={<Checklist />} />
        <Route path="/regras-prazo" element={<p>Tela de regras</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await waitFor(() =>
    expect(document.querySelector('.ck-tela')).toHaveAttribute('aria-busy', 'false'),
  );
  return user;
}

const linha = (nome: string) =>
  screen.getByRole('rowheader', { name: new RegExp(`^${nome}`) }).closest('tr') as HTMLElement;

describe('checklist com regras de prazo', () => {
  it('mostra o prazo calculado (inauguração menos dias úteis) e a regra aplicada', async () => {
    await definirRegra('separacao-equipamentos', '10');
    await abrir('loja-003');
    const equip = within(linha('Separação de equipamentos'));
    expect(equip.getByText('03/05/2027')).toBeInTheDocument();
    expect(
      equip.getByText('Prazo calculado: 10 dias úteis antes da inauguração'),
    ).toBeInTheDocument();
  });

  it('prazo digitado à mão é "Ajustado manualmente" e pode ser restaurado ao calculado', async () => {
    await definirRegra('links', '5');
    const user = await abrir('loja-003');
    const links = within(linha('Links'));
    expect(links.getByText('18/12/2026')).toBeInTheDocument();
    expect(links.getByText('Ajustado manualmente')).toBeInTheDocument();
    await user.click(links.getByRole('button', { name: /Restaurar prazo calculado de Links/ }));
    const modal = screen.getByRole('dialog', { name: 'Restaurar prazo calculado' });
    expect(modal).toHaveTextContent('18/12/2026');
    expect(modal).toHaveTextContent('10/05/2027');
    await user.click(within(modal).getByRole('button', { name: 'Restaurar' }));
    await waitFor(() => expect(within(linha('Links')).getByText('10/05/2027')).toBeInTheDocument());
    expect(within(linha('Links')).queryByText('Ajustado manualmente')).not.toBeInTheDocument();
    const gravado = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'links');
    expect(gravado && 'prazo' in gravado).toBe(false);
  });

  it('sem inauguração, nada é calculado e pede para definir a inauguração', async () => {
    await definirRegra('ip', '3');
    const { gerarChecklist } = await import('../../servicos/checklist-servico.ts');
    await gerarChecklist('loja-001', '2026-12-08');
    await abrir('loja-001');
    const ip = within(linha('IP'));
    expect(ip.getByText('Defina a inauguração para calcular o prazo')).toBeInTheDocument();
    expect(ip.getByRole('link', { name: 'Definir inauguração' })).toBeInTheDocument();
  });

  it('avisa quando a inauguração mudou depois do cálculo', async () => {
    await definirRegra('ip', '3');
    const { obterPrazosDaLoja } = await import('../../servicos/regras-prazo-servico.ts');
    await obterPrazosDaLoja('loja-003', '2027-04-01', '2026-12-01'); // cronograma antigo
    await abrir('loja-003');
    expect(screen.getByText(/A inauguração mudou/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Recalcular prazos' })).toBeInTheDocument();
  });
});
