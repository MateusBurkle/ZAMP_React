/**
 * Testes: edição de um procedimento do time (T5b), rota /cadastro?passo=editor&editar=<id>.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import RegiaoAvisos from '../../componentes/RegiaoAvisos.tsx';
import { limparAvisos } from '../../componentes/avisos.ts';
import {
  listarProcedimentosDoTime,
  salvarProcedimentoDoTime,
  type StatusTime,
} from '../../servicos/procedimentos-time-servico.ts';
import { CHAVE_RASCUNHO, guardarRascunho } from '../../servicos/rascunho-procedimento-servico.ts';
import { novoRascunhoVazio, passoVazio } from './rascunho-utilitarios.ts';

afterEach(() => {
  vi.restoreAllMocks();
  limparAvisos();
  window.localStorage.clear();
});

function Destino({ nome }: { nome: string }) {
  const { pathname } = useLocation();
  return (
    <p>
      {nome} em {pathname}
    </p>
  );
}

/** Cria um item fictício no serviço e devolve o id. */
function criarItem(status: StatusTime = 'rascunho'): string {
  const r = salvarProcedimentoDoTime(
    {
      ...novoRascunhoVazio(),
      nome: 'Procedimento fictício',
      objetivo: 'Objetivo fictício',
      sistema: 'outro',
      categoria: 'Acesso',
      pre_requisitos: ['Requisito fictício'],
      lacunas: ['Quem aprova?'],
      passos: [
        { ...passoVazio(), titulo: 'Abrir a tela', acao: 'abrir', validacao: 'PENDENTE' },
        { ...passoVazio(), titulo: 'Salvar', valor: 'Botão', observacao: 'Nota fictícia' },
      ],
    },
    status,
  );
  if (!r.ok) throw new Error('semente inválida');
  return r.linha.id;
}

const renderTela = (entrada: string) =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <RegiaoAvisos />
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
        <Route path="/biblioteca/:id" element={<Destino nome="Detalhe" />} />
        <Route path="/biblioteca" element={<Destino nome="Biblioteca" />} />
      </Routes>
    </MemoryRouter>,
  );

const urlEdicao = (id: string) => `/cadastro?passo=editor&editar=${id}`;
const salvar = () => screen.getByRole('button', { name: 'Salvar rascunho' });
const enviar = () => screen.getByRole('button', { name: 'Enviar para revisão' });

