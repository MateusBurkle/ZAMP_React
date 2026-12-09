/**
 * Testes da tela Regras de prazo (/regras-prazo). Serviços reais, armazenamento limpo a cada
 * teste e data fixada em 08/12/2026. loja-003 tem inauguração em 15/05/2027; loja-001 não tem.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  definirRegra,
  obterEstadoRegras,
  obterPrazosDaLoja,
} from '../../servicos/regras-prazo-servico.ts';
import RegrasPrazo from './RegrasPrazo.tsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

async function abrir(state?: unknown) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[{ pathname: '/regras-prazo', state }]}>
      <Routes>
        <Route path="/regras-prazo" element={<RegrasPrazo />} />
        <Route path="/lojas/:id" element={<p>Ficha da loja</p>} />
        <Route path="/agenda-fornecedores" element={<p>Agenda</p>} />
        <Route path="/" element={<p>Início</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByText('Como funcionam as regras');
  return user;
}

const tabelaRegras = () => screen.getByRole('table', { name: 'Regras por item e fornecedor' });
const tabelaPrevia = () => screen.getByRole('table', { name: /^Prévia dos prazos de/ });
const linha = (nome: string, tabela: () => HTMLElement = tabelaRegras) =>
  within(tabela()).getByRole('rowheader', { name: nome }).closest('tr') as HTMLElement;

describe('estados e navegação', () => {
  it('carregando mostra o texto e o esqueleto', () => {
    render(
      <MemoryRouter>
        <RegrasPrazo />
      </MemoryRouter>,
    );
    expect(screen.getByText('Carregando regras de prazo…')).toBeVisible();
  });

  it('vazio: esconde o resto da tela e "Definir regras de prazo" abre a tela completa', async () => {
    const user = await abrir();
    expect(screen.getByRole('heading', { level: 1, name: 'Regras de prazo' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Voltar ao Início/ })).toBeInTheDocument();
    expect(screen.getByText('Defina as regras de prazo')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Resumo das regras')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Definir regras de prazo' }));
    expect(screen.getByLabelText('Resumo das regras')).toBeInTheDocument();
    expect(within(linha('IP')).getByText('Não definido')).toBeInTheDocument();
    expect(screen.getAllByText('Não definido').length).toBeGreaterThanOrEqual(11);
    expect(screen.queryByText('Sem valor padrão')).not.toBeInTheDocument();
    // 9 itens do checklist + 3 fornecedores da agenda, sem "Nova regra"
    expect(screen.getByText('9 itens')).toBeInTheDocument();
    expect(screen.getByText('Fornecedores da agenda')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Nova regra/ })).not.toBeInTheDocument();
  });

  it('vindo da ficha, abre com a loja selecionada e Voltar para a ficha', async () => {
    await definirRegra('ip', '5');
    await abrir({ lojaId: 'loja-003' });
    expect(screen.getByLabelText('Prévia por loja')).toHaveValue('loja-003');
    expect(screen.getByRole('link', { name: /Voltar para a ficha da loja/ })).toBeInTheDocument();
    expect(screen.getByText(/Inauguração: 15\/05\/2027 · sábado/)).toBeInTheDocument();
  });

  it('vindo da agenda, Voltar para a agenda', async () => {
    await abrir({ de: 'agenda' });
    expect(screen.getByRole('link', { name: /Voltar para a agenda/ })).toBeInTheDocument();
  });

  it('indicadores: Regras, Padrão, Ajustadas e Sem prazo', async () => {
    await definirRegra('ip', '5');
    await abrir();
    const kpis = within(screen.getByLabelText('Resumo das regras'));
    expect(kpis.getByText('12')).toBeInTheDocument();
    expect(kpis.getByText('e-Deploy, validade e 11 regras')).toBeInTheDocument();
  });
});

describe('edição das regras', () => {
  it('Salvar fica sempre habilitado e valida ao salvar, com erro no campo', async () => {
    await definirRegra('links', '4');
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Definir regra de IP' }));
    const dialogo = screen.getByRole('dialog', { name: 'Editar regra' });
    expect(within(dialogo).getByText(/IP · Redes/)).toBeInTheDocument();
    const salvar = within(dialogo).getByRole('button', { name: 'Salvar' });
    expect(salvar).toBeEnabled();
    expect(
      within(dialogo).getByText(/Deixe vazio para voltar a Não definido\./),
    ).toBeInTheDocument();
    await user.type(within(dialogo).getByLabelText('Dias úteis antes da inauguração'), '1,5');
    await user.click(salvar);
    expect(
      within(dialogo).getByText('Informe um número inteiro, a partir de 0.'),
    ).toBeInTheDocument();
  });

  it('campo vazio ao salvar volta a "Não definido" (padrão, e-Deploy e validade)', async () => {
    await definirRegra('ip', '5');
    await definirRegra('e-deploy', '3');
    await definirRegra('validade-cronograma', '7');
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Editar regra de IP' }));
    await user.clear(
      within(screen.getByRole('dialog')).getByLabelText('Dias úteis antes da inauguração'),
    );
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(linha('IP')).getByText('Não definido')).toBeInTheDocument();
    expect((await obterEstadoRegras()).globais).toEqual({
      'e-deploy': 3,
      'validade-cronograma': 7,
    });
    for (const nome of [
      'Editar prazo (Prazo e-Deploy)',
      'Editar validade (Validade do cronograma)',
    ]) {
      await user.click(screen.getByRole('button', { name: nome }));
      const d = screen.getByRole('dialog');
      await user.clear(within(d).getByRole('textbox'));
      await user.click(within(d).getByRole('button', { name: 'Salvar' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    }
    expect((await obterEstadoRegras()).globais).toEqual({});
  });

  it('salva a regra global e passa a mostrá-la', async () => {
    await definirRegra('links', '4');
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Definir regra de IP' }));
    await user.type(
      within(screen.getByRole('dialog')).getByLabelText('Dias úteis antes da inauguração'),
      '5',
    );
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(within(linha('IP')).getByText('5 dias úteis')).toBeInTheDocument());
    expect((await obterEstadoRegras()).globais).toEqual({ links: 4, ip: 5 });
  });

  it('e-Deploy e validade: faixas, títulos e mínimo de 1 dia na validade', async () => {
    await definirRegra('links', '4');
    const user = await abrir();
    expect(
      screen.getByText('Defina a validade para ativar o aviso de cronograma desatualizado.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Definir prazo (Prazo e-Deploy)' }));
    let dialogo = screen.getByRole('dialog', { name: 'Definir prazo e-Deploy' });
    expect(
      within(dialogo).getByText('Enquanto não definido, o prazo não é calculado.'),
    ).toBeInTheDocument();
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    await user.click(
      screen.getByRole('button', { name: 'Definir validade (Validade do cronograma)' }),
    );
    dialogo = screen.getByRole('dialog', { name: 'Definir validade do cronograma' });
    expect(within(dialogo).getByText('Vale para todas as lojas')).toBeInTheDocument();
    expect(within(dialogo).getByText(/Cronograma desatualizado e é preciso/)).toBeInTheDocument();
    expect(within(dialogo).queryByRole('radio')).not.toBeInTheDocument();
    await user.type(within(dialogo).getByLabelText('Validade em dias'), '0');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar' }));
    expect(
      within(dialogo).getByText('Informe um número inteiro, a partir de 1.'),
    ).toBeInTheDocument();
  });

  it('com loja: prévia, escopo "Só para esta loja" e "Restaurar padrão" dentro do modal', async () => {
    await definirRegra('separacao-equipamentos', '5');
    const user = await abrir({ lojaId: 'loja-003' });
    expect(
      within(linha('Separação de equipamentos', tabelaPrevia)).getByText('10/05/2027'),
    ).toBeInTheDocument();
    expect(
      within(linha('Separação de equipamentos', tabelaPrevia)).getByText('No prazo'),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Editar regra de Separação de equipamentos' }),
    );
    const dialogo = screen.getByRole('dialog', { name: 'Editar regra' });
    const campo = within(dialogo).getByLabelText('Dias úteis antes da inauguração');
    await user.clear(campo);
    await user.type(campo, '10');
    expect(
      within(dialogo).getByText('Para inauguração em 15/05/2027, o prazo seria 03/05/2027.'),
    ).toBeInTheDocument();
    expect(
      within(dialogo).queryByRole('button', { name: 'Restaurar padrão' }),
    ).not.toBeInTheDocument();
    await user.click(within(dialogo).getByLabelText('Só para esta loja'));
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar' }));
    await waitFor(() =>
      expect(
        within(linha('Separação de equipamentos')).getAllByText('Ajustada nesta loja').length,
      ).toBeGreaterThan(0),
    );
    expect(
      within(linha('Separação de equipamentos')).getByText('Padrão: 5 dias úteis'),
    ).toBeInTheDocument();
    expect((await obterEstadoRegras()).globais).toEqual({ 'separacao-equipamentos': 5 });

    await user.click(
      screen.getByRole('button', { name: 'Editar regra de Separação de equipamentos' }),
    );
    const segundo = screen.getByRole('dialog', { name: 'Editar regra' });
    expect(within(segundo).getByLabelText('Só para esta loja')).toBeChecked();
    await user.click(within(segundo).getByRole('button', { name: 'Restaurar padrão' }));
    await waitFor(() =>
      expect(
        within(linha('Separação de equipamentos')).queryByText('Ajustada nesta loja'),
      ).not.toBeInTheDocument(),
    );
    expect(
      within(linha('Separação de equipamentos')).getByText('5 dias úteis'),
    ).toBeInTheDocument();
  });

  it('loja sem inauguração: cartão "Definir inauguração" e nada calculado', async () => {
    await definirRegra('ip', '5');
    await abrir({ lojaId: 'loja-001' });
    expect(screen.getByRole('link', { name: 'Definir inauguração' })).toBeInTheDocument();
    expect(screen.getByText(/Loja sem data de inauguração/)).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: /^Prévia dos prazos de/ })).not.toBeInTheDocument();
  });

  it('"Restaurar prazo calculado" na prévia abre o modal e descarta o ajuste manual', async () => {
    await definirRegra('links', '4');
    const user = await abrir({ lojaId: 'loja-003' });
    const linhaLinks = linha('Links', tabelaPrevia);
    expect(within(linhaLinks).getByText('Ajustado manualmente')).toBeInTheDocument();
    expect(within(linhaLinks).getByText('18/12/2026')).toBeInTheDocument();
    await user.click(
      within(linhaLinks).getByRole('button', { name: /Restaurar prazo calculado de Links/ }),
    );
    const modal = screen.getByRole('dialog', { name: 'Restaurar prazo calculado' });
    expect(modal).toHaveTextContent('Prazo atual, ajustado à mão');
    expect(modal).toHaveTextContent('Prazo calculado pela regra');
    await user.click(within(modal).getByRole('button', { name: 'Restaurar' }));
    await waitFor(() =>
      expect(
        within(linha('Links', tabelaPrevia)).queryByText('Ajustado manualmente'),
      ).not.toBeInTheDocument(),
    );
  });
});

describe('recálculo', () => {
  it('inauguração mudou: banner, modal com contagem e atualização do cronograma', async () => {
    await definirRegra('ip', '3');
    await definirRegra('links', '4');
    await obterPrazosDaLoja('loja-003', '2027-04-01', '2026-12-01');
    const user = await abrir({ lojaId: 'loja-003' });
    expect(screen.getByText(/mudou de 01\/04\/2027 para 15\/05\/2027/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recalcular prazos' }));
    const dialogo = screen.getByRole('dialog', { name: 'Recalcular prazos?' });
    // IP e Links têm prazo digitado à mão no checklist de exemplo: ambos preservados
    expect(dialogo).toHaveTextContent('2 prazos preservados, ajustados à mão');
    expect(dialogo).toHaveTextContent('0 prazos serão atualizados');
    expect(dialogo).toHaveTextContent('Os prazos ajustados à mão não mudam.');
    await user.click(within(dialogo).getByRole('button', { name: 'Recalcular prazos' }));
    await waitFor(() => expect(screen.queryByText(/mudou de/)).not.toBeInTheDocument());
  });

  it('"Agora não" dispensa o banner', async () => {
    await definirRegra('ip', '3');
    await obterPrazosDaLoja('loja-003', '2027-04-01', '2026-12-01');
    const user = await abrir({ lojaId: 'loja-003' });
    await user.click(screen.getByRole('button', { name: 'Agora não' }));
    expect(screen.queryByText(/mudou de/)).not.toBeInTheDocument();
  });

  it('validade vencida mostra "Cronograma desatualizado" e o botão Recalcular', async () => {
    await definirRegra('validade-cronograma', '3');
    await obterPrazosDaLoja('loja-003', '2027-05-15', '2026-12-01');
    const user = await abrir({ lojaId: 'loja-003' });
    expect(screen.getAllByText('Cronograma desatualizado').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Situação atual:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recalcular' })).toBeInTheDocument();
    // Cartão: "Revisar cronograma" abre o mesmo modal de recálculo
    await user.click(
      screen.getByRole('button', { name: 'Revisar cronograma (Validade do cronograma)' }),
    );
    expect(screen.getByRole('dialog', { name: 'Recalcular prazos?' })).toBeInTheDocument();
  });
});
