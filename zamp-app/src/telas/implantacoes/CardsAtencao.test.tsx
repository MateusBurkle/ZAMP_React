import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { CardsAtencao } from './CardsAtencao.tsx';
import type { Loja, PendenciaImplantacao } from '../../tipos/loja.ts';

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
    marca: 'Marca Aurora',
  })) as Loja[];
}

describe('CardsAtencao', () => {
  it('exibe todos os cartões em região rolável focável, com selo de total e contador', () => {
    render(
      <MemoryRouter>
        <CardsAtencao lojas={criarLojas(7)} pendencias={[]} />
      </MemoryRouter>,
    );
    const regiao = screen.getByRole('region', { name: /role horizontalmente/i });
    expect(regiao).toHaveAttribute('tabindex', '0');
    expect(screen.getAllByRole('button', { name: /Ver pendências de Loja Teste/ })).toHaveLength(7);
    expect(screen.getByRole('heading', { name: 'Exige atenção agora' })).toBeInTheDocument();
    expect(screen.getByText('7 lojas')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/^1–\d+ de 7$/);
  });

  it('selo no singular e setas anterior/próximo', () => {
    render(
      <MemoryRouter>
        <CardsAtencao lojas={criarLojas(1)} pendencias={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByText('1 loja')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver lojas anteriores' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ver próximas lojas' })).toBeDisabled();
  });

  it('com várias lojas a seta "próximas" fica ativa e rola a faixa', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CardsAtencao lojas={criarLojas(7)} pendencias={[]} />
      </MemoryRouter>,
    );
    const proximas = screen.getByRole('button', { name: 'Ver próximas lojas' });
    expect(proximas).toBeEnabled();
    const regiao = screen.getByRole('region', { name: /role horizontalmente/i });
    const rolar = vi.fn();
    regiao.scrollBy = rolar;
    await user.click(proximas);
    expect(rolar).toHaveBeenCalledTimes(1);
  });

  it('mostra tags com plural correto e o link "Ver pendências"', () => {
    const pendencias: PendenciaImplantacao[] = [1, 2].map((n) => ({
      id: `p${n}`,
      loja_id: 'loja-0',
      titulo: `Pendência ${n}`,
      categoria: 'outros',
      critica: true,
      concluida: false,
    }));
    render(
      <MemoryRouter>
        <CardsAtencao lojas={criarLojas(1)} pendencias={pendencias} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Risco alto')).toBeInTheDocument();
    expect(screen.getByText('2 pendências críticas')).toBeInTheDocument();
    expect(screen.getByText('Ver pendências →')).toBeInTheDocument();
  });

  it('cada cartão tem o link para a ficha da loja', () => {
    render(
      <MemoryRouter>
        <CardsAtencao lojas={criarLojas(2)} pendencias={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Abrir ficha de Loja Teste 1' })).toHaveAttribute(
      'href',
      '/lojas/loja-1',
    );
  });

  it('clicar no cartão chama onSelecionar e marca o cartão da loja selecionada', async () => {
    const user = userEvent.setup();
    const onSelecionar = vi.fn();
    render(
      <MemoryRouter>
        <CardsAtencao
          lojas={criarLojas(2)}
          pendencias={[]}
          lojaSelecionada="loja-1"
          onSelecionar={onSelecionar}
        />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: 'Ver pendências de Loja Teste 0' }));
    expect(onSelecionar).toHaveBeenCalledWith('loja-0');
    expect(screen.getByRole('button', { name: 'Ver pendências de Loja Teste 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('não renderiza nada quando nenhuma loja exige atenção', () => {
    const { container } = render(
      <MemoryRouter>
        <CardsAtencao lojas={[]} pendencias={[]} />
      </MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
