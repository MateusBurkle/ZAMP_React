import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAVE_LOJAS, CHAVE_PENDENCIAS } from '../../servicos/lojas-servico.ts';
import { somarDias } from '../../utilitarios/agenda-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { SecaoAlertas } from './SecaoAlertas.tsx';

const hoje = hojeISOLocal();
const gravar = (chave: string, v: unknown) => window.localStorage.setItem(chave, JSON.stringify(v));

const lojas = [
  { id: 'a', nome: 'Loja Alfa', uf: 'SP', cidade: 'Campinas', codigo: 'LJ-1', situacao: 'ativa' },
  { id: 'b', nome: 'Loja Beta', uf: 'RJ', cidade: 'Niterói', codigo: 'LJ-2', situacao: 'ativa' },
  { id: 'c', nome: 'Loja Gama', uf: 'CE', cidade: 'Sobral', codigo: 'LJ-3', situacao: 'ativa' },
];
const pend = (id: string, loja: string, prazo: string) => ({
  id,
  loja_id: loja,
  titulo: `Pendência ${id}`,
  categoria: 'outros',
  prazo,
  critica: false,
  concluida: false,
});

function Destino() {
  const l = useLocation();
  return (
    <p data-testid="destino">
      {l.pathname}
      {l.search} {JSON.stringify(l.state)}
    </p>
  );
}

function renderizar(inicial = '/mapa') {
  return render(
    <MemoryRouter initialEntries={[inicial]}>
      <Routes>
        <Route
          path="/mapa"
          element={
            <SecaoAlertas
              resumoLojas={({ abrirEstados }) => (
                <button type="button" onClick={abrirEstados}>
                  Abrir os 27 estados
                </button>
              )}
              painelLojas={({ uf }) => (
                <aside aria-label="Lojas de teste">Lojas de {uf || 'todos'}</aside>
              )}
            />
          }
        />
        <Route path="*" element={<Destino />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  gravar(CHAVE_LOJAS, lojas);
});

describe('SecaoAlertas', () => {
  beforeEach(() => {
    gravar(CHAVE_PENDENCIAS, [
      pend('p1', 'a', somarDias(hoje, -3)),
      pend('p2', 'b', somarDias(hoje, 1)),
    ]);
  });

  it('mostra os totais como filtro (aria-pressed) e a dica só com filtro ativo', async () => {
    const user = userEvent.setup();
    renderizar();
    const vencidos = await screen.findByRole('button', { name: /vencidos, 1/i });
    expect(vencidos).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText('Toque de novo para ver todos')).not.toBeInTheDocument();
    await user.click(vencidos);
    expect(screen.getByRole('button', { name: /Limpar filtro: vencidos/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Toque de novo para ver todos')).toBeInTheDocument();
    // Com filtro: só estados com vencidos e sem o link "Ver os 27 estados"
    const estados = screen.getByRole('list', { name: 'Estados' });
    expect(within(estados).getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText('Ver os 27 estados')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Limpar filtro: vencidos/i }));
    expect(screen.queryByText('Toque de novo para ver todos')).not.toBeInTheDocument();
  });

  it('estado sem alerta oferece o estado mais grave', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=CE');
    expect(await screen.findByText('Sem alertas neste estado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ver o estado mais grave: São Paulo/ }));
    expect(await screen.findByText('Pendência p1')).toBeInTheDocument();
  });

  it('o corpo do alerta leva ao destino com o retorno ao Mapa e aria-label', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=SP&nivel=vencido');
    const link = await screen.findByRole('link', {
      name: /^Abrir Implantações da Loja Alfa, pendência Pendência p1, vencida em /,
    });
    await user.click(link);
    const destino = await screen.findByTestId('destino');
    expect(destino).toHaveTextContent('/implantacoes?loja=a');
    expect(destino).toHaveTextContent('"voltarAoMapa":"/mapa?uf=SP&nivel=vencido"');
  });

  it('Espaço também abre o alerta', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=RJ');
    const link = await screen.findByRole('link', { name: /Pendência p2/ });
    link.focus();
    await user.keyboard(' ');
    await waitFor(() => expect(screen.getByTestId('destino')).toHaveTextContent('/implantacoes'));
  });
});

describe('SecaoAlertas sem alertas', () => {
  it('mostra "Nenhum alerta. Tudo em dia."', async () => {
    renderizar();
    expect(await screen.findByText('Nenhum alerta pendente')).toBeInTheDocument();
    expect(screen.getByText('nenhuma ação vencida')).toBeInTheDocument();
  });
});

