/**
 * Testes do cartão "Próximas inaugurações" do Início. Serviços reais, armazenamento limpo e "hoje"
 * injetado em 08/12/2026. Lojas em implantação com inauguração a partir de 10/12/2026 (depois de
 * amanhã): Batel 20/01/2027, Moema 10/02/2027, Jardim Sul 01/03/2027, Tijuca 01/04/2027 e Vila Nova
 * 15/05/2027. A Barra (hoje) e a Savassi (passada) ficam fora; Pituba e Setor Bueno são lojas ativas.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as servico from '../../servicos/hoje-amanha-servico.ts';
import CartaoProximasInauguracoes from './CartaoProximasInauguracoes.tsx';

vi.mock('../../servicos/hoje-amanha-servico.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../servicos/hoje-amanha-servico.ts')>();
  return { ...original, listarLojasEmImplantacao: vi.fn(original.listarLojasEmImplantacao) };
});

const HOJE = '2026-12-08';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function abrir(hoje = HOJE) {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<CartaoProximasInauguracoes obterHoje={() => hoje} />} />
        <Route path="/lojas/:id" element={<p>Ficha aberta</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await waitFor(() => expect(document.querySelector('[aria-busy="true"]')).toBeNull());
  return user;
}

const nomes = () =>
  screen.getAllByRole('listitem').map((li) => within(li).getAllByText(/^Loja /)[0]?.textContent);

describe('CartaoProximasInauguracoes', () => {
  it('lista só lojas em implantação, a partir de depois de amanhã, da mais próxima para a mais distante', async () => {
    await abrir();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Próximas inaugurações' }),
    ).toBeInTheDocument();
    expect(nomes()).toEqual([
      'Loja Batel',
      'Loja Moema',
      'Loja Jardim Sul',
      'Loja Tijuca',
      'Loja Vila Nova',
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('5 inaugurações');
    expect(screen.queryByText('Loja Barra')).not.toBeInTheDocument();
    expect(screen.queryByText('Loja Pituba')).not.toBeInTheDocument();
  });

  it('não repete as inaugurações de hoje e amanhã', async () => {
    await abrir('2026-12-07');
    expect(screen.queryByText('Loja Barra')).not.toBeInTheDocument();
    await abrir('2026-12-06');
    expect(screen.getAllByText('Loja Barra').length).toBeGreaterThan(0);
  });

  it('cada item mostra código, marca, cidade/UF, data, "em N dias", risco (ponto + texto) e link', async () => {
    await abrir();
    const moema = screen.getAllByRole('listitem')[1] as HTMLElement;
    expect(within(moema).getByText('LJ-005')).toBeInTheDocument();
    expect(within(moema).getByText(/Marca Aurora · São Paulo\/SP/)).toBeInTheDocument();
    expect(within(moema).getByText('10/02/2027 · em 64 dias')).toBeInTheDocument();
    expect(within(moema).getByText('Risco alto')).toBeInTheDocument();
    expect(within(moema).getByRole('link', { name: /Abrir ficha/ })).toHaveAttribute(
      'href',
      '/lojas/loja-005',
    );
  });

  it('clicar em "Abrir ficha" abre a ficha da loja', async () => {
    const user = await abrir();
    await user.click(
      within(screen.getAllByRole('listitem')[0] as HTMLElement).getByRole('link', {
        name: /Abrir ficha/,
      }),
    );
    expect(screen.getByText('Ficha aberta')).toBeInTheDocument();
  });

  it('filtros Ano, Mês e Dia: Dia fica desabilitado até escolher o mês; Limpar volta ao todo', async () => {
    const user = await abrir();
    const ano = screen.getByLabelText('Ano');
    const mes = screen.getByLabelText('Mês');
    const dia = screen.getByLabelText('Dia');
    const limpar = screen.getByRole('button', { name: 'Limpar' });
    expect(dia).toBeDisabled();
    expect(limpar).toBeDisabled();
    await user.selectOptions(ano, '2027');
    await user.selectOptions(mes, '03');
    expect(dia).toBeEnabled();
    expect(nomes()).toEqual(['Loja Jardim Sul']);
    expect(screen.getByRole('status')).toHaveTextContent('1 inauguração');
    await user.selectOptions(dia, '01');
    expect(nomes()).toEqual(['Loja Jardim Sul']);
    await user.click(limpar);
    expect(nomes()).toHaveLength(5);
    expect(dia).toBeDisabled();
    // voltar o mês para "Todos" desabilita o Dia
    await user.selectOptions(mes, '02');
    await user.selectOptions(mes, '');
    expect(dia).toBeDisabled();
  });

  it('filtra pelo dia exato (Ano, Mês e Dia combinados)', async () => {
    const user = await abrir();
    await user.selectOptions(screen.getByLabelText('Ano'), '2027');
    await user.selectOptions(screen.getByLabelText('Mês'), '05');
    await user.selectOptions(screen.getByLabelText('Dia'), '15');
    expect(nomes()).toEqual(['Loja Vila Nova']);
  });

  it('vazio: nenhuma loja futura em implantação', async () => {
    await abrir('2028-01-01');
    expect(screen.getByText('Nenhuma inauguração futura com data cadastrada.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Ano')).not.toBeInTheDocument();
  });

  it('carregando: esqueleto com aria-busy e "Carregando" para leitor de tela', () => {
    vi.mocked(servico.listarLojasEmImplantacao).mockReturnValueOnce(new Promise(() => {}));
    const { container } = render(
      <MemoryRouter>
        <CartaoProximasInauguracoes obterHoje={() => HOJE} />
      </MemoryRouter>,
    );
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando');
  });

  it('erro: mostra "Tentar novamente" e recarrega', async () => {
    vi.mocked(servico.listarLojasEmImplantacao).mockRejectedValueOnce(new Error('falha'));
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CartaoProximasInauguracoes obterHoje={() => HOJE} />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(/Ocorreu um erro/);
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(
      await screen.findByRole('group', { name: 'Filtrar inaugurações por data' }),
    ).toBeInTheDocument();
  });

  it('celular: mostra 3 itens e "Ver as N inaugurações"', async () => {
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('max-width: 700px'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const user = await abrir();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const botao = screen.getByRole('button', { name: /Ver as 5 inaugurações/ });
    await user.click(botao);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(botao).toHaveAttribute('aria-expanded', 'true');
  });
});
