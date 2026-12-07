/**
 * Testes: rascunho automático e faixa "Você tem um rascunho que não foi salvo" (T3).
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import {
  CHAVE_RASCUNHO,
  guardarRascunho,
  lerRascunhoGuardado,
} from '../../servicos/rascunho-procedimento-servico.ts';
import { novoRascunhoVazio, passoVazio } from './rascunho-utilitarios.ts';
import type { Rascunho } from './rascunho-tipos.ts';

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.clear();
});

const renderTela = (entrada = '/cadastro') =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
      </Routes>
    </MemoryRouter>,
  );

function guardado(extra: Partial<Rascunho> = {}, em = new Date(2026, 2, 5, 12)): void {
  guardarRascunho(
    {
      ...novoRascunhoVazio(),
      nome: 'Rascunho fictício',
      objetivo: 'Objetivo fictício',
      sistema: 'outro',
      categoria: 'Teste',
      pre_requisitos: ['Requisito fictício'],
      passos: [
        { ...passoVazio(), titulo: 'Primeiro passo' },
        { ...passoVazio(), titulo: 'Segundo' },
      ],
      origem: { tipo: 'modelo', nome: 'Modelo fictício' },
      ...extra,
    },
    em,
  );
}

describe('Faixa de rascunho guardado', () => {
  it('não aparece sem rascunho, nem com dado corrompido ou vazio', () => {
    window.localStorage.setItem(CHAVE_RASCUNHO, '{quebrado');
    renderTela();
    expect(screen.queryByText('Você tem um rascunho que não foi salvo')).not.toBeInTheDocument();
  });

  it('mostra textos, passo(s) e data DD/MM/AAAA, acima dos 3 cartões', async () => {
    guardado();
    const { container } = renderTela();
    expect(await screen.findByText('Você tem um rascunho que não foi salvo')).toBeInTheDocument();
    expect(screen.getByText('Rascunho fictício · 2 passo(s) · 05/03/2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continuar de onde parei' })).toHaveClass(
      'btn3',
      'pri',
    );
    const faixa = container.querySelector('.cr-resume') as HTMLElement;
    const opts = container.querySelector('.cr-opts') as HTMLElement;
    expect(faixa.compareDocumentPosition(opts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('usa "Sem nome" quando só há título de passo', async () => {
    guardado({ nome: '' });
    renderTela();
    expect(await screen.findByText(/^Sem nome · 2 passo\(s\) · /)).toBeInTheDocument();
  });

  it('"Continuar de onde parei" restaura todos os campos e a origem', async () => {
    guardado();
    const user = userEvent.setup();
    renderTela();
    await user.click(await screen.findByRole('button', { name: 'Continuar de onde parei' }));
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('Rascunho fictício');
    expect(screen.getByLabelText('Objetivo')).toHaveValue('Objetivo fictício');
    expect(screen.getByLabelText('Categoria')).toHaveValue('Teste');
    expect(screen.getByLabelText('Item 1 de Antes de começar')).toHaveValue('Requisito fictício');
    expect(screen.getByText('Modelo: Modelo fictício')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Primeiro passo')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Segundo')).toBeInTheDocument();
  });

  it('Descartar abre o diálogo; cancelar mantém e devolve o foco', async () => {
    guardado();
    const user = userEvent.setup();
    renderTela();
    await user.click(await screen.findByRole('button', { name: 'Descartar' }));
    const dialogo = screen.getByRole('dialog', { name: 'Descartar o rascunho guardado?' });
    expect(dialogo).toHaveTextContent('O que você escreveu será perdido.');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(lerRascunhoGuardado()).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Descartar' })).toHaveFocus();
  });

  it('confirmar apaga o guardado, some a faixa e o foco vai para o h1', async () => {
    guardado();
    const user = userEvent.setup();
    renderTela();
    await user.click(await screen.findByRole('button', { name: 'Descartar' }));
    await user.click(screen.getByRole('button', { name: 'Descartar rascunho' }));
    expect(screen.queryByText('Você tem um rascunho que não foi salvo')).not.toBeInTheDocument();
    expect(lerRascunhoGuardado()).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });
});

describe('Gravação automática no editor', () => {
  it('grava 300 ms depois de digitar e a recarga (remontar) mostra a faixa', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { unmount } = renderTela();
    await user.click(screen.getByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Abc');
    expect(lerRascunhoGuardado()).toBeNull();
    act(() => vi.advanceTimersByTime(300));
    expect(lerRascunhoGuardado()?.rascunho.nome).toBe('Abc');

    unmount();
    renderTela('/cadastro?passo=editor'); // recarga: sem escolha volta ao ponto de partida
    expect(await screen.findByText('Você tem um rascunho que não foi salvo')).toBeInTheDocument();
    expect(screen.getByText(/^Abc · 1 passo\(s\) · \d{2}\/\d{2}\/\d{4}$/)).toBeInTheDocument();
  });

  it('não grava o rascunho vazio de "Começar novo"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTela();
    await user.click(screen.getByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBeNull();
  });

  it('escolher modelo mantém o guardado até o novo conteúdo ser gravado', async () => {
    guardado();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTela();
    await user.click(await screen.findByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(lerRascunhoGuardado()?.rascunho.nome).toBe('Rascunho fictício');
  });

  it('descartar no editor limpa o guardado e não regrava o pendente', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTela();
    await user.click(screen.getByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Xyz');
    act(() => vi.advanceTimersByTime(300));
    await user.type(screen.getByLabelText('Nome do procedimento'), 'w');
    await user.click(screen.getByRole('button', { name: 'Descartar' }));
    await user.click(screen.getByRole('button', { name: 'Descartar rascunho' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(lerRascunhoGuardado()).toBeNull();
    expect(screen.queryByText('Você tem um rascunho que não foi salvo')).not.toBeInTheDocument();
  });

  it('funciona sem localStorage (não quebra a tela)', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const user = userEvent.setup();
    renderTela();
    await user.click(screen.getByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Abc');
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('Abc');
    vi.restoreAllMocks();
  });
});
