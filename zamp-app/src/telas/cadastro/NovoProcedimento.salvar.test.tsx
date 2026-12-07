/**
 * Testes: validar, salvar rascunho e enviar para revisão (T4).
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import RegiaoAvisos from '../../componentes/RegiaoAvisos.tsx';
import { limparAvisos } from '../../componentes/avisos.ts';
import { listarProcedimentosDoTime } from '../../servicos/procedimentos-time-servico.ts';
import { CHAVE_RASCUNHO, guardarRascunho } from '../../servicos/rascunho-procedimento-servico.ts';
import { novoRascunhoVazio, passoVazio } from './rascunho-utilitarios.ts';

afterEach(() => {
  vi.restoreAllMocks();
  limparAvisos();
  window.localStorage.clear();
});

function Destino() {
  const { pathname } = useLocation();
  return <p>Detalhe em {pathname}</p>;
}

const renderTela = () =>
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <RegiaoAvisos />
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
        <Route path="/biblioteca/:id" element={<Destino />} />
      </Routes>
    </MemoryRouter>,
  );

async function abrirEditor(user: ReturnType<typeof userEvent.setup>) {
  renderTela();
  await user.click(screen.getByRole('button', { name: /Começar novo/ }));
  await user.click(screen.getByRole('tab', { name: 'Manual' }));
  await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
  await screen.findByLabelText('Nome do procedimento');
}

const salvar = () => screen.getByRole('button', { name: 'Salvar rascunho' });
const enviar = () => screen.getByRole('button', { name: 'Enviar para revisão' });

describe('Novo procedimento: salvar', () => {
  it('botões habilitados e sem "Disponível em breve"', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    expect(salvar()).toBeEnabled();
    expect(enviar()).toBeEnabled();
    expect(salvar()).not.toHaveAttribute('title');
  });

  it('nome vazio: aviso, marca o campo e leva o foco', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    await user.click(salvar());
    expect(screen.getByRole('status')).toHaveTextContent('Dê um nome ao procedimento');
    const nome = screen.getByLabelText('Nome do procedimento');
    expect(nome).toHaveAttribute('aria-invalid', 'true');
    expect(nome).toHaveFocus();
    expect(screen.getByText('Dê um nome ao procedimento', { selector: '.ia-err' })).toBeVisible();
    // Marca também os demais inválidos.
    expect(screen.getByRole('combobox', { name: /Sistema/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByLabelText('Título do passo 1')).toHaveAttribute('aria-invalid', 'true');
    expect(listarProcedimentosDoTime()).toEqual([]);
  });

  it('sistema vazio: mostra "Escolha o sistema" e foca o sistema', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Nome fictício');
    await user.click(enviar());
    expect(screen.getByRole('status')).toHaveTextContent('Escolha o sistema');
    expect(screen.getByRole('combobox', { name: /Sistema/ })).toHaveFocus();
  });

  it('passo sem título: mostra "Há passos sem título" e foca o título; a marca some ao digitar', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Nome fictício');
    await user.selectOptions(screen.getByRole('combobox', { name: /Sistema/ }), 'outro');
    await user.click(salvar());
    expect(screen.getByRole('status')).toHaveTextContent('Há passos sem título');
    const titulo = screen.getByLabelText('Título do passo 1');
    expect(titulo).toHaveFocus();
    expect(titulo).toHaveAttribute('aria-invalid', 'true');
    await user.type(titulo, 'Abrir');
    expect(titulo).not.toHaveAttribute('aria-invalid');
  });

  it('"Salvar rascunho" grava, limpa o guardado, avisa e vai ao Detalhe', async () => {
    const user = userEvent.setup();
    guardarRascunho({
      ...novoRascunhoVazio(),
      nome: 'Guardado fictício',
      passos: [{ ...passoVazio(), titulo: 'x' }],
    });
    await abrirEditor(user);
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Procedimento fictício');
    await user.selectOptions(screen.getByRole('combobox', { name: /Sistema/ }), 'outro');
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir a tela');
    await user.click(salvar());

    const [linha] = listarProcedimentosDoTime();
    expect(listarProcedimentosDoTime()).toHaveLength(1);
    expect(linha).toMatchObject({
      nome: 'Procedimento fictício',
      status: 'rascunho',
      codigo: 'DEMO-001',
      versao: 1,
    });
    expect(linha?.id).toMatch(/^time-[0-9a-z]+$/);
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBeNull();
    expect(await screen.findByText(`Detalhe em /biblioteca/${linha?.id}`)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Rascunho salvo');
    // O rascunho automático pendente não volta depois de salvar.
    await new Promise((r) => setTimeout(r, 400));
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBeNull();
  });

  it('"Enviar para revisão" grava com status em_revisao', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Outro fictício');
    await user.selectOptions(screen.getByRole('combobox', { name: /Sistema/ }), 'outro');
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir');
    await user.click(enviar());
    expect(listarProcedimentosDoTime()[0]?.status).toBe('em_revisao');
    expect(screen.getByRole('status')).toHaveTextContent('Enviado para revisão');
  });

  it('falha de gravação mantém o rascunho na tela, avisa e reabilita os botões', async () => {
    const user = userEvent.setup();
    await abrirEditor(user);
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Mantido fictício');
    await user.selectOptions(screen.getByRole('combobox', { name: /Sistema/ }), 'outro');
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    await user.click(salvar());
    expect(screen.getByRole('status')).toHaveTextContent(/Não foi possível salvar/);
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('Mantido fictício');
    expect(salvar()).toBeEnabled();
    expect(enviar()).toBeEnabled();
    expect(screen.queryByText(/Detalhe em/)).not.toBeInTheDocument();
  });
});
