/**
 * Testes da tela Demandas (cabeçalho, KPIs, abas e visão Quadro).
 * Usam o serviço real sobre o localStorage do jsdom (limpo a cada teste) e a data fixa
 * 04/12/2026, para os prazos da carga inicial serem sempre os mesmos.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import Demandas from './Demandas.tsx';
import CartaoKanban from './CartaoKanban.tsx';
import { listarCartoes, listarListas, listarQuadros } from '../../servicos/demandas-servico.ts';
import type { Demanda, Lista, Quadro } from '../../tipos/demanda.ts';

function LocalAtual() {
  const { search } = useLocation();
  return <span data-testid="endereco">{search}</span>;
}

function renderizar(rota = '/demandas') {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <LocalAtual />
      <Routes>
        <Route path="/demandas" element={<Demandas />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function carregada(rota?: string) {
  const usuario = userEvent.setup();
  const tela = renderizar(rota);
  await screen.findByRole('heading', { level: 1, name: 'Demandas' });
  await waitFor(() => expect(screen.queryByText('Carregando demandas…')).toBeNull());
  return { usuario, ...tela };
}

const NOMES_LISTAS = ['A fazer', 'Em andamento', 'Em revisão', 'Concluído'];
const lista = (nome: string) => screen.getByRole('region', { name: nome });
const nomesDasListas = () => screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'));
const titulosDa = (nome: string) =>
  within(lista(nome))
    .queryAllByRole('button')
    .filter((b) => b.classList.contains('dm-t'))
    .map((b) => b.textContent);
const cartao = (titulo: string) => {
  const art = screen.getByRole('button', { name: titulo }).closest('article');
  if (!art) throw new Error(`Cartão não encontrado: ${titulo}`);
  return art;
};
const kpi = (titulo: string) => {
  const caixa = screen.getByText(titulo, { selector: '.rd-kt small' }).closest('.rd-kt');
  if (!caixa) throw new Error(`KPI não encontrado: ${titulo}`);
  return caixa as HTMLElement;
};

const T_ATRASADO = 'Atualizar o cadastro das lojas da regional Sul';
const T_HOJE = 'Solicitar usuário para uma loja nova';
const T_CONCLUIDO = 'Publicar o guia de boas práticas';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Demandas: carga inicial', () => {
  it('mostra o carregamento e depois cabeçalho, KPIs, seletor, abas, filtros e listas', async () => {
    renderizar();
    expect(screen.getByText('Carregando demandas…')).toBeInTheDocument();
    await screen.findByRole('combobox', { name: 'Escolher quadro' });

    expect(screen.getByRole('heading', { level: 1, name: 'Demandas' })).toBeInTheDocument();
    expect(screen.getByText('Gestão do time')).toBeInTheDocument();
    expect(screen.getByText(/Quadros com listas e cartões, no estilo Kanban/)).toBeInTheDocument();

    expect(within(kpi('Demandas')).getByText('10')).toBeInTheDocument();
    expect(within(kpi('Concluídas')).getByText('2')).toBeInTheDocument();
    expect(within(kpi('Concluídas')).getByText('20% do total')).toBeInTheDocument();
    expect(within(kpi('Em aberto')).getByText('8')).toBeInTheDocument();
    expect(within(kpi('Atrasadas')).getByText('2')).toBeInTheDocument();

    const seletor = screen.getByRole('combobox', { name: 'Escolher quadro' });
    expect(
      within(seletor).getByRole('option', { name: 'Demandas do time (exemplo)' }),
    ).toBeTruthy();
    for (const nome of ['Novo cartão', 'Novo quadro', 'Renomear', 'Arquivar', 'Excluir']) {
      expect(screen.getByRole('button', { name: nome })).toBeInTheDocument();
    }

    const abas = screen.getByRole('tablist', { name: 'Visões' });
    expect(
      within(abas)
        .getAllByRole('tab')
        .map((a) => a.textContent),
    ).toEqual(['Quadro', 'Minhas tarefas', 'Calendário']);
    expect(within(abas).getByRole('tab', { name: 'Quadro' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(document.querySelector('.dm-stat')?.textContent).toBe('8 em aberto2 atrasado(s)');
    expect(document.querySelector('.dm-stat .late')).not.toBeNull();

    expect(screen.getByRole('searchbox', { name: 'Filtrar cartões' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Filtrar por etiqueta' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Filtrar por membro' })).toBeInTheDocument();

    expect(nomesDasListas()).toEqual(NOMES_LISTAS);
    expect(titulosDa('A fazer')).toHaveLength(4);
    expect(titulosDa('Em andamento')).toHaveLength(2);
    expect(titulosDa('Em revisão')).toHaveLength(2);
    expect(titulosDa('Concluído')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Adicionar outra lista' })).toBeInTheDocument();
  });

  it('o cartão mostra etiqueta, selo de prazo, contadores e membros', async () => {
    await carregada();
    const c = cartao(T_ATRASADO);
    expect(within(c).getByText('Alta')).toHaveClass('dm-etq');
    expect(within(c).getByText('Atrasado · 01/12/2026')).toHaveClass('late');
    expect(within(c).getByText('1/3')).toBeInTheDocument();
    expect(within(c).getByRole('img', { name: 'Eu' })).toHaveTextContent('E');

    const hoje = cartao(T_HOJE);
    expect(within(hoje).getByText('04/12/2026')).toHaveClass('soon');
    expect(within(hoje).getByTitle('Comentários')).toHaveTextContent('1');

    const concluido = cartao(T_CONCLUIDO);
    expect(concluido).toHaveClass('feito');
    expect(within(concluido).getByText('28/11/2026')).toHaveClass('ok');
  });
});

describe('Demandas: abas por ?vista=', () => {
  it('abre no Quadro por padrão e com vista desconhecida', async () => {
    await carregada('/demandas?vista=outra');
    expect(screen.getByRole('tab', { name: 'Quadro' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('region', { name: 'A fazer' })).toBeInTheDocument();
  });

  it('Minhas tarefas e Calendário trocam a visão, mantendo KPIs e filtros', async () => {
    const { usuario } = await carregada('/demandas?vista=minhas');
    expect(screen.getByRole('tab', { name: 'Minhas tarefas' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('region', { name: 'Atrasados' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'A fazer' })).toBeNull();
    expect(within(kpi('Demandas')).getByText('10')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Filtrar cartões' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('tab', { name: 'Calendário' }));
    expect(screen.getByRole('group', { name: 'Calendário de prazos' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Atrasados' })).toBeNull();
    expect(screen.getByTestId('endereco')).toHaveTextContent('?vista=calendario');

    await usuario.click(screen.getByRole('tab', { name: 'Quadro' }));
    expect(screen.getByTestId('endereco')).toHaveTextContent('?vista=quadro');
    expect(screen.getByRole('region', { name: 'A fazer' })).toBeInTheDocument();
  });

  it('"Novo cartão" fora do Quadro volta ao Quadro e abre o formulário na primeira lista', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.click(screen.getByRole('button', { name: 'Novo cartão' }));
    expect(screen.getByTestId('endereco')).toHaveTextContent('?vista=quadro');
    expect(within(lista('A fazer')).getByLabelText('Título do novo cartão')).toHaveFocus();
  });
});

describe('Demandas: cartões', () => {
  it('cria cartão rápido: Enter adiciona e mantém o campo aberto; persiste ao recarregar', async () => {
    const { usuario, unmount } = await carregada();
    await usuario.click(
      within(lista('Em revisão')).getByRole('button', { name: 'Adicionar cartão' }),
    );
    const campo = within(lista('Em revisão')).getByLabelText('Título do novo cartão');
    expect(campo).toHaveFocus();

    await usuario.type(campo, 'Primeiro cartão novo{Enter}');
    await waitFor(() => expect(titulosDa('Em revisão')).toContain('Primeiro cartão novo'));
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();

    await usuario.type(campo, 'Segundo cartão novo{Enter}');
    await waitFor(() => expect(titulosDa('Em revisão')).toHaveLength(4));
    expect(titulosDa('Em revisão').slice(-2)).toEqual([
      'Primeiro cartão novo',
      'Segundo cartão novo',
    ]);
    expect(within(kpi('Demandas')).getByText('12')).toBeInTheDocument();

    // Enter com o campo vazio não cria nada; Esc fecha.
    await usuario.type(campo, '{Enter}');
    expect(titulosDa('Em revisão')).toHaveLength(4);
    await usuario.keyboard('{Escape}');
    expect(within(lista('Em revisão')).queryByLabelText('Título do novo cartão')).toBeNull();

    unmount();
    await carregada();
    expect(titulosDa('Em revisão')).toContain('Segundo cartão novo');
  });

  it('o botão Adicionar do formulário cria e o Cancelar fecha', async () => {
    const { usuario } = await carregada();
    await usuario.click(within(lista('A fazer')).getByRole('button', { name: 'Adicionar cartão' }));
    await usuario.type(
      within(lista('A fazer')).getByLabelText('Título do novo cartão'),
      'Pelo botão',
    );
    await usuario.click(within(lista('A fazer')).getByRole('button', { name: 'Adicionar' }));
    await waitFor(() => expect(titulosDa('A fazer')).toContain('Pelo botão'));
    await usuario.click(within(lista('A fazer')).getByRole('button', { name: 'Cancelar' }));
    expect(
      within(lista('A fazer')).getByRole('button', { name: 'Adicionar cartão' }),
    ).toBeInTheDocument();
  });

  it('move entre listas pelas setas e pelo select, e dentro da lista para cima e para baixo', async () => {
    const { usuario } = await carregada();

    await usuario.click(
      within(cartao(T_HOJE)).getByRole('button', { name: 'Mover para a próxima lista' }),
    );
    await waitFor(() => expect(titulosDa('Em andamento')).toContain(T_HOJE));
    expect(titulosDa('A fazer')).toHaveLength(3);
    expect(titulosDa('Em andamento').at(-1)).toBe(T_HOJE);

    await usuario.click(
      within(cartao(T_HOJE)).getByRole('button', { name: 'Mover para a lista anterior' }),
    );
    await waitFor(() => expect(titulosDa('A fazer')).toContain(T_HOJE));
    expect(titulosDa('A fazer').at(-1)).toBe(T_HOJE);

    await usuario.selectOptions(
      within(cartao(T_HOJE)).getByRole('combobox', { name: `Mover para a lista: ${T_HOJE}` }),
      'Concluído',
    );
    await waitFor(() => expect(titulosDa('Concluído')).toContain(T_HOJE));
    expect(titulosDa('A fazer')).toHaveLength(3);

    // Dentro da lista: o último sobe e depois desce.
    const emRevisao = titulosDa('Em revisão') as string[];
    const [primeiro, ultimo] = emRevisao as [string, string];
    expect(
      within(cartao(primeiro)).getByRole('button', { name: 'Mover para cima' }),
    ).toBeDisabled();
    await usuario.click(within(cartao(ultimo)).getByRole('button', { name: 'Mover para cima' }));
    await waitFor(() => expect(titulosDa('Em revisão')).toEqual([ultimo, primeiro]));
    await usuario.click(within(cartao(ultimo)).getByRole('button', { name: 'Mover para baixo' }));
    await waitFor(() => expect(titulosDa('Em revisão')).toEqual(emRevisao));
  });

  it('as setas ficam desabilitadas nas pontas', async () => {
    await carregada();
    const primeiro = cartao(titulosDa('A fazer')[0] as string);
    expect(
      within(primeiro).getByRole('button', { name: 'Mover para a lista anterior' }),
    ).toBeDisabled();
    const naUltima = cartao(titulosDa('Concluído')[0] as string);
    expect(
      within(naUltima).getByRole('button', { name: 'Mover para a próxima lista' }),
    ).toBeDisabled();
  });

  it('conclui e reabre o cartão, atualizando os KPIs', async () => {
    const { usuario } = await carregada();
    const concluir = within(cartao(T_ATRASADO)).getByRole('button', {
      name: `Concluir: ${T_ATRASADO}`,
    });
    expect(concluir).toHaveAttribute('aria-pressed', 'false');
    await usuario.click(concluir);

    await waitFor(() => expect(cartao(T_ATRASADO)).toHaveClass('feito'));
    expect(within(kpi('Concluídas')).getByText('3')).toBeInTheDocument();
    expect(within(kpi('Em aberto')).getByText('7')).toBeInTheDocument();
    expect(within(kpi('Atrasadas')).getByText('1')).toBeInTheDocument();
    expect(within(cartao(T_ATRASADO)).queryByText(/Atrasado ·/)).toBeNull();

    await usuario.click(
      within(cartao(T_ATRASADO)).getByRole('button', { name: `Reabrir: ${T_ATRASADO}` }),
    );
    await waitFor(() => expect(cartao(T_ATRASADO)).not.toHaveClass('feito'));
    expect(within(kpi('Atrasadas')).getByText('2')).toBeInTheDocument();
  });

  it('arquiva o cartão: some do quadro e dos números', async () => {
    const { usuario } = await carregada();
    await usuario.click(
      within(cartao(T_HOJE)).getByRole('button', { name: `Arquivar cartão: ${T_HOJE}` }),
    );
    await waitFor(() => expect(screen.queryByRole('button', { name: T_HOJE })).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Cartão arquivado');
    expect(within(kpi('Demandas')).getByText('9')).toBeInTheDocument();
    expect((await listarCartoes()).some((c) => c.titulo === T_HOJE)).toBe(false);
  });

  it('exclui o cartão só no segundo toque; sair do botão desarma', async () => {
    const { usuario } = await carregada();
    const excluir = () =>
      within(cartao(T_HOJE)).getByRole('button', {
        name: new RegExp(`^(Excluir cartão|Confirmar exclusão do cartão): ${T_HOJE}$`),
      });

    await usuario.click(excluir());
    expect(excluir()).toHaveAccessibleName(`Confirmar exclusão do cartão: ${T_HOJE}`);
    expect(screen.getByRole('button', { name: T_HOJE })).toBeInTheDocument();

    // O foco sai do botão: volta ao estado normal.
    await usuario.click(screen.getByRole('searchbox', { name: 'Filtrar cartões' }));
    expect(excluir()).toHaveAccessibleName(`Excluir cartão: ${T_HOJE}`);

    await usuario.click(excluir());
    await usuario.click(excluir());
    await waitFor(() => expect(screen.queryByRole('button', { name: T_HOJE })).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Cartão excluído');
    expect(within(kpi('Demandas')).getByText('9')).toBeInTheDocument();
    expect((await listarCartoes()).some((c) => c.titulo === T_HOJE)).toBe(false);
  });

  it('chama onAbrir ao clicar no título (ponto de extensão do modal)', async () => {
    const usuario = userEvent.setup();
    const quadro = (await listarQuadros())[0] as Quadro;
    const listas: Lista[] = await listarListas(quadro.id);
    const c = (await listarCartoes(quadro.id))[0] as Demanda;
    const onAbrir = vi.fn();
    render(
      <CartaoKanban
        cartao={c}
        quadro={quadro}
        listas={listas}
        indiceNaLista={0}
        totalNaLista={1}
        onAbrir={onAbrir}
        onAlternar={vi.fn()}
        onMoverParaLista={vi.fn()}
        onMoverNaLista={vi.fn()}
        onArquivar={vi.fn()}
        onExcluir={vi.fn()}
      />,
    );
    await usuario.click(screen.getByRole('button', { name: c.titulo }));
    expect(onAbrir).toHaveBeenCalledWith(c.id);
  });
});

describe('Demandas: listas', () => {
  it('cria uma lista no fim do quadro', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Adicionar outra lista' }));
    const campo = screen.getByLabelText('Nome da nova lista');
    expect(campo).toHaveFocus();
    await usuario.type(campo, 'Backlog');
    await usuario.click(screen.getByRole('button', { name: 'Adicionar lista' }));

    await screen.findByRole('region', { name: 'Backlog' });
    expect(nomesDasListas()).toEqual([...NOMES_LISTAS, 'Backlog']);
    expect(screen.queryByLabelText('Nome da nova lista')).toBeNull();
    expect(screen.getByRole('button', { name: 'Adicionar outra lista' })).toBeInTheDocument();
  });

  it('cancela a criação de lista com Esc e o botão volta', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Adicionar outra lista' }));
    await usuario.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Adicionar outra lista' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Nome da nova lista')).toBeNull();
  });

  it('renomeia a lista ao sair do campo e persiste', async () => {
    const { usuario, unmount } = await carregada();
    const campo = within(lista('A fazer')).getByLabelText('Nome da lista');
    await usuario.clear(campo);
    await usuario.type(campo, 'Pendentes{Enter}');
    await screen.findByRole('region', { name: 'Pendentes' });
    expect(titulosDa('Pendentes')).toHaveLength(4);

    unmount();
    await carregada();
    expect(screen.getByRole('region', { name: 'Pendentes' })).toBeInTheDocument();
  });

  it('Esc desfaz a edição do nome e nome vazio mantém o anterior', async () => {
    const { usuario } = await carregada();
    const campo = within(lista('A fazer')).getByLabelText('Nome da lista');
    await usuario.clear(campo);
    await usuario.type(campo, 'Outro{Escape}');
    expect(within(lista('A fazer')).getByLabelText('Nome da lista')).toHaveValue('A fazer');

    await usuario.clear(campo);
    await usuario.tab();
    expect(within(lista('A fazer')).getByLabelText('Nome da lista')).toHaveValue('A fazer');
  });

  it('arquiva a lista depois de confirmar; Cancelar mantém', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Arquivar lista Em revisão' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Arquivar lista?' });
    expect(dialogo).toHaveTextContent('Os cartões dela somem do quadro.');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('region', { name: 'Em revisão' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Arquivar lista Em revisão' }));
    await usuario.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Arquivar' }),
    );
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Em revisão' })).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Lista arquivada');
    // Os cartões da lista arquivada saem dos números.
    expect(within(kpi('Demandas')).getByText('8')).toBeInTheDocument();
  });
});

describe('Demandas: quadros', () => {
  async function criarQuadroPelaTela(usuario: ReturnType<typeof userEvent.setup>, nome: string) {
    await usuario.click(screen.getByRole('button', { name: 'Novo quadro' }));
    await usuario.type(screen.getByRole('textbox', { name: 'Nome do novo quadro' }), nome);
    await usuario.click(screen.getByRole('button', { name: 'Criar' }));
    await screen.findByRole('option', { name: nome });
  }

  it('cria um quadro, com as 4 listas padrão, e passa a mostrá-lo', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Novo quadro' }));
    const campo = screen.getByRole('textbox', { name: 'Nome do novo quadro' });
    expect(campo).toHaveFocus();
    await usuario.type(campo, 'Projeto Alfa');
    await usuario.click(screen.getByRole('button', { name: 'Criar' }));

    const opcao = await screen.findByRole('option', { name: 'Projeto Alfa' });
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Escolher quadro' })).toHaveValue(
        opcao.getAttribute('value'),
      ),
    );
    expect(screen.queryByRole('textbox', { name: 'Nome do novo quadro' })).toBeNull();
    expect(nomesDasListas()).toEqual(NOMES_LISTAS);
    expect(titulosDa('A fazer')).toHaveLength(0);
    expect(within(kpi('Demandas')).getByText('0')).toBeInTheDocument();
    expect(within(kpi('Concluídas')).queryByText(/% do total/)).toBeNull();
    expect(within(kpi('Atrasadas')).getByText('0')).toBeInTheDocument();
  });

  it('nome curto de quadro mostra o erro do serviço e mantém o formulário', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Novo quadro' }));
    await usuario.type(screen.getByRole('textbox', { name: 'Nome do novo quadro' }), 'A');
    await usuario.click(screen.getByRole('button', { name: 'Criar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Dê um nome ao quadro');
    expect(screen.getByRole('textbox', { name: 'Nome do novo quadro' })).toBeInTheDocument();
    expect(await listarQuadros()).toHaveLength(1);
  });

  it('renomeia o quadro e persiste; Cancelar fecha o formulário', async () => {
    const { usuario, unmount } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Renomear' }));
    const campo = screen.getByRole('textbox', { name: 'Novo nome do quadro' });
    expect(campo).toHaveValue('Demandas do time (exemplo)');
    await usuario.clear(campo);
    await usuario.type(campo, 'Time Sul');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));
    await screen.findByRole('option', { name: 'Time Sul' });
    expect(screen.queryByRole('textbox', { name: 'Novo nome do quadro' })).toBeNull();

    unmount();
    const { usuario: outro } = await carregada();
    expect(screen.getByRole('option', { name: 'Time Sul' })).toBeInTheDocument();

    await outro.click(screen.getByRole('button', { name: 'Renomear' }));
    await outro.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('textbox', { name: 'Novo nome do quadro' })).toBeNull();
  });

  it('troca de quadro pelo seletor e limpa os filtros de etiqueta e membro', async () => {
    const { usuario } = await carregada();
    await criarQuadroPelaTela(usuario, 'Segundo');

    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Escolher quadro' }),
      'Demandas do time (exemplo)',
    );
    await waitFor(() => expect(titulosDa('A fazer')).toHaveLength(4));
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por etiqueta' }),
      'Alta',
    );
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Escolher quadro' }),
      'Segundo',
    );
    await waitFor(() => expect(titulosDa('A fazer')).toHaveLength(0));
    expect(screen.getByRole('combobox', { name: 'Filtrar por etiqueta' })).toHaveValue('');
  });

  it('arquiva o quadro depois de confirmar e mostra o próximo', async () => {
    const { usuario } = await carregada();
    await criarQuadroPelaTela(usuario, 'Extra');

    await usuario.click(screen.getByRole('button', { name: 'Arquivar' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Arquivar quadro?' });
    expect(dialogo).toHaveTextContent('Listas e cartões somem da tela.');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Arquivar' }));

    await waitFor(() => expect(screen.queryByRole('option', { name: 'Extra' })).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Quadro arquivado');
    expect(titulosDa('A fazer')).toHaveLength(4);
    expect((await listarQuadros()).map((q) => q.nome)).toEqual(['Demandas do time (exemplo)']);
  });

  it('exclui o quadro depois de confirmar, e o último leva ao estado vazio', async () => {
    const { usuario } = await carregada();
    await usuario.click(screen.getByRole('button', { name: 'Excluir' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Excluir quadro?' });
    expect(dialogo).toHaveTextContent('TODAS as listas e cartões');
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await usuario.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('region', { name: 'A fazer' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Excluir' }));
    await usuario.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Excluir quadro' }),
    );
    await screen.findByText('Nenhum quadro ainda');
    expect(screen.getByRole('status')).toHaveTextContent('Quadro excluído');
    expect(await listarCartoes()).toHaveLength(0);
  });
});

describe('Demandas: estado vazio (sem quadros)', () => {
  it('mostra a explicação e cria o primeiro quadro', async () => {
    window.localStorage.setItem('zamp.quadros.v1', '[]');
    window.localStorage.setItem('zamp.listas.v1', '[]');
    window.localStorage.setItem('zamp.demandas.v1', '[]');
    const { usuario } = await carregada();

    expect(screen.getByText('Nenhum quadro ainda')).toBeInTheDocument();
    expect(screen.getByText(/Um quadro agrupa as demandas em listas/)).toBeInTheDocument();
    expect(
      screen.getByText(/No modo demonstração, tudo fica só neste navegador\./),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByText('Demandas', { selector: '.rd-kt small' })).toBeNull();

    const campo = screen.getByRole('textbox', { name: 'Nome do novo quadro' });
    expect(campo).toHaveAttribute('placeholder', 'Nome do quadro (ex.: Demandas do time)');
    await usuario.type(campo, 'Primeiro');
    await usuario.click(screen.getByRole('button', { name: 'Criar quadro' }));

    await screen.findByRole('combobox', { name: 'Escolher quadro' });
    expect(screen.getByRole('region', { name: 'A fazer' })).toBeInTheDocument();
    expect(screen.queryByText('Nenhum quadro ainda')).toBeNull();
  });
});

describe('Demandas: filtros', () => {
  it('filtra por texto (título e descrição), mostra N/total e restaura ao limpar', async () => {
    const { usuario } = await carregada();
    const busca = screen.getByRole('searchbox', { name: 'Filtrar cartões' });
    await usuario.type(busca, 'CHAMADO');
    expect(titulosDa('A fazer')).toEqual(['Documentar o fluxo de abertura de chamados']);
    expect(within(lista('A fazer')).getByText('1/4')).toBeInTheDocument();
    expect(titulosDa('Em andamento')).toEqual(['Acompanhar o chamado de rede da loja piloto']);
    expect(titulosDa('Em revisão')).toHaveLength(0);
    // Os KPIs não mudam com o filtro.
    expect(within(kpi('Demandas')).getByText('10')).toBeInTheDocument();

    await usuario.clear(busca);
    expect(titulosDa('A fazer')).toHaveLength(4);
    expect(within(lista('A fazer')).getByText('4')).toBeInTheDocument();
  });

  it('filtra por etiqueta', async () => {
    const { usuario } = await carregada();
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por etiqueta' }),
      'Urgente',
    );
    expect(titulosDa('A fazer')).toEqual([T_HOJE]);
    expect(titulosDa('Em andamento')).toEqual(['Acompanhar o chamado de rede da loja piloto']);
    expect(titulosDa('Concluído')).toHaveLength(0);
  });

  it('filtra por membro e por "Sem membro"', async () => {
    const { usuario } = await carregada();
    const membro = screen.getByRole('combobox', { name: 'Filtrar por membro' });
    expect(
      within(membro)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual([
      'Todos os membros',
      'Sem membro',
      'Ana Exemplo',
      'Bruno Exemplo',
      'Eu',
      'exemplo@exemplo.com',
    ]);
    await usuario.selectOptions(membro, 'Ana Exemplo');
    expect(titulosDa('A fazer')).toEqual(['Conferir as bandeiras habilitadas no cartão']);
    expect(titulosDa('Concluído')).toEqual(['Organizar a reunião de alinhamento do time']);

    await usuario.selectOptions(membro, 'Sem membro');
    expect(NOMES_LISTAS.flatMap(titulosDa)).toHaveLength(0);
  });
});

describe('Demandas: KPIs como filtro de situação', () => {
  const botaoKpi = (titulo: string) => kpi(titulo).closest('button') as HTMLButtonElement;
  const todos = () => NOMES_LISTAS.flatMap(titulosDa);

  it('os KPIs são botões; Demandas não tem aria-pressed (só os 3 filtros reais)', async () => {
    await carregada();
    expect(botaoKpi('Demandas')).not.toHaveAttribute('aria-pressed');
    for (const t of ['Concluídas', 'Em aberto', 'Atrasadas']) {
      expect(botaoKpi(t)).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('Atrasadas mostra só os atrasados; clicar de novo desfaz; números não mudam', async () => {
    const { usuario } = await carregada();
    await usuario.click(botaoKpi('Atrasadas'));
    expect(todos().sort()).toEqual(['Acompanhar o chamado de rede da loja piloto', T_ATRASADO]);
    expect(botaoKpi('Atrasadas')).toHaveAttribute('aria-pressed', 'true');
    expect(botaoKpi('Demandas')).not.toHaveAttribute('aria-pressed');
    expect(within(kpi('Demandas')).getByText('10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Situação: Atrasadas/ })).toBeInTheDocument();
    expect(screen.getByText('Situação: Atrasadas. 2 cartões.')).toBeInTheDocument();

    await usuario.click(botaoKpi('Atrasadas'));
    expect(todos()).toHaveLength(10);
    expect(botaoKpi('Atrasadas')).toHaveAttribute('aria-pressed', 'false');
    expect(botaoKpi('Demandas')).not.toHaveAttribute('aria-pressed');
    expect(screen.queryByRole('button', { name: /Situação:/ })).toBeNull();
  });

  it('Concluídas e Em aberto separam os cartões; Demandas limpa o filtro', async () => {
    const { usuario } = await carregada();
    await usuario.click(botaoKpi('Concluídas'));
    expect(todos()).toHaveLength(2);
    expect(todos()).toContain(T_CONCLUIDO);
    await usuario.click(botaoKpi('Em aberto'));
    expect(todos()).toHaveLength(8);
    expect(todos()).not.toContain(T_CONCLUIDO);
    expect(botaoKpi('Concluídas')).toHaveAttribute('aria-pressed', 'false');
    await usuario.click(botaoKpi('Demandas'));
    expect(todos()).toHaveLength(10);
  });

  it('combina com etiqueta e busca, e o chip remove só o filtro de situação', async () => {
    const { usuario } = await carregada();
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por etiqueta' }),
      'Urgente',
    );
    expect(todos()).toHaveLength(2);
    await usuario.click(botaoKpi('Atrasadas'));
    expect(todos()).toEqual(['Acompanhar o chamado de rede da loja piloto']);
    await usuario.type(screen.getByRole('searchbox', { name: 'Filtrar cartões' }), 'inexistente');
    expect(todos()).toHaveLength(0);
    expect(screen.getByText('Nenhum cartão atrasado neste filtro.')).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: /Situação: Atrasadas/ }));
    expect(screen.getByRole('combobox', { name: 'Filtrar por etiqueta' })).not.toHaveValue('');
    expect(botaoKpi('Demandas')).not.toHaveAttribute('aria-pressed');
  });

  it('sem resultado mostra a mensagem vazia e "Remover situação" restaura o quadro', async () => {
    const { usuario } = await carregada();
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por membro' }),
      'Sem membro',
    );
    await usuario.click(botaoKpi('Atrasadas'));
    expect(screen.getByText('Nenhum cartão atrasado neste filtro.')).toBeInTheDocument();
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por membro' }),
      'Todos os membros',
    );
    expect(todos()).toHaveLength(2);
    expect(screen.queryByText(/Nenhum cartão atrasado/)).toBeNull();
    // Sem atrasados: conclui os dois e o vazio aparece só com a situação.
    await usuario.click(botaoKpi('Concluídas'));
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Filtrar por etiqueta' }),
      'Urgente',
    );
    expect(screen.getByText('Nenhum cartão concluído neste filtro.')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Remover situação' }));
    expect(screen.queryByText(/Nenhum cartão concluído/)).toBeNull();
    expect(botaoKpi('Demandas')).not.toHaveAttribute('aria-pressed');
  });

  it('vale em Minhas tarefas e no Calendário e anuncia o resultado', async () => {
    const { usuario } = await carregada('/demandas?vista=minhas');
    await usuario.click(botaoKpi('Atrasadas'));
    expect(screen.getByRole('region', { name: 'Atrasados' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Hoje' })).toBeNull();
    expect(screen.getByText('Situação: Atrasadas. 2 cartões.')).toBeInTheDocument();
    await usuario.click(botaoKpi('Concluídas'));
    expect(screen.getByRole('region', { name: 'Concluídos' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Atrasados' })).toBeNull();
  });
});