describe('SecaoAlertas: nova disposição (5.7b)', () => {
  beforeEach(() => {
    gravar(CHAVE_PENDENCIAS, [
      pend('p1', 'a', somarDias(hoje, -3)),
      pend('p2', 'b', somarDias(hoje, 1)),
    ]);
  });

  it('tem um só mapa do Brasil, colorido pela gravidade, e entrega o estado à tela', async () => {
    renderizar('/mapa?uf=SP');
    const mapa = await screen.findByRole('group', { name: /Mapa do Brasil por estado/ });
    expect(screen.getAllByRole('group', { name: /Mapa do Brasil/ })).toHaveLength(1);
    expect(within(mapa).getByRole('button', { name: 'São Paulo: 1 alerta' })).toHaveClass(
      'mapa-brasil--grav-vencido',
    );
    expect(within(mapa).getByRole('button', { name: 'Rio de Janeiro: 1 alerta' })).toHaveClass(
      'mapa-brasil--grav-breve',
    );
    expect(within(mapa).getByRole('button', { name: 'Ceará: 0 alertas' })).toHaveClass(
      'mapa-brasil--grav-sem',
    );
    expect(screen.getByLabelText('Lojas de teste')).toHaveTextContent('Lojas de SP');
  });

  it('o item de alerta tem o ícone da fonte com nome (aria-label) e tooltip só com o mouse', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=SP');
    const icone = await screen.findByRole('img', { name: 'Pendência de implantação' });
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
    await user.hover(icone);
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveTextContent(
      'Pendência de implantação',
    );
    await user.unhover(icone);
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
  });

  it('a lista de alertas é plana (sem cabeçalho por loja) e a legenda traz os 4 ícones', async () => {
    renderizar('/mapa?uf=SP');
    await screen.findByText('Pendência p1');
    const legenda = screen.getByRole('list', { name: 'Legenda dos ícones' });
    expect(
      within(legenda)
        .getAllByRole('listitem')

        .map((li) => li.textContent),
    ).toEqual([
      'Pendência de implantação',
      'Item de checklist',
      'Agendamento a agendar',
      'Prazo calculado (regras de prazo)',
    ]);
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.getByText(/^Alertas: ações pendentes vencidas/)).toBeInTheDocument();
  });

  it('o KPI "Estados atendidos" abre a lista dos 27 estados e leva o foco a ela', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=SP');
    await screen.findByText('Pendência p1');
    expect(
      within(screen.getByRole('list', { name: 'Estados' })).getAllByRole('button'),
    ).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Abrir os 27 estados' }));
    const lista = screen.getByRole('list', { name: 'Estados' });
    expect(within(lista).getAllByRole('button')).toHaveLength(27);
    expect(lista).toHaveFocus();
  });

  it('sem estado na URL abre no estado mais grave; "todos" mostra o Brasil todo com a UF na linha', async () => {
    renderizar('/mapa');
    expect(await screen.findByText('Pendência p1')).toBeInTheDocument();
    expect(screen.getByLabelText('Lojas de teste')).toHaveTextContent('Lojas de SP');
  });

  it('o Brasil todo (uf=todos) lista os alertas com cidade/UF', async () => {
    renderizar('/mapa?uf=todos');
    expect(await screen.findByText(/Niterói\/RJ/)).toBeInTheDocument();
    expect(screen.getByText(/Campinas\/SP/)).toBeInTheDocument();
    expect(screen.getByLabelText('Lojas de teste')).toHaveTextContent('Lojas de todos');
  });
});

describe('SecaoAlertas no celular (até 1279px)', () => {
  beforeEach(() => {
    gravar(CHAVE_PENDENCIAS, [
      pend('p1', 'a', somarDias(hoje, -3)),
      pend('p2', 'b', somarDias(hoje, 1)),
    ]);
    vi.stubGlobal(
      'matchMedia',
      (consulta: string) =>
        ({
          matches: consulta.includes('max-width: 1279px'),
          media: consulta,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mostra o botão "Ver N alertas de <estado>" no lugar do painel inline e abre a tela cheia', async () => {
    const user = userEvent.setup();
    renderizar('/mapa?uf=SP');
    const botao = await screen.findByRole('button', { name: 'Ver 1 alerta de São Paulo' });
    expect(screen.queryByText('Pendência p1')).not.toBeInTheDocument();
    await user.click(botao);

    expect(await screen.findByRole('heading', { level: 2, name: 'Alertas' })).toBeInTheDocument();
    expect(screen.getByText('Pendência p1')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Mapa do Brasil/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar para estados e lojas' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Voltar ao Mapa' }));
    expect(await screen.findByRole('button', { name: 'Ver 1 alerta de São Paulo' })).toBeVisible();
  });

  it('a URL antiga (uf, nivel e painel) continua abrindo o painel com o filtro', async () => {
    renderizar('/mapa?uf=SP&nivel=vencido&painel=1');
    expect(await screen.findByText('Pendência p1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Limpar filtro: vencidos/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/^SP · São Paulo$/)).toBeInTheDocument();
  });
});
