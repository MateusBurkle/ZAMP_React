/**
 * Testes da tela Agenda de fornecedores (/agenda-fornecedores). Usa os serviços reais com o
 * armazenamento do navegador limpo a cada teste e a data fixada em 08/12/2026 (como no Figma).
 * Carga inicial: dia 08/12/2026 com 5 itens com data e 3 sem data; semana de 07/12 a 13/12 com
 * 11 itens com data (14 nos KPIs, com os 3 sem data).
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as servico from '../../servicos/agenda-servico.ts';
import FichaLoja from '../ficha-loja/FichaLoja.tsx';
import AgendaFornecedores from './AgendaFornecedores.tsx';
import { AVISO_AGENDA } from './FormularioAgendamento.tsx';

vi.mock('../../servicos/agenda-servico.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../servicos/agenda-servico.ts')>();
  return { ...original, listarAgendamentos: vi.fn(original.listarAgendamentos) };
});

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

function abrir(entrada = '/agenda-fornecedores', state?: unknown) {
  const user = userEvent.setup();
  render(
    <MemoryRouter
      initialEntries={[
        {
          pathname: entrada.split('?')[0],
          search: entrada.split('?')[1] ? `?${entrada.split('?')[1]}` : '',
          state,
        },
      ]}
    >
      <Routes>
        <Route path="/agenda-fornecedores" element={<AgendaFornecedores />} />
        <Route path="/lojas/:id" element={<FichaLoja />} />
        <Route path="/" element={<p>Tela do Início</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

async function abrirPronta(entrada?: string, state?: unknown) {
  const user = abrir(entrada, state);
  await screen.findByRole('heading', { level: 2, name: /Agendamentos do dia|Agenda da semana/ });
  return user;
}

const kpis = () => screen.getByRole('region', { name: 'Resumo da agenda' });
const kpi = (nome: string) => within(kpis()).getByRole('button', { name: new RegExp(`^${nome}`) });
const secaoPeriodo = () =>
  screen.getByRole('region', { name: /Agendamentos do dia|Agenda da semana/ });
const semData = () => screen.getByRole('region', { name: 'Sem data' });
const grade = () => screen.getByRole('group', { name: 'Agenda da semana em grade' });

describe('estados', () => {
  it('carregando: aria-busy, texto "Carregando" para leitor de tela, esqueleto e Voltar', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/agenda-fornecedores']}>
        <AgendaFornecedores />
      </MemoryRouter>,
    );
    expect(container.querySelector('.ag-tela')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Carregando');
    expect(container.querySelector('.ficha-esqueleto')).not.toBeNull();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Agenda de fornecedores' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Voltar ao Início/ })).toBeInTheDocument();
  });

  it('preenchido (dia): cabeçalho, KPIs 8/3/3/2 e listas por fornecedor', async () => {
    await abrirPronta();
    expect(screen.getByText('Fornecedores e montadoras')).toBeInTheDocument();
    expect(
      screen.getByText('Agendamentos de montagem e instalação por fornecedor, loja e data.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Novo agendamento' })).toBeInTheDocument();
    expect(kpi('Total')).toHaveTextContent('8');
    expect(kpi('Total')).toHaveTextContent('no período');
    expect(kpi('A agendar')).toHaveTextContent('3sem data definida');
    expect(kpi('Agendados')).toHaveTextContent('3com data marcada');
    expect(kpi('Concluídos')).toHaveTextContent('2realizados');
    expect(kpi('Total')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Terça-feira, 08/12/2026')).toBeInTheDocument();
    expect(within(secaoPeriodo()).getByText('5 agendamentos · 08/12/2026')).toBeInTheDocument();
    const x = within(secaoPeriodo()).getByRole('region', { name: 'Fornecedor X' });
    expect(within(x).getByText('2 agendamentos')).toBeInTheDocument();
    expect(within(x).getAllByRole('listitem')).toHaveLength(2);
    expect(within(semData()).getByText('3 a agendar')).toBeInTheDocument();
    expect(within(semData()).getAllByRole('listitem')).toHaveLength(3);
  });

  it('vazio (dia): outro dia mostra "Nenhum agendamento neste dia" e Total 3 (sem data)', async () => {
    const user = await abrirPronta('/agenda-fornecedores?data=2026-12-14');
    expect(screen.getByText('Nenhum agendamento neste dia')).toBeInTheDocument();
    expect(kpi('Total')).toHaveTextContent('3');
    expect(kpi('Agendados')).toHaveTextContent('0');
    expect(within(semData()).getAllByRole('listitem')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Hoje' }));
    expect(screen.getByText('Terça-feira, 08/12/2026')).toBeInTheDocument();
  });

  it('vazio (semana): semana sem itens', async () => {
    const user = await abrirPronta('/agenda-fornecedores?visao=semana');
    await user.click(screen.getByRole('button', { name: 'Ir para a próxima semana' }));
    expect(screen.getByText('14/12/2026 a 20/12/2026')).toBeInTheDocument();
    expect(screen.getByText('Nenhum agendamento nesta semana')).toBeInTheDocument();
  });

  it('erro: cartão com "Tentar novamente", Voltar ao Início presente, e recupera', async () => {
    vi.mocked(servico.listarAgendamentos).mockRejectedValueOnce(new Error('falha'));
    const user = abrir();
    expect(
      await screen.findByRole('heading', { name: 'Não foi possível carregar a agenda' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Voltar ao Início/ })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('region', { name: 'Resumo da agenda' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Agendamentos do dia' }),
    ).toBeVisible();
  });

  it('busca sem resultados: "Nenhuma loja encontrada" e "Limpar filtros"', async () => {
    const user = await abrirPronta();
    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar por loja (nome ou código)' }),
      'Loja 9999',
    );
    expect(screen.getByText('Nenhuma loja encontrada')).toBeInTheDocument();
    expect(kpi('Total')).toHaveTextContent('8');
    expect(
      within(semData()).getByText('Nenhum agendamento sem data para este filtro.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.queryByText('Nenhuma loja encontrada')).not.toBeInTheDocument();
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(5);
  });
});

describe('link Voltar', () => {
  it('vindo da ficha: "Voltar para a ficha da loja" leva a /lojas/:id', async () => {
    await abrirPronta('/agenda-fornecedores', { lojaId: 'loja-003', origem: 'implantacoes' });
    expect(screen.getByRole('link', { name: /Voltar para a ficha da loja/ })).toHaveAttribute(
      'href',
      '/lojas/loja-003',
    );
  });

  it('sem origem: "Voltar ao Início"', async () => {
    await abrirPronta();
    expect(screen.getByRole('link', { name: /Voltar ao Início/ })).toHaveAttribute('href', '/');
  });

  it('o cartão Fornecedores da ficha abre a agenda e o Voltar retorna à ficha', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/lojas/loja-003']}>
        <Routes>
          <Route path="/agenda-fornecedores" element={<AgendaFornecedores />} />
          <Route path="/lojas/:id" element={<FichaLoja />} />
        </Routes>
      </MemoryRouter>,
    );
    const cartao = await screen.findByRole('region', { name: 'Fornecedores' });
    expect(within(cartao).getByText('Fornecedor Y')).toBeInTheDocument();
    await user.click(within(cartao).getByRole('link', { name: /Abrir agenda de fornecedores/ }));
    await screen.findByRole('heading', { level: 2, name: 'Agendamentos do dia' });
    await user.click(screen.getByRole('link', { name: /Voltar para a ficha da loja/ }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja Vila Nova' }),
    ).toBeInTheDocument();
  });
});

describe('KPIs como filtro', () => {
  it('clicar aplica a situação; o KPI ativo fica pressionado; clicar de novo remove', async () => {
    const user = await abrirPronta();
    await user.click(kpi('Concluídos'));
    expect(kpi('Concluídos')).toHaveAttribute('aria-pressed', 'true');
    expect(kpi('Total')).toHaveAttribute('aria-pressed', 'false');
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(2);
    expect(within(semData()).getByText('0 a agendar')).toBeInTheDocument();
    // contagens não mudam com o filtro
    expect(kpi('Total')).toHaveTextContent('8');
    await user.click(kpi('Concluídos'));
    expect(kpi('Total')).toHaveAttribute('aria-pressed', 'true');
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(5);
    await user.click(kpi('A agendar'));
    expect(within(semData()).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('Nenhum agendamento encontrado')).toBeInTheDocument();
  });

  it('filtros de fornecedor e montadora', async () => {
    const user = await abrirPronta();
    await user.selectOptions(screen.getByLabelText('Fornecedor'), 'Fornecedor Y');
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(1);
    await user.selectOptions(screen.getByLabelText('Fornecedor'), '');
    await user.selectOptions(screen.getByLabelText('Montadora'), 'Sem montadora');
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(1);
    expect(within(semData()).getAllByRole('listitem')).toHaveLength(1);
  });
});

describe('semana', () => {
  it('grade: KPIs 14/3/7/4, seg a sex, fornecedores nas linhas e cartões por célula', async () => {
    await abrirPronta('/agenda-fornecedores?visao=semana');
    expect(screen.getByText('07/12/2026 a 13/12/2026')).toBeInTheDocument();
    expect(kpi('Total')).toHaveTextContent('14');
    expect(kpi('Agendados')).toHaveTextContent('7');
    expect(kpi('Concluídos')).toHaveTextContent('4');
    expect(within(secaoPeriodo()).getByText('11 agendamentos com data')).toBeInTheDocument();
    const g = grade();
    for (const dia of ['Seg', 'Ter · Hoje', 'Qua', 'Qui', 'Sex']) {
      expect(within(g).getByText(dia)).toBeInTheDocument();
    }
    expect(within(g).queryByText('Sáb')).not.toBeInTheDocument();
    const celula = within(g).getByRole('group', { name: 'Fornecedor X, Terça-feira, 08/12/2026' });
    expect(within(celula).getAllByRole('button')).toHaveLength(2);
    expect(within(g).getByText('3 agendamentos')).toBeInTheDocument();
  });

  it('"Exibir sáb. e dom." mostra as sete colunas', async () => {
    const user = await abrirPronta('/agenda-fornecedores?visao=semana');
    await user.click(screen.getByRole('checkbox', { name: 'Exibir sáb. e dom.' }));
    expect(within(grade()).getByText('Sáb')).toBeInTheDocument();
    expect(within(grade()).getByText('Dom')).toBeInTheDocument();
  });

  it('item no fim de semana, com colunas ocultas, gera aviso', async () => {
    await servico.criarAgendamento({
      lojaId: 'loja-001',
      fornecedor: 'Fornecedor X',
      servico: 'Vistoria',
      situacao: 'agendado',
      data: '2026-12-12',
    });
    await abrirPronta('/agenda-fornecedores?visao=semana');
    expect(screen.getByText(/1 agendamento no fim de semana/)).toBeInTheDocument();
  });

  it('lista por dia (tablet e celular) com os mesmos dados', async () => {
    await abrirPronta('/agenda-fornecedores?visao=semana');
    const lista = screen.getByRole('group', { name: 'Agenda da semana por dia' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(11);
    expect(
      within(lista).getByRole('region', { name: 'Terça-feira, 08/12/2026' }),
    ).toBeInTheDocument();
  });

  it('célula com 3 ou mais itens: mostra 2 e "+N mais", que abre a visão Dia da data', async () => {
    await servico.criarAgendamento({
      lojaId: 'loja-001',
      fornecedor: 'Fornecedor X',
      servico: 'Vistoria extra',
      situacao: 'agendado',
      data: '2026-12-08',
    });
    const user = await abrirPronta('/agenda-fornecedores?visao=semana');
    const celula = within(grade()).getByRole('group', {
      name: 'Fornecedor X, Terça-feira, 08/12/2026',
    });
    expect(within(celula).getAllByRole('button', { name: /^Editar agendamento/ })).toHaveLength(2);
    await user.click(within(celula).getByRole('button', { name: /\+1 mais/ }));
    expect(screen.getByText('Terça-feira, 08/12/2026')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Agendamentos do dia' }),
    ).toBeInTheDocument();
    const x = within(secaoPeriodo()).getByRole('region', { name: 'Fornecedor X' });
    expect(within(x).getAllByRole('listitem')).toHaveLength(3);
  });

  it('clicar no cartão da grade abre a edição; Enter também; exclusão só no modal', async () => {
    const user = await abrirPronta('/agenda-fornecedores?visao=semana');
    const celula = within(grade()).getByRole('group', {
      name: 'Fornecedor Y, Quarta-feira, 09/12/2026',
    });
    const cartao = within(celula).getByRole('button', {
      name: /Editar agendamento: Instalação de câmeras/,
    });
    expect(within(grade()).queryByRole('button', { name: /Excluir/ })).not.toBeInTheDocument();
    cartao.focus();
    await user.keyboard('{Enter}');
    const dialogo = screen.getByRole('dialog', { name: 'Editar agendamento' });
    expect(within(dialogo).getByLabelText(/Serviço \/ item/)).toHaveValue('Instalação de câmeras');
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('situação na linha', () => {
  it('Agendado para Concluído grava e atualiza os KPIs', async () => {
    const user = await abrirPronta();
    const seletor = within(secaoPeriodo()).getByRole('combobox', {
      name: /Situação: Montagem de mobiliário da Loja Boreal|Situação: Montagem de mobiliário/,
    });
    await user.selectOptions(seletor, 'concluido');
    await waitFor(() => expect(kpi('Concluídos')).toHaveTextContent('3'));
    expect(kpi('Agendados')).toHaveTextContent('2');
    expect((await servico.listarAgendamentos()).find((a) => a.id === 'ag-002')?.situacao).toBe(
      'concluido',
    );
  });

  it('"A agendar" remove a data e o item vai para "Sem data"', async () => {
    const user = await abrirPronta();
    const seletor = within(secaoPeriodo()).getAllByRole('combobox', {
      name: /^Situação:/,
    })[0] as HTMLElement;
    await user.selectOptions(seletor, 'a_agendar');
    await waitFor(() => expect(within(semData()).getAllByRole('listitem')).toHaveLength(4));
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(4);
  });

  it('item sem data não vai a "Agendado" na linha: mostra o aviso para informar a data', async () => {
    const user = await abrirPronta();
    const seletor = within(semData()).getAllByRole('combobox', {
      name: /^Situação:/,
    })[0] as HTMLElement;
    await user.selectOptions(seletor, 'agendado');
    expect(await screen.findByRole('alert')).toHaveTextContent('não tem data');
    expect(within(semData()).getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('modal Novo e Editar', () => {
  it('Novo: obrigatórios com asterisco, legenda, aviso e contador; erro desabilita Salvar', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    const dialogo = screen.getByRole('dialog', { name: 'Novo agendamento' });
    expect(within(dialogo).getByText('* Campo obrigatório')).toBeInTheDocument();
    expect(within(dialogo).getByText(AVISO_AGENDA)).toBeInTheDocument();
    expect(within(dialogo).getByText('0/200')).toBeInTheDocument();
    expect(within(dialogo).getByRole('combobox', { name: /^Loja/ })).toHaveAttribute(
      'aria-required',
      'true',
    );
    expect(within(dialogo).getByLabelText(/Montadora/)).not.toHaveAttribute('aria-required');
    expect(within(dialogo).getByRole('option', { name: 'Sem montadora' })).toBeInTheDocument();
    const salvar = within(dialogo).getByRole('button', { name: 'Salvar agendamento' });
    await user.click(salvar);
    expect(within(dialogo).getByText('Selecione a loja.')).toBeInTheDocument();
    expect(within(dialogo).getByText('Selecione o fornecedor.')).toBeInTheDocument();
    expect(within(dialogo).getByText('Informe o serviço ou item.')).toBeInTheDocument();
    expect(salvar).toHaveAttribute('aria-disabled', 'true');
  });

  it('Novo: cria o agendamento; data em "A agendar" vira "Agendado"', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    const dialogo = screen.getByRole('dialog', { name: 'Novo agendamento' });
    await user.type(within(dialogo).getByRole('combobox', { name: /^Loja/ }), 'Vila');
    await user.click(within(dialogo).getByRole('option', { name: /Loja Vila Nova/ }));
    await user.selectOptions(within(dialogo).getByLabelText(/^Fornecedor/), 'Fornecedor Z');
    await user.type(within(dialogo).getByLabelText(/Serviço \/ item/), 'Teste de rede');
    await user.type(within(dialogo).getByLabelText(/^Data/), '08122026');
    expect(within(dialogo).getByRole('combobox', { name: 'Situação' })).toHaveValue('agendado');
    await user.type(within(dialogo).getByLabelText(/^Observação/), 'abc');
    expect(within(dialogo).getByText('3/200')).toBeInTheDocument();
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar agendamento' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const z = await within(secaoPeriodo()).findByRole('region', { name: 'Fornecedor Z' });
    expect(within(z).getByText('Teste de rede')).toBeInTheDocument();
    expect(kpi('Total')).toHaveTextContent('9');
    const criado = (await servico.listarAgendamentos()).find((a) => a.servico === 'Teste de rede');
    expect(criado).toMatchObject({
      lojaId: 'loja-003',
      situacao: 'agendado',
      data: '2026-12-08',
      observacao: 'abc',
    });
  });

  it('Novo sem data e sem montadora grava "A agendar" e aparece em "Sem data"', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    const dialogo = screen.getByRole('dialog');
    await user.click(within(dialogo).getByRole('combobox', { name: /^Loja/ }));
    await user.click(within(dialogo).getAllByRole('option')[0] as HTMLElement);
    await user.selectOptions(within(dialogo).getByLabelText(/^Fornecedor/), 'Fornecedor X');
    await user.type(within(dialogo).getByLabelText(/Serviço \/ item/), 'Item sem data');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar agendamento' }));
    await waitFor(() => expect(within(semData()).getByText('Item sem data')).toBeInTheDocument());
    expect(within(semData()).getByText('4 a agendar')).toBeInTheDocument();
  });

  it('a lista de lojas não abre ao focar o campo, só com clique, digitação ou seta', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    const campo = within(screen.getByRole('dialog')).getByRole('combobox', { name: /^Loja/ });
    expect(campo).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('Agendado sem data mostra erro de data', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    const dialogo = screen.getByRole('dialog');
    await user.selectOptions(
      within(dialogo).getByRole('combobox', { name: 'Situação' }),
      'concluido',
    );
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar agendamento' }));
    expect(
      within(dialogo).getByText('Informe a data para Agendado ou Concluído.'),
    ).toBeInTheDocument();
  });

  it('Editar: abre preenchido e salva; Esc fecha', async () => {
    const user = await abrirPronta();
    await user.click(
      within(secaoPeriodo()).getAllByRole('button', {
        name: /^Editar agendamento/,
      })[0] as HTMLElement,
    );
    const dialogo = screen.getByRole('dialog', { name: 'Editar agendamento' });
    const servicoCampo = within(dialogo).getByLabelText(/Serviço \/ item/);
    expect(servicoCampo).toHaveValue('Montagem de mobiliário');
    await user.clear(servicoCampo);
    await user.type(servicoCampo, 'Montagem revisada');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar agendamento' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(secaoPeriodo()).getByText('Montagem revisada')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Excluir: confirmação com aviso e remoção', async () => {
    const user = await abrirPronta();
    await user.click(
      within(secaoPeriodo()).getAllByRole('button', {
        name: /^Excluir agendamento/,
      })[0] as HTMLElement,
    );
    const dialogo = screen.getByRole('alertdialog', { name: 'Excluir agendamento' });
    expect(within(dialogo).getByText('Esta ação não pode ser desfeita.')).toBeInTheDocument();
    await user.click(within(dialogo).getByRole('button', { name: 'Excluir agendamento' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(within(secaoPeriodo()).getAllByRole('listitem')).toHaveLength(4);
    expect(kpi('Total')).toHaveTextContent('7');
    expect(screen.getByRole('button', { name: 'Novo agendamento' })).toHaveFocus();
  });
});

describe('Abrir ficha', () => {
  it('link com seta para /lojas/:id na mesma aba', async () => {
    await abrirPronta();
    const link = within(secaoPeriodo()).getAllByRole('link', {
      name: /Abrir ficha/,
    })[0] as HTMLElement;
    expect(link).toHaveAttribute('href', expect.stringMatching(/^\/lojas\/loja-\d+$/));
    expect(link).not.toHaveAttribute('target');
  });
});
