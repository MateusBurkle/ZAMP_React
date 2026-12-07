import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MapaSecao } from './MapaSecao.tsx';
import type { Loja } from '../../tipos/loja.ts';

function loja(id: string, uf: string): Loja {
  return {
    id,
    nome: `Loja ${id}`,
    uf,
    cidade: 'Cidade',
    codigo: id,
    situacao: 'implantacao',
    etapa: 'planejamento',
  };
}

const lojas: Loja[] = [
  loja('a', 'SP'),
  loja('b', 'SP'),
  loja('c', 'SP'),
  loja('d', 'RJ'),
  loja('e', 'RJ'),
  loja('f', 'MG'),
  loja('g', 'PR'),
  loja('h', 'BA'),
  loja('i', 'GO'),
];

describe('MapaSecao', () => {
  it('não tem mais alças de redimensionar nem "Restaurar tamanho"', () => {
    render(<MapaSecao lojas={lojas} uf="" onUfChange={vi.fn()} />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Restaurar tamanho' })).not.toBeInTheDocument();
  });

  it('mostra título, subtítulo e a legenda com 5 faixas no cabeçalho', () => {
    render(<MapaSecao lojas={lojas} uf="" onUfChange={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Mapa de implantações' })).toBeInTheDocument();
    expect(
      screen.getByText('Clique em um estado para filtrar a lista de lojas'),
    ).toBeInTheDocument();
    const legenda = screen.getByRole('group', { name: 'Legenda do mapa' });
    expect(legenda.querySelectorAll('.mapa-brasil__amostra')).toHaveLength(5);
  });

  it('ranking compacto: top 4, "+ N estados com 1 loja" e link para os 27 estados', () => {
    render(<MapaSecao lojas={lojas} uf="" onUfChange={vi.fn()} />);
    const itens = screen.getAllByRole('button', { name: /\(ranking,/ });
    expect(itens.map((b) => b.textContent)).toEqual(['SP3', 'RJ2', 'BA1', 'GO1']);
    expect(screen.getByText('+ 2 estados com 1 loja')).toBeInTheDocument();
    expect(screen.getByText('Ver os 27 estados →')).toBeInTheDocument();
    expect(screen.getByText('Principais estados')).toBeInTheDocument();
  });

  it('clicar no estado (mapa ou ranking) escolhe a UF e avisa a tela; clicar de novo limpa', async () => {
    const user = userEvent.setup();
    const onUfChange = vi.fn();
    const onIrParaLista = vi.fn();
    const { rerender } = render(
      <MapaSecao lojas={lojas} uf="" onUfChange={onUfChange} onIrParaLista={onIrParaLista} />,
    );
    await user.click(screen.getByRole('button', { name: /^São Paulo:/ }));
    expect(onUfChange).toHaveBeenLastCalledWith('SP');
    expect(onIrParaLista).toHaveBeenCalledWith('SP');

    await user.click(screen.getByRole('button', { name: /^RJ: 2 lojas/ }));
    expect(onUfChange).toHaveBeenLastCalledWith('RJ');

    rerender(
      <MapaSecao lojas={lojas} uf="SP" onUfChange={onUfChange} onIrParaLista={onIrParaLista} />,
    );
    expect(screen.getByRole('button', { name: /^SP: 3 lojas/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: /^São Paulo:/ }));
    expect(onUfChange).toHaveBeenLastCalledWith('');
  });

  it('chip "UF · Estado" aparece com estado escolhido e limpa a seleção', async () => {
    const user = userEvent.setup();
    const onUfChange = vi.fn();
    const { rerender } = render(<MapaSecao lojas={lojas} uf="" onUfChange={onUfChange} />);
    expect(screen.queryByRole('button', { name: /ver o Brasil todo/i })).not.toBeInTheDocument();
    rerender(<MapaSecao lojas={lojas} uf="RJ" onUfChange={onUfChange} />);
    const chip = screen.getByRole('button', { name: /ver o Brasil todo/i });
    expect(chip).toHaveTextContent('RJ · Rio de Janeiro');
    await user.click(chip);
    expect(onUfChange).toHaveBeenCalledWith('');
    expect(screen.getAllByRole('status').map((e) => e.textContent)).toContain(
      '2 implantações em Rio de Janeiro.',
    );
  });

  it('"Ver os 27 estados" abre a lista alternativa com todos os estados', async () => {
    const user = userEvent.setup();
    const onUfChange = vi.fn();
    render(<MapaSecao lojas={lojas} uf="" onUfChange={onUfChange} />);
    await user.click(screen.getByText('Ver os 27 estados →'));
    const lista = screen.getByRole('list', { name: 'Estados' });
    expect(within(lista).getAllByRole('button')).toHaveLength(27);
    await user.click(within(lista).getByRole('button', { name: /Acre/ }));
    expect(onUfChange).toHaveBeenCalledWith('AC');
  });

  it('no celular o ranking fica recolhido atrás do botão "Ver ranking e os 27 estados"', async () => {
    const user = userEvent.setup();
    const { container } = render(<MapaSecao lojas={lojas} uf="" onUfChange={vi.fn()} />);
    const alternar = screen.getByRole('button', { name: /Ver ranking e os 27 estados/ });
    const bloco = container.querySelector('.impl-rank') as HTMLElement;
    expect(alternar).toHaveAttribute('aria-expanded', 'false');
    expect(bloco).toHaveAttribute('data-aberto', 'false');
    await user.click(alternar);
    expect(alternar).toHaveAttribute('aria-expanded', 'true');
    expect(bloco).toHaveAttribute('data-aberto', 'true');
  });
});