describe('Edição de procedimento do time', () => {
  it('abre o editor preenchido, com banner, rodapé e foco no h1', async () => {
    const id = criarItem();
    renderTela(urlEdicao(id));
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Editar procedimento' });
    expect(h1).toHaveFocus();
    expect(screen.getByText('Editando procedimento')).toBeInTheDocument();
    const sub = screen.getByText('Salve para criar uma nova versão.');
    expect(sub.textContent).not.toMatch(/guardado neste navegador/);
    expect(screen.getByText('Status atual: Rascunho')).toBeInTheDocument();
    expect(screen.queryByText('Ainda não salvo')).not.toBeInTheDocument();

    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('Procedimento fictício');
    expect(screen.getByLabelText('Objetivo')).toHaveValue('Objetivo fictício');
    expect(screen.getByRole('combobox', { name: /Sistema/ })).toHaveValue('outro');
    expect(screen.getByLabelText('Categoria')).toHaveValue('Acesso');
    expect(screen.getByLabelText('Item 1 de Antes de começar')).toHaveValue('Requisito fictício');
    expect(screen.getByLabelText('Item 1 de O que ainda falta confirmar')).toHaveValue(
      'Quem aprova?',
    );
    expect(screen.getByLabelText('Título do passo 1')).toHaveValue('Abrir a tela');
    expect(screen.getByLabelText('Validação do passo 1')).toHaveValue('PENDENTE');
    expect(screen.getByLabelText('Valor do passo 2')).toHaveValue('Botão');
    expect(screen.getByLabelText('Observação do passo 2')).toHaveValue('Nota fictícia');
    expect(screen.queryByRole('button', { name: /Publicar/ })).not.toBeInTheDocument();
  });

  it('recarregar o endereço reabre o editor com o item (dado vem do serviço)', async () => {
    const id = criarItem();
    const primeira = renderTela(urlEdicao(id));
    await screen.findByText('Editando procedimento');
    primeira.unmount();
    renderTela(urlEdicao(id));
    expect(await screen.findByLabelText('Nome do procedimento')).toHaveValue(
      'Procedimento fictício',
    );
  });

  it('id inexistente redireciona para /cadastro (ponto de partida)', async () => {
    renderTela(urlEdicao('time-nao-existe'));
    expect(await screen.findByText('Como você quer começar?')).toBeInTheDocument();
    expect(screen.queryByText('Editando procedimento')).not.toBeInTheDocument();
  });

  it('"editar" com outro passo é ignorado', async () => {
    const id = criarItem();
    renderTela(`/cadastro?editar=${id}`);
    expect(await screen.findByText('Como você quer começar?')).toBeInTheDocument();
  });

  it('em revisão: rodapé "Status atual: Em revisão" e sem "Excluir"', async () => {
    const id = criarItem('em_revisao');
    renderTela(urlEdicao(id));
    expect(await screen.findByText('Status atual: Em revisão')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
  });

  it('"Salvar rascunho" cria nova versão do mesmo item, avisa e abre o Detalhe', async () => {
    const user = userEvent.setup();
    const id = criarItem('em_revisao');
    const antes = listarProcedimentosDoTime()[0];
    renderTela(urlEdicao(id));
    const nome = await screen.findByLabelText('Nome do procedimento');
    await user.clear(nome);
    await user.type(nome, 'Nome editado fictício');
    await user.click(salvar());

    const lista = listarProcedimentosDoTime();
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({
      id,
      codigo: antes?.codigo,
      criado_em: antes?.criado_em,
      versao: 2,
      status: 'rascunho',
      nome: 'Nome editado fictício',
    });
    expect(await screen.findByText(`Detalhe em /biblioteca/${id}`)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Rascunho salvo');
  });

  it('"Enviar para revisão" grava em_revisao e avisa', async () => {
    const user = userEvent.setup();
    const id = criarItem('rascunho');
    renderTela(urlEdicao(id));
    await screen.findByLabelText('Nome do procedimento');
    await user.click(enviar());
    expect(listarProcedimentosDoTime()[0]).toMatchObject({ id, status: 'em_revisao', versao: 2 });
    expect(await screen.findByText(`Detalhe em /biblioteca/${id}`)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Enviado para revisão');
  });

  it('validação igual ao novo: nome vazio avisa, marca e foca; nada é gravado', async () => {
    const user = userEvent.setup();
    const id = criarItem();
    const antes = listarProcedimentosDoTime();
    renderTela(urlEdicao(id));
    const nome = await screen.findByLabelText('Nome do procedimento');
    await user.clear(nome);
    await user.click(salvar());
    expect(screen.getByRole('status')).toHaveTextContent('Dê um nome ao procedimento');
    expect(nome).toHaveAttribute('aria-invalid', 'true');
    expect(nome).toHaveFocus();
    expect(listarProcedimentosDoTime()).toEqual(antes);
  });

  it('falha de gravação mantém a edição na tela e reabilita os botões', async () => {
    const user = userEvent.setup();
    const id = criarItem();
    renderTela(urlEdicao(id));
    await screen.findByLabelText('Nome do procedimento');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    await user.click(salvar());
    expect(screen.getByRole('status')).toHaveTextContent(/Não foi possível salvar/);
    expect(salvar()).toBeEnabled();
    expect(screen.queryByText(/Detalhe em/)).not.toBeInTheDocument();
  });

  it('não grava rascunho automático e preserva o rascunho guardado de um novo procedimento', async () => {
    const user = userEvent.setup();
    const id = criarItem();
    guardarRascunho({
      ...novoRascunhoVazio(),
      nome: 'Outro novo fictício',
      passos: [{ ...passoVazio(), titulo: 'x' }],
    });
    const guardado = window.localStorage.getItem(CHAVE_RASCUNHO);
    expect(guardado).not.toBeNull();

    renderTela(urlEdicao(id));
    const nome = await screen.findByLabelText('Nome do procedimento');
    await user.type(nome, ' mais texto');
    await new Promise((r) => setTimeout(r, 450));
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBe(guardado);

    await user.click(salvar());
    await new Promise((r) => setTimeout(r, 450));
    expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBe(guardado);
  });

  describe('Excluir (só rascunho)', () => {
    it('cancelar mantém o item e devolve o foco ao botão', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      renderTela(urlEdicao(id));
      await screen.findByLabelText('Nome do procedimento');
      await user.click(screen.getByRole('button', { name: 'Excluir' }));
      const dialogo = screen.getByRole('dialog', { name: 'Excluir este rascunho?' });
      expect(dialogo).toHaveTextContent('Ele será removido da Biblioteca.');
      await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Excluir' })).toHaveFocus();
      expect(listarProcedimentosDoTime()).toHaveLength(1);
    });

    it('confirmar remove o item, avisa e vai à Biblioteca', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      renderTela(urlEdicao(id));
      await screen.findByLabelText('Nome do procedimento');
      await user.click(screen.getByRole('button', { name: 'Excluir' }));
      await user.click(screen.getByRole('button', { name: 'Excluir rascunho' }));
      expect(listarProcedimentosDoTime()).toEqual([]);
      expect(await screen.findByText('Biblioteca em /biblioteca')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('Rascunho excluído');
    });

    it('falha ao gravar a exclusão avisa e mantém a tela', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      renderTela(urlEdicao(id));
      await screen.findByLabelText('Nome do procedimento');
      await user.click(screen.getByRole('button', { name: 'Excluir' }));
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('cheio');
      });
      await user.click(screen.getByRole('button', { name: 'Excluir rascunho' }));
      expect(screen.getByRole('status')).toHaveTextContent(/Não foi possível excluir/);
      expect(screen.queryByText(/Biblioteca em/)).not.toBeInTheDocument();
      expect(listarProcedimentosDoTime()).toHaveLength(1);
    });
  });

  describe('Descartar', () => {
    it('sem alteração volta direto ao Detalhe', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      renderTela(urlEdicao(id));
      await screen.findByLabelText('Nome do procedimento');
      await user.click(screen.getByRole('button', { name: 'Descartar' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(await screen.findByText(`Detalhe em /biblioteca/${id}`)).toBeInTheDocument();
    });

    it('com alteração pede confirmação e, ao confirmar, volta sem alterar nada guardado', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      guardarRascunho({
        ...novoRascunhoVazio(),
        nome: 'Outro novo fictício',
        passos: [{ ...passoVazio(), titulo: 'x' }],
      });
      const guardado = window.localStorage.getItem(CHAVE_RASCUNHO);
      const antes = listarProcedimentosDoTime();
      renderTela(urlEdicao(id));
      const nome = await screen.findByLabelText('Nome do procedimento');
      await user.type(nome, ' alterado');
      await user.click(screen.getByRole('button', { name: 'Descartar' }));
      const dialogo = screen.getByRole('dialog', { name: 'Descartar as alterações?' });
      await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
      expect(screen.getByLabelText('Nome do procedimento')).toHaveValue(
        'Procedimento fictício alterado',
      );
      await user.click(screen.getByRole('button', { name: 'Descartar' }));
      await user.click(screen.getByRole('button', { name: 'Descartar alterações' }));
      expect(await screen.findByText(`Detalhe em /biblioteca/${id}`)).toBeInTheDocument();
      expect(listarProcedimentosDoTime()).toEqual(antes);
      expect(window.localStorage.getItem(CHAVE_RASCUNHO)).toBe(guardado);
    });

    it('desfazer a alteração à mão volta a não pedir confirmação', async () => {
      const user = userEvent.setup();
      const id = criarItem();
      renderTela(urlEdicao(id));
      const nome = await screen.findByLabelText('Nome do procedimento');
      await user.type(nome, 'x');
      await user.type(nome, '{Backspace}');
      await user.click(screen.getByRole('button', { name: 'Descartar' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(await screen.findByText(`Detalhe em /biblioteca/${id}`)).toBeInTheDocument();
    });
  });
});
