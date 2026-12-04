/**
 * Testes das visões Minhas tarefas e Calendário da tela Demandas.
 * Serviço real sobre o localStorage do jsdom (limpo a cada teste) e data fixa 04/12/2026
 * (sexta-feira). Cartões da carga inicial (prazo; membros):
 *  - Atualizar o cadastro... 01/12 (Eu), Acompanhar o chamado... 03/12 (Eu, Bruno): atrasados
 *  - Solicitar usuário... 04/12 (Eu): hoje; Preparar o relatório... 06/12 (Eu): próximos 7 dias
 *  - Conferir as bandeiras... 09/12 (Ana); Revisar o checklist... 14/12 (outro e-mail)
 *  - Validar a planilha... 24/12 (Eu): depois; Documentar o fluxo... sem prazo (Eu)
 *  - Publicar o guia... 28/11, concluído (Eu); Organizar a reunião... sem prazo, concluído (Ana)
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import Demandas from './Demandas.tsx';
import {
  arquivarCartao,
  atribuirAMim,
  criarCartao,
  criarQuadro,
  listarCartoes,
  listarListas,
  removerResponsavel,
} from '../../servicos/demandas-servico.ts';

const T_ATRASADO_1 = 'Atualizar o cadastro das lojas da regional Sul';
const T_ATRASADO_2 = 'Acompanhar o chamado de rede da loja piloto';
const T_HOJE = 'Solicitar usuário para uma loja nova';
const T_SEMANA = 'Preparar o relatório mensal de implantações';
const T_DEPOIS = 'Validar a planilha de equipamentos';
const T_SEM_PRAZO = 'Documentar o fluxo de abertura de chamados';
const T_CONCLUIDO = 'Publicar o guia de boas práticas';
const T_DA_ANA = 'Conferir as bandeiras habilitadas no cartão';

function renderizar(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/demandas" element={<Demandas />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function carregada(rota: string) {
  const usuario = userEvent.setup();
  const tela = renderizar(rota);
  await screen.findByRole('heading', { level: 1, name: 'Demandas' });
  await waitFor(() => expect(screen.queryByText('Carregando demandas…')).toBeNull());
  return { usuario, ...tela };
}

const grupo = (nome: string) => screen.getByRole('region', { name: nome });
const titulosDoGrupo = (nome: string) =>
  within(grupo(nome))
    .getAllByRole('listitem')
    .map((li) => li.querySelector('.dm-t')?.textContent);
const dia = (n: number, mes = 'dezembro') =>
  screen.getByRole('button', { name: new RegExp(`^dia ${n} de ${mes},`) });
const kpi = (titulo: string) =>
  screen.getByText(titulo, { selector: '.rd-kt small' }).closest('.rd-kt') as HTMLElement;

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Minhas tarefas', () => {
  it('agrupa por prazo com contagens, ordem por data e dados do cartão', async () => {
    await carregada('/demandas?vista=minhas');
    expect(screen.getByText(/Cartões de todos os quadros atribuídos a/)).toHaveTextContent(
      'atribuídos a Eu.',
    );

    const nomes = screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'));
    expect(nomes).toEqual([
      'Atrasados',
      'Hoje',
      'Próximos 7 dias',
      'Depois',
      'Sem prazo',
      'Concluídos',
    ]);
    expect(titulosDoGrupo('Atrasados')).toEqual([T_ATRASADO_1, T_ATRASADO_2]);
    expect(titulosDoGrupo('Hoje')).toEqual([T_HOJE]);
    expect(titulosDoGrupo('Próximos 7 dias')).toEqual([T_SEMANA]);
    expect(titulosDoGrupo('Depois')).toEqual([T_DEPOIS]);
    expect(titulosDoGrupo('Sem prazo')).toEqual([T_SEM_PRAZO]);
    expect(titulosDoGrupo('Concluídos')).toEqual([T_CONCLUIDO]);
    expect(screen.queryByText(T_DA_ANA)).toBeNull();

    expect(grupo('Atrasados').querySelector('h2 .mono3')).toHaveTextContent('2');
    expect(grupo('Atrasados')).toHaveClass('late');
    expect(grupo('Hoje')).not.toHaveClass('late');

    const linha = within(grupo('Atrasados')).getAllByRole('listitem')[0] as HTMLElement;
    expect(linha).toHaveClass('dm-row', 'late');
    expect(within(linha).getByText('Atrasado · 01/12/2026')).toHaveClass('dm-prazo', 'late');
    expect(within(linha).getByText('Demandas do time (exemplo) › A fazer')).toHaveClass('cap3');
    expect(within(linha).getByText('Alta')).toHaveClass('dm-etq');
    expect(within(grupo('Hoje')).getByText('04/12/2026')).toHaveClass('soon');
    expect(within(grupo('Concluídos')).getByText('28/11/2026')).toHaveClass('ok');
    expect(screen.getByRole('tab', { name: 'Minhas tarefas' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('conclui e reabre, atualizando grupos, KPIs e o armazenamento; o foco fica no botão', async () => {
    const { usuario, unmount } = await carregada('/demandas?vista=minhas');
    expect(within(kpi('Concluídas')).getByText('2')).toBeInTheDocument();

    await usuario.click(within(grupo('Hoje')).getByRole('button', { name: `Concluir: ${T_HOJE}` }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Hoje' })).toBeNull());
    expect(titulosDoGrupo('Concluídos')).toEqual(expect.arrayContaining([T_HOJE, T_CONCLUIDO]));
    expect(within(kpi('Concluídas')).getByText('3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Reabrir: ${T_HOJE}` })).toHaveFocus();
    expect((await listarCartoes()).find((c) => c.titulo === T_HOJE)?.concluida).toBe(true);

    // Persiste ao recarregar.
    unmount();
    const { usuario: u2 } = await carregada('/demandas?vista=minhas');
    expect(screen.queryByRole('region', { name: 'Hoje' })).toBeNull();
    expect(titulosDoGrupo('Concluídos')).toContain(T_HOJE);

    await u2.click(screen.getByRole('button', { name: `Reabrir: ${T_HOJE}` }));
    await waitFor(() => expect(titulosDoGrupo('Hoje')).toEqual([T_HOJE]));
    expect(screen.getByRole('button', { name: `Concluir: ${T_HOJE}` })).toHaveFocus();
    expect(within(kpi('Concluídas')).getByText('2')).toBeInTheDocument();
  });

  it('abre o cartão no modal, devolve o foco ao título e a visão atualiza ao vivo', async () => {
    const { usuario } = await carregada('/demandas?vista=minhas');
    const titulo = screen.getByRole('button', { name: T_SEMANA });
    await usuario.click(titulo);
    const modal = screen.getByRole('dialog', { name: `Cartão: ${T_SEMANA}` });

    // Prazo para a semana seguinte: sai de "Próximos 7 dias" para "Depois", atrás do modal.
    fireEvent.change(within(modal).getByLabelText('Prazo'), { target: { value: '2026-12-30' } });
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Depois', hidden: true })).getAllByRole(
          'listitem',
          { hidden: true },
        ),
      ).toHaveLength(2),
    );
    expect(screen.queryByRole('region', { name: 'Próximos 7 dias', hidden: true })).toBeNull();

    await usuario.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('button', { name: T_SEMANA })).toHaveFocus();
    expect((await listarCartoes()).find((c) => c.titulo === T_SEMANA)?.prazo).toBe('2026-12-30');
  });

  it('filtra por texto e mostra o vazio "neste filtro"; sem filtro, o vazio simples', async () => {
    const { usuario } = await carregada('/demandas?vista=minhas');
    await usuario.type(screen.getByRole('searchbox', { name: 'Filtrar cartões' }), 'chamado');
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual([
      'Atrasados',
      'Sem prazo',
    ]);
    expect(titulosDoGrupo('Atrasados')).toEqual([T_ATRASADO_2]);
    // KPIs não mudam com o filtro.
    expect(within(kpi('Demandas')).getByText('10')).toBeInTheDocument();

    await usuario.type(screen.getByRole('searchbox', { name: 'Filtrar cartões' }), ' zzz');
    expect(screen.queryAllByRole('region')).toHaveLength(0);
    expect(screen.getByText('Nada atribuído a você neste filtro.')).toHaveClass('empty4');
  });

  it('sem cartões meus mostra "Nada atribuído a você."', async () => {
    for (const c of await listarCartoes()) {
      if (c.responsaveis.includes('Eu')) await removerResponsavel(c.id, 'Eu');
    }
    await carregada('/demandas?vista=minhas');
    expect(screen.getByText('Nada atribuído a você.')).toHaveClass('empty4');
    expect(screen.queryAllByRole('region')).toHaveLength(0);
  });

  it('inclui cartões de outros quadros e deixa de fora os arquivados', async () => {
    const quadro = await criarQuadro('Quadro de apoio');
    const listaId = (await listarListas(quadro.id))[0]?.id ?? '';
    const outro = await criarCartao(listaId, 'Cartão do outro quadro');
    await atribuirAMim(outro.id);
    const arquivado = await criarCartao(listaId, 'Cartão arquivado do outro quadro');
    await atribuirAMim(arquivado.id);
    await arquivarCartao(arquivado.id);

    const { usuario } = await carregada('/demandas?vista=minhas');
    expect(titulosDoGrupo('Sem prazo')).toHaveLength(2);
    expect(titulosDoGrupo('Sem prazo')).toEqual(
      expect.arrayContaining([T_SEM_PRAZO, 'Cartão do outro quadro']),
    );
    expect(screen.queryByText('Cartão arquivado do outro quadro')).toBeNull();
    const linha = screen.getByRole('button', { name: 'Cartão do outro quadro' }).closest('li');
    expect(within(linha as HTMLElement).getByText('Quadro de apoio › A fazer')).toBeInTheDocument();

    // O modal abre mesmo com o quadro atual diferente do cartão.
    await usuario.click(screen.getByRole('button', { name: 'Cartão do outro quadro' }));
    expect(screen.getByRole('dialog', { name: 'Cartão: Cartão do outro quadro' })).toBeTruthy();
  });
});

describe('Calendário', () => {
  it('mostra o mês de hoje, contagens, destaque de hoje e dia selecionado', async () => {
    await carregada('/demandas?vista=calendario');
    expect(screen.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeInTheDocument();
    const grade = screen.getByRole('group', { name: 'Calendário de prazos' });
    // 2 vazios (1/12/2026 é terça) + 31 dias.
    expect(grade.querySelectorAll('.dm-cel.vazia')).toHaveLength(2);
    expect(grade.querySelectorAll('button.dm-cel')).toHaveLength(31);
    expect(within(grade).getAllByText(/^[DSTQ]$/)).toHaveLength(7);

    expect(dia(4)).toHaveAttribute('aria-label', 'dia 4 de dezembro, 1 cartão');
    expect(dia(5)).toHaveAttribute('aria-label', 'dia 5 de dezembro, nenhum cartão');
    expect(dia(4)).toHaveAttribute('aria-current', 'date');
    expect(dia(4)).toHaveClass('hoje', 'sel');
    expect(dia(4)).toHaveAttribute('aria-pressed', 'true');
    expect(dia(5)).not.toHaveAttribute('aria-current');
    expect(grade.querySelectorAll('[aria-current="date"]')).toHaveLength(1);

    // Contagem vermelha só em dia com atrasado.
    expect(dia(1).querySelector('.dm-ct')).toHaveClass('late');
    expect(dia(1).querySelector('.dm-ct')).toHaveTextContent('1');
    expect(dia(9).querySelector('.dm-ct')).not.toHaveClass('late');
    expect(dia(5).querySelector('.dm-ct')).toBeNull();

    const lista = screen.getByRole('region', { name: 'Cartões do dia 04/12/2026' });
    expect(within(lista).getByRole('heading', { level: 2 })).toHaveTextContent('04/12/2026 1');
    expect(within(lista).getByRole('button', { name: T_HOJE })).toBeInTheDocument();
    expect(
      screen.getByText('1 cartão(ões) em aberto sem prazo não aparecem no calendário.'),
    ).toBeInTheDocument();
  });

  it('inclui cartões de todos os quadros, mesmo de outros responsáveis e concluídos', async () => {
    await carregada('/demandas?vista=calendario');
    expect(dia(9)).toHaveAttribute('aria-label', 'dia 9 de dezembro, 1 cartão');
    expect(dia(14)).toHaveAttribute('aria-label', 'dia 14 de dezembro, 1 cartão');
    expect(dia(28, 'dezembro')).toHaveAttribute('aria-label', 'dia 28 de dezembro, nenhum cartão');
  });

  it('clicar num dia mostra a lista dele e o estado vazio', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.click(dia(9));
    expect(dia(9)).toHaveClass('sel');
    expect(dia(4)).not.toHaveClass('sel');
    expect(dia(9)).toHaveAttribute('aria-pressed', 'true');
    const lista = screen.getByRole('region', { name: 'Cartões do dia 09/12/2026' });
    expect(within(lista).getByText(T_DA_ANA)).toBeInTheDocument();
    expect(within(lista).getByText('Demandas do time (exemplo) › A fazer')).toBeInTheDocument();

    await usuario.click(dia(5));
    const vazia = screen.getByRole('region', { name: 'Cartões do dia 05/12/2026' });
    expect(within(vazia).getByText('Nenhum prazo neste dia.')).toBeInTheDocument();
    expect(within(vazia).queryByRole('list')).toBeNull();
  });

  it('navega por mês, volta com "Hoje" e escolhe o dia 1 fora do mês de hoje', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.click(dia(9));

    await usuario.click(screen.getByRole('button', { name: 'Próximo mês' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeInTheDocument();
    // 1/1/2027 é sexta: 5 vazios.
    expect(
      screen.getByRole('group', { name: 'Calendário de prazos' }).querySelectorAll('.dm-cel.vazia'),
    ).toHaveLength(5);
    expect(dia(1, 'janeiro')).toHaveClass('sel');
    expect(dia(1, 'janeiro')).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('region', { name: 'Cartões do dia 01/01/2027' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Mês anterior' }));
    await usuario.click(screen.getByRole('button', { name: 'Mês anterior' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Novembro de 2026' })).toBeInTheDocument();
    expect(dia(28, 'novembro')).toHaveAttribute('aria-label', 'dia 28 de novembro, 1 cartão');
    expect(dia(1, 'novembro')).toHaveClass('sel');
    expect(
      screen.queryByRole('button', { name: /^dia 4 de novembro.*/ })?.hasAttribute('aria-current'),
    ).toBe(false);

    await usuario.click(screen.getByRole('button', { name: 'Hoje' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeInTheDocument();
    expect(dia(4)).toHaveClass('sel', 'hoje');
    expect(screen.getByRole('region', { name: 'Cartões do dia 04/12/2026' })).toBeInTheDocument();
  });

  it('teclado: um dia na ordem do Tab, setas movem o dia e PageDown troca o mês', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    const grade = screen.getByRole('group', { name: 'Calendário de prazos' });
    expect(grade.querySelectorAll('button.dm-cel[tabindex="0"]')).toHaveLength(1);
    expect(dia(4)).toHaveAttribute('tabindex', '0');

    dia(4).focus();
    await usuario.keyboard('{ArrowRight}');
    expect(dia(5)).toHaveFocus();
    expect(dia(5)).toHaveClass('sel');
    await usuario.keyboard('{ArrowDown}');
    expect(dia(12)).toHaveFocus();
    await usuario.keyboard('{ArrowLeft}{ArrowUp}');
    expect(dia(4)).toHaveFocus();

    await usuario.keyboard('{PageDown}');
    expect(screen.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeInTheDocument();
    expect(dia(4, 'janeiro')).toHaveFocus();
    await usuario.keyboard('{ArrowLeft}'.repeat(4));
    expect(screen.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeInTheDocument();
    expect(dia(31)).toHaveFocus();
  });

  it('abre o cartão do dia no modal e atualiza o calendário ao vivo ao mudar o prazo', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.click(screen.getByRole('button', { name: T_HOJE }));
    const modal = screen.getByRole('dialog', { name: `Cartão: ${T_HOJE}` });
    fireEvent.change(within(modal).getByLabelText('Prazo'), { target: { value: '2026-12-05' } });
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'dia 5 de dezembro, 1 cartão', hidden: true }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('button', { name: 'dia 4 de dezembro, nenhum cartão', hidden: true }),
    ).toBeInTheDocument();

    await usuario.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('Nenhum prazo neste dia.')).toBeInTheDocument();
  });

  it('conclui pelo botão da linha do dia; o cartão concluído continua no dia', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.click(screen.getByRole('button', { name: `Concluir: ${T_HOJE}` }));
    const reabrir = await screen.findByRole('button', { name: `Reabrir: ${T_HOJE}` });
    expect(reabrir).toHaveFocus();
    expect(reabrir.closest('li')?.querySelector('.dm-prazo')).toHaveClass('ok');
    expect(dia(4)).toHaveAttribute('aria-label', 'dia 4 de dezembro, 1 cartão');
    expect(dia(4).querySelector('.dm-ct')).not.toHaveClass('late');
  });

  it('o filtro vale no calendário, mas o aviso de sem prazo conta todos os quadros', async () => {
    const { usuario } = await carregada('/demandas?vista=calendario');
    await usuario.type(screen.getByRole('searchbox', { name: 'Filtrar cartões' }), 'chamado');
    expect(dia(3)).toHaveAttribute('aria-label', 'dia 3 de dezembro, 1 cartão');
    expect(dia(4)).toHaveAttribute('aria-label', 'dia 4 de dezembro, nenhum cartão');
    expect(
      screen.getByText('1 cartão(ões) em aberto sem prazo não aparecem no calendário.'),
    ).toBeInTheDocument();
  });

  it('sem cartões sem prazo, o aviso não aparece', async () => {
    for (const c of await listarCartoes()) {
      if (c.prazo === null && !c.concluida) await arquivarCartao(c.id);
    }
    await carregada('/demandas?vista=calendario');
    expect(screen.queryByText(/sem prazo não aparecem/)).toBeNull();
  });
});
