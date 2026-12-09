import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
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
        <Route path="/mapa" element={<SecaoAlertas />} />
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
    expect(await screen.findByText('Nenhum alerta. Tudo em dia.')).toBeInTheDocument();
    expect(screen.getByText('nenhuma ação com prazo vencido')).toBeInTheDocument();
  });
});
