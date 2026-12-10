/**
 * Testes da tela Entrega da loja (/lojas/:id/entrega). Serviços reais com o armazenamento do
 * navegador limpo a cada teste e a data fixada em 10/12/2026. loja-003 = "Loja Vila Nova".
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  adicionarEvidencia,
  atualizarSituacaoParceiro,
  obterEntregaDaLoja,
  registrarValidacao,
} from '../../servicos/entrega-servico.ts';
import FichaLoja from '../ficha-loja/FichaLoja.tsx';
import EntregaLoja from './EntregaLoja.tsx';

const HOJE = '2026-12-10';
const evidencia = {
  titulo: 'Termo de aceite da loja',
  tipo: 'termo' as const,
  url: 'https://exemplo.com.br/entrega/termo',
  data: '2026-12-08',
};

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 10, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

async function abrir(id = 'loja-003') {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[`/lojas/${id}/entrega`]}>
      <Routes>
        <Route path="/lojas/:id/entrega" element={<EntregaLoja />} />
        <Route path="/lojas/:id" element={<FichaLoja />} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { level: 2, name: 'Evidências' });
  await waitFor(() =>
    expect(document.querySelector('.ent-tela')).toHaveAttribute('aria-busy', 'false'),
  );
  return user;
}

async function prepararPronta() {
  await adicionarEvidencia('loja-003', evidencia);
  await atualizarSituacaoParceiro('loja-003', 'Fornecedor X', 'entregue', HOJE);
  await atualizarSituacaoParceiro('loja-003', 'Fornecedor Y', 'entregue', HOJE);
  await atualizarSituacaoParceiro('loja-003', 'Fornecedor Z', 'nao_se_aplica', HOJE);
}

const kpis = () => screen.getByRole('region', { name: 'Resumo da entrega' });
const botaoValidar = () =>
  screen.getByRole('button', { name: /Registrar validação|Validação registrada/ });

describe('Entrega da loja: estado inicial (vazio)', () => {
  it('mostra título, situação "Em andamento", KPIs zerados e estado vazio das evidências', async () => {
    await abrir();
    expect(screen.getByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeVisible();
    expect(screen.getByText('Entrega da loja')).toBeVisible();
    expect(screen.getAllByText('Em andamento').length).toBeGreaterThan(0);
    expect(within(kpis()).getByText('nenhum link registrado')).toBeVisible();
    expect(within(kpis()).getByText('0 de 3')).toBeVisible();
    expect(within(kpis()).getByText('3')).toBeVisible();
    expect(within(kpis()).getByText('parceiros pendentes')).toBeVisible();
    expect(within(kpis()).getByText('Aguardando')).toBeVisible();
    expect(screen.getByText('Nenhuma evidência registrada')).toBeVisible();
    expect(
      screen.getByText('Não cole links com senha ou token. Registre apenas links https.'),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Voltar para a ficha da loja/ })).toBeVisible();
  });

  it('lista os fornecedores do catálogo da Agenda, todos Pendente, e a validação desabilitada', async () => {
    await abrir();
    for (const f of ['Fornecedor X', 'Fornecedor Y', 'Fornecedor Z']) {
      expect(screen.getByRole('combobox', { name: `Situação de ${f}` })).toHaveValue('pendente');
    }
    expect(screen.getByText('0 de 3 resolvidos')).toBeVisible();
    expect(botaoValidar()).toBeDisabled();
    expect(
      screen.getByText('Habilita quando a situação geral estiver Pronta para validar.'),
    ).toBeVisible();
    expect(screen.getByText(/Coordenador de operações · Gerente regional/)).toBeVisible();
  });

  it('id inexistente mostra "Loja não encontrada"', async () => {
    render(
      <MemoryRouter initialEntries={['/lojas/nao-existe/entrega']}>
        <Routes>
          <Route path="/lojas/:id/entrega" element={<EntregaLoja />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja não encontrada' }),
    ).toBeVisible();
  });
});

describe('Entrega da loja: evidências', () => {
  it('adiciona um link, que aparece na tabela e no KPI', async () => {
    const user = await abrir();
    await user.click(screen.getAllByRole('button', { name: 'Adicionar link' })[0] as HTMLElement);
    const dialogo = await screen.findByRole('dialog', { name: 'Adicionar link' });
    expect(within(dialogo).getByLabelText('Data')).toHaveValue('10/12/2026');
    expect(within(dialogo).getByText('Não cole links com senha ou token.')).toBeVisible();
    await user.type(within(dialogo).getByLabelText('Título'), 'Fotos da fachada');
    await user.selectOptions(within(dialogo).getByLabelText('Tipo'), 'foto');
    await user.type(within(dialogo).getByLabelText('URL (https)'), 'https://exemplo.com.br/f');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar link' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const linha = screen
      .getByRole('rowheader', { name: /Fotos da fachada/ })
      .closest('tr') as HTMLElement;
    expect(within(linha).getByText('Foto')).toBeVisible();
    expect(within(linha).getByText('10/12/2026')).toBeVisible();
    expect(within(kpis()).getByText('1')).toBeVisible();
    expect((await obterEntregaDaLoja('loja-003')).evidencias).toHaveLength(1);
  });

  it('link sem https mostra a mensagem e não grava', async () => {
    const user = await abrir();
    await user.click(screen.getAllByRole('button', { name: 'Adicionar link' })[0] as HTMLElement);
    const dialogo = await screen.findByRole('dialog');
    await user.type(within(dialogo).getByLabelText('Título'), 'Fotos');
    await user.type(within(dialogo).getByLabelText('URL (https)'), 'http://exemplo.com.br/f');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar link' }));
    expect(
      await within(dialogo).findByText('Informe um link que comece com https://'),
    ).toBeVisible();
    expect(within(dialogo).getByLabelText('URL (https)')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog')).toBeVisible();
    expect((await obterEntregaDaLoja('loja-003')).evidencias).toEqual([]);
  });

  it('link com usuário e senha embutidos é recusado', async () => {
    const user = await abrir();
    await user.click(screen.getAllByRole('button', { name: 'Adicionar link' })[0] as HTMLElement);
    const dialogo = await screen.findByRole('dialog');
    await user.type(within(dialogo).getByLabelText('Título'), 'Fotos');
    await user.type(within(dialogo).getByLabelText('URL (https)'), 'https://u:s@exemplo.com.br/f');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar link' }));
    expect(await within(dialogo).findByText(/Remova usuário e senha/)).toBeVisible();
  });

  it('edita um link existente', async () => {
    await adicionarEvidencia('loja-003', evidencia);
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Editar link Termo de aceite da loja' }));
    const dialogo = await screen.findByRole('dialog', { name: 'Editar link' });
    const titulo = within(dialogo).getByLabelText('Título');
    await user.clear(titulo);
    await user.type(titulo, 'Termo assinado');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar link' }));
    expect(await screen.findByRole('rowheader', { name: /Termo assinado/ })).toBeVisible();
  });

  it('remove um link depois de confirmar', async () => {
    await adicionarEvidencia('loja-003', evidencia);
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Remover link Termo de aceite da loja' }));
    const alerta = await screen.findByRole('alertdialog');
    await user.click(within(alerta).getByRole('button', { name: 'Remover' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.getByText('Nenhuma evidência registrada')).toBeVisible();
  });
});

describe('Entrega da loja: parceiros, situação e validação', () => {
  it('mudar parceiros e ter evidência leva a "Pronta para validar" e habilita o botão', async () => {
    await adicionarEvidencia('loja-003', evidencia);
    const user = await abrir();
    expect(botaoValidar()).toBeDisabled();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Situação de Fornecedor X' }),
      'entregue',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Situação de Fornecedor Y' }),
      'entregue',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Situação de Fornecedor Z' }),
      'nao_se_aplica',
    );
    await waitFor(() =>
      expect(screen.getAllByText('Pronta para validar').length).toBeGreaterThan(0),
    );
    expect(screen.getByText('3 de 3 resolvidos')).toBeVisible();
    expect(within(kpis()).getByText('Pode validar')).toBeVisible();
    expect(botaoValidar()).toBeEnabled();
    expect(screen.getAllByText('10/12/2026').length).toBeGreaterThan(0);
  });

  it('exige o papel e registra a validação; depois fica Validada e somente leitura', async () => {
    await prepararPronta();
    const user = await abrir();
    await user.click(botaoValidar());
    expect(await screen.findByText('Selecione o papel de quem validou.')).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Papel de quem validou'), 'Gerente regional');
    await user.click(botaoValidar());
    await waitFor(() => expect(botaoValidar()).toHaveTextContent('Validação registrada'));
    expect(botaoValidar()).toBeDisabled();
    expect(within(kpis()).getByText('Registrada')).toBeVisible();
    expect(within(kpis()).getByText('em 10/12/2026')).toBeVisible();
    expect(screen.getByLabelText('Papel de quem validou')).toBeDisabled();
    expect((await obterEntregaDaLoja('loja-003')).validacao).toEqual({
      papel: 'Gerente regional',
      data: HOJE,
    });
  });

  it('o papel só aceita as 5 opções fixas, sem nomes de pessoas', async () => {
    await abrir();
    const opcoes = within(screen.getByLabelText('Papel de quem validou'))
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(opcoes).toEqual([
      'Selecione o papel',
      'Coordenador de operações',
      'Gerente regional',
      'Responsável da operação',
      'Engenharia e obras',
      'TI Faiston',
    ]);
  });

  it('data inválida na validação mostra erro e não grava', async () => {
    await prepararPronta();
    const user = await abrir();
    await user.selectOptions(screen.getByLabelText('Papel de quem validou'), 'TI Faiston');
    const data = screen.getByLabelText('Data da validação');
    await user.clear(data);
    await user.type(data, '31022026');
    await user.click(botaoValidar());
    expect(await screen.findByText(/Informe uma data válida/)).toBeVisible();
    expect((await obterEntregaDaLoja('loja-003')).validacao).toBeUndefined();
  });

  it('depois de validada, parceiro que volta a Pendente derruba a validação e avisa', async () => {
    await prepararPronta();
    await registrarValidacao('loja-003', 'Gerente regional', HOJE);
    const user = await abrir();
    expect(botaoValidar()).toHaveTextContent('Validação registrada');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Situação de Fornecedor Y' }),
      'pendente',
    );
    await waitFor(() => expect(botaoValidar()).toHaveTextContent('Registrar validação'));
    expect(screen.getByText(/A validação foi removida porque a entrega mudou/)).toBeVisible();
    expect(botaoValidar()).toBeDisabled();
    expect(within(kpis()).getByText('Aguardando')).toBeVisible();
    expect((await obterEntregaDaLoja('loja-003')).validacao).toBeUndefined();
  });

  it('depois de validada, remover a única evidência derruba a validação', async () => {
    await prepararPronta();
    await registrarValidacao('loja-003', 'Gerente regional', HOJE);
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Remover link Termo de aceite da loja' }));
    const alerta = await screen.findByRole('alertdialog');
    expect(within(alerta).getByText(/uma validação já registrada será removida/)).toBeVisible();
    await user.click(within(alerta).getByRole('button', { name: 'Remover' }));
    await waitFor(() => expect(botaoValidar()).toHaveTextContent('Registrar validação'));
    expect(screen.getByText(/A validação foi removida/)).toBeVisible();
  });
});

describe('Entrega da loja: cartão na ficha', () => {
  it('a ficha mostra o resumo e o link abre a tela da entrega', async () => {
    await adicionarEvidencia('loja-003', evidencia);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/lojas/loja-003']}>
        <Routes>
          <Route path="/lojas/:id" element={<FichaLoja />} />
          <Route path="/lojas/:id/entrega" element={<EntregaLoja />} />
        </Routes>
      </MemoryRouter>,
    );
    const cartao = (
      await screen.findByRole('heading', { level: 2, name: 'Entrega da loja' })
    ).closest('section') as HTMLElement;
    expect(within(cartao).getByText('1 link')).toBeVisible();
    expect(within(cartao).getByText('0 de 3')).toBeVisible();
    expect(within(cartao).getByText('Aguardando')).toBeVisible();
    await user.click(within(cartao).getByRole('link', { name: /Abrir entrega da loja/ }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Evidências' })).toBeVisible();
  });
});
