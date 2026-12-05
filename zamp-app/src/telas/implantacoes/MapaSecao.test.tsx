import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MapaSecao } from './MapaSecao.tsx';
import { CHAVE_MAPA_LARGURA } from '../../servicos/mapa-tamanho-servico.ts';
import type { Loja } from '../../tipos/loja.ts';

const lojas: Loja[] = [
  {
    id: 'loja-t1',
    nome: 'Loja Teste',
    uf: 'SP',
    cidade: 'São Paulo',
    codigo: 'LJ-900',
    situacao: 'implantacao',
    etapa: 'planejamento',
  },
];

function montar() {
  const onUfChange = vi.fn();
  const res = render(<MapaSecao lojas={lojas} uf="" onUfChange={onUfChange} />);
  const alcas = screen.getAllByRole('separator');
  const caixa = res.container.querySelector<HTMLElement>('.mapa-secao__mapa');
  if (alcas.length !== 2 || !caixa) throw new Error('Alças ou caixa do mapa ausentes');
  return {
    esq: alcas[0] as HTMLElement,
    dir: alcas[1] as HTMLElement,
    caixa,
    onUfChange,
    container: res.container,
  };
}

afterEach(() => window.localStorage.clear());

describe('MapaSecao: redimensionar', () => {
  it('começa em 100% com duas alças acessíveis', () => {
    const { esq, dir, caixa } = montar();
    for (const alca of [esq, dir]) {
      expect(alca).toHaveAttribute('tabindex', '0');
      expect(alca).toHaveAttribute('aria-orientation', 'vertical');
      expect(alca).toHaveAttribute('aria-valuemin', '50');
      expect(alca).toHaveAttribute('aria-valuemax', '100');
      expect(alca).toHaveAttribute('aria-valuenow', '100');
      expect(alca).toHaveAccessibleName();
    }
    expect(caixa.style.getPropertyValue('--mapa-fator')).toBe('1');
  });

  it('teclado: setas (5%), Shift (10%), Home, End, respeitando os limites', async () => {
    const user = userEvent.setup();
    const { dir, esq, caixa } = montar();
    dir.focus();
    await user.keyboard('{ArrowLeft}');
    expect(dir).toHaveAttribute('aria-valuenow', '95');
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(dir).toHaveAttribute('aria-valuenow', '85');
    await user.keyboard('{ArrowRight}');
    expect(dir).toHaveAttribute('aria-valuenow', '90');
    await user.keyboard('{Home}');
    expect(dir).toHaveAttribute('aria-valuenow', '50');
    expect(caixa.style.getPropertyValue('--mapa-fator')).toBe('0.5');
    await user.keyboard('{ArrowLeft}');
    expect(dir).toHaveAttribute('aria-valuenow', '50');
    // alça esquerda: seta para a esquerda aumenta
    esq.focus();
    await user.keyboard('{ArrowLeft}');
    expect(esq).toHaveAttribute('aria-valuenow', '55');
    await user.keyboard('{End}{ArrowRight}');
    expect(esq).toHaveAttribute('aria-valuenow', '95');
    await user.keyboard('{End}');
    expect(esq).toHaveAttribute('aria-valuenow', '100');
  });

  it('salva no navegador e restaura o tamanho', async () => {
    const user = userEvent.setup();
    const { dir } = montar();
    const restaurar = screen.getByRole('button', { name: 'Restaurar tamanho' });
    expect(restaurar).toBeDisabled();
    dir.focus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(window.localStorage.getItem(CHAVE_MAPA_LARGURA)).toBe('90');
    await user.click(restaurar);
    expect(dir).toHaveAttribute('aria-valuenow', '100');
    expect(window.localStorage.getItem(CHAVE_MAPA_LARGURA)).toBe('100');
  });

  it('lê o tamanho salvo ao montar e ignora valor inválido', () => {
    window.localStorage.setItem(CHAVE_MAPA_LARGURA, '60');
    const a = montar();
    expect(a.dir).toHaveAttribute('aria-valuenow', '60');
    expect(a.caixa.style.getPropertyValue('--mapa-fator')).toBe('0.6');
    a.container.remove();
    document.body.innerHTML = '';
    window.localStorage.setItem(CHAVE_MAPA_LARGURA, '999');
    const b = montar();
    expect(b.dir).toHaveAttribute('aria-valuenow', '100');
  });

  it('arrastar: alça direita encolhe/cresce e a esquerda inverte, entre 50 e 100', () => {
    const { dir, esq } = montar();
    const coluna = document.querySelector<HTMLElement>('.mapa-secao__mapa') as HTMLElement;
    // A coluna do mapa acompanha o tamanho: 400px quando em 100%
    Object.defineProperty(coluna, 'clientWidth', {
      get: () => 4 * Number(dir.getAttribute('aria-valuenow')),
      configurable: true,
    });

    fireEvent.pointerDown(dir, { clientX: 400, pointerId: 1 });
    fireEvent.pointerMove(dir, { clientX: 300, pointerId: 1 }); // -100px => -50%
    expect(dir).toHaveAttribute('aria-valuenow', '50');
    fireEvent.pointerMove(dir, { clientX: 100, pointerId: 1 }); // abaixo do mínimo
    expect(dir).toHaveAttribute('aria-valuenow', '50');
    fireEvent.pointerUp(dir, { pointerId: 1 });
    expect(window.localStorage.getItem(CHAVE_MAPA_LARGURA)).toBe('50');

    fireEvent.pointerDown(esq, { clientX: 100, pointerId: 2 });
    fireEvent.pointerMove(esq, { clientX: 60, pointerId: 2 }); // -40px => +20%
    expect(esq).toHaveAttribute('aria-valuenow', '70');
    fireEvent.pointerMove(esq, { clientX: -500, pointerId: 2 }); // acima do máximo
    expect(esq).toHaveAttribute('aria-valuenow', '100');
    fireEvent.pointerUp(esq, { pointerId: 2 });
    expect(window.localStorage.getItem(CHAVE_MAPA_LARGURA)).toBe('100');
  });

  it('as alças não impedem o clique nos estados do mapa', async () => {
    const user = userEvent.setup();
    const { onUfChange } = montar();
    await user.click(screen.getByRole('button', { name: /^São Paulo:/ }));
    expect(onUfChange).toHaveBeenCalledWith('SP');
  });
});
