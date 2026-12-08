import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TIPOS_PROJETO } from '../../tipos/loja.ts';
import ChipSistema from './ChipSistema.tsx';
import SeloTipoProjeto from './SeloTipoProjeto.tsx';

describe('SeloTipoProjeto', () => {
  it.each([
    ['abertura', 'Abertura'],
    ['reimagem', 'Reimagem'],
    ['reforma', 'Reforma'],
    ['realocacao', 'Realocação'],
    ['desmobilizacao', 'Desmobilização'],
  ] as const)('%s mostra "%s" com a classe do tipo', (tipo, rotulo) => {
    render(<SeloTipoProjeto tipo={tipo} />);
    expect(screen.getByText(rotulo)).toHaveClass('ficha-selo', `ficha-selo--${tipo}`);
  });

  it('cobre todos os tipos do serviço', () => {
    expect(TIPOS_PROJETO).toHaveLength(5);
  });

  it('o ponto do selo é decorativo (aria-hidden)', () => {
    const { container } = render(<SeloTipoProjeto tipo="abertura" />);
    expect(container.querySelector('i')).toHaveAttribute('aria-hidden', 'true');
  });

  it('sem tipo mostra "Não informado"', () => {
    render(<SeloTipoProjeto />);
    expect(screen.getByText('Não informado')).toBeInTheDocument();
  });
});

describe('ChipSistema', () => {
  it.each([0, 1, 2, 3, 4, 5])('tom %i usa a classe .sc%i', (tom) => {
    render(<ChipSistema rotulo={`Sistema ${tom}`} tom={tom} />);
    expect(screen.getByText(`Sistema ${tom}`)).toHaveClass(`sc${tom}`);
  });

  it('tom fora de 0 a 5 é limitado', () => {
    render(<ChipSistema rotulo="X" tom={9} />);
    expect(screen.getByText('X')).toHaveClass('sc5');
  });
});
