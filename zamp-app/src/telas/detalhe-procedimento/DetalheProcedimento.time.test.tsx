/**
 * Testes: Detalhe de procedimento do time (serviços reais, dados fictícios).
 */

import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import DetalheProcedimento from './DetalheProcedimento.tsx';
import NovoProcedimento from '../cadastro/NovoProcedimento.tsx';
import { salvarProcedimentoDoTime } from '../../servicos/procedimentos-time-servico.ts';
import { listarRecentes } from '../../servicos/favoritos-servico.ts';
import { novoRascunhoVazio, passoVazio } from '../cadastro/rascunho-utilitarios.ts';

afterEach(() => window.localStorage.clear());

function criar(status: 'rascunho' | 'em_revisao' = 'em_revisao') {
  const res = salvarProcedimentoDoTime(
    {
      ...novoRascunhoVazio(),
      nome: 'Item do time fictício',
      objetivo: 'Objetivo fictício',
      sistema: 'outro',
      passos: [
        { ...passoVazio(), titulo: 'Passo um' },
        { ...passoVazio(), titulo: 'Passo dois', validacao: 'PENDENTE' },
      ],
    },
    status,
    new Date(2026, 11, 5, 12, 0),
  );
  if (!res.ok) throw new Error('falha ao salvar');
  return res.linha;
}

function Local() {
  const l = useLocation();
  return <output data-testid="local">{l.pathname + l.search}</output>;
}

const montar = (id: string) =>
  render(
    <MemoryRouter initialEntries={[`/biblioteca/${id}`]}>
      <Routes>
        <Route path="/biblioteca/:id" element={<DetalheProcedimento />} />
        <Route
          path="/cadastro"
          element={
            <>
              <NovoProcedimento />
              <Local />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe('Detalhe de procedimento do time', () => {
  it('abre /biblioteca/time-<id> com caixa de origem, selo, código e data DD/MM/AAAA', () => {
    const l = criar();
    const { container } = montar(l.id);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Item do time fictício' }),
    ).toBeInTheDocument();
    const caixa = container.querySelector('.fx-box') as HTMLElement;
    expect(caixa).toHaveTextContent('Origem');
    expect(caixa.querySelector('.b3d.warn')).toHaveTextContent('Em revisão');
    expect(caixa.querySelector('.mono3')).toHaveTextContent(l.codigo);
    expect(caixa).toHaveTextContent(
      'Criado pela equipe em 05/12/2026. Versão 1. Ainda não revisado: não use como instrução oficial.',
    );
    expect(container.querySelectorAll('.detalhe-procedimento__ferramentas .b3d.warn')).toHaveLength(
      1,
    );
    expect(listarRecentes().map((r) => r.id)).toEqual([l.id]);
  });

  it('Editar é um link habilitado para o editor em modo edição; sem captura nem "Revisão"', () => {
    const l = criar('rascunho');
    const { container } = montar(l.id);
    const editar = screen.getByRole('link', { name: 'Editar procedimento' });
    expect(editar).toHaveAttribute('href', `/cadastro?passo=editor&editar=${l.id}`);
    expect(editar).not.toHaveAttribute('disabled');
    expect(editar).toHaveAttribute('title', 'Editar');
    expect(
      screen.getByRole('button', { name: 'Criar uma cópia deste procedimento' }),
    ).toBeEnabled();
    expect(container.querySelector('.detalhe-procedimento__secao-capturas')).toBeNull();
    expect(screen.queryByText('Revisão:')).toBeNull();
    expect(container.querySelector('.fx-box .b3d.mute')).toHaveTextContent('Rascunho');
  });

  it('Criar cópia abre o editor direto, com "(cópia)" e passos INFERIDO/PENDENTE, sem dados na URL', async () => {
    const user = userEvent.setup();
    const l = criar();
    montar(l.id);
    await user.click(screen.getByRole('button', { name: 'Criar uma cópia deste procedimento' }));
    expect(screen.getByTestId('local')).toHaveTextContent('/cadastro?passo=editor');
    expect(screen.getByDisplayValue('Item do time fictício (cópia)')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Passo um')).toBeInTheDocument();
    expect(screen.queryByText('CONFIRMADO')).toBeNull();
  });

  it('id time- inexistente mostra "Procedimento não encontrado"', () => {
    montar('time-nao-existe');
    expect(screen.getByText('Procedimento não encontrado')).toBeInTheDocument();
  });
});
