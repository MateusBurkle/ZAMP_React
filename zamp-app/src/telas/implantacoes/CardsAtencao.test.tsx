import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CardsAtencao } from './CardsAtencao.tsx';
import type { Loja } from '../../tipos/loja.ts';

function criarLojas(qtd: number): Loja[] {
  return Array.from({ length: qtd }, (_, i) => ({
    id: `loja-${i}`,
    nome: `Loja Teste ${i}`,
    uf: 'SP',
    cidade: 'São Paulo',
    codigo: `LJ-${i}`,
    situacao: 'implantacao',
    etapa: 'obras',
    risco: 'alto',
  })) as Loja[];
}

describe('CardsAtencao', () => {
  it('exibe todos os cartões da mesma situação em região rolável focável', () => {
    render(<CardsAtencao lojas={criarLojas(7)} pendencias={[]} />);
    const regiao = screen.getByRole('region', { name: /role horizontalmente/i });
    expect(regiao).toHaveAttribute('tabindex', '0');
    expect(screen.getAllByRole('button', { name: /Selecionar Loja Teste/ })).toHaveLength(7);
  });

  it('não renderiza nada quando nenhuma loja exige atenção', () => {
    const { container } = render(<CardsAtencao lojas={[]} pendencias={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
