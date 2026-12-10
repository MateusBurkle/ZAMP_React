import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import BotaoCalendario from './BotaoCalendario.tsx';

function Campo({ inicial = '' }: { inicial?: string }) {
  const [v, setV] = useState(inicial);
  return (
    <span className="ck-campo-data">
      <input aria-label="Data" value={v} onChange={(e) => setV(e.target.value)} />
      <BotaoCalendario valor={v} onEscolher={setV} />
    </span>
  );
}

function seletor(container: HTMLElement) {
  return container.querySelector('input[type="date"]') as HTMLInputElement;
}

describe('BotaoCalendario', () => {
  it('é um botão acessível e o clique abre o seletor nativo (showPicker)', async () => {
    const { container } = render(<Campo />);
    const nativo = seletor(container);
    const showPicker = vi.fn();
    nativo.showPicker = showPicker;
    await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir calendário' }));
    expect(showPicker).toHaveBeenCalledTimes(1);
  });

  it('sem showPicker, usa o clique do campo nativo como alternativa', async () => {
    const { container } = render(<Campo />);
    const nativo = seletor(container);
    // @ts-expect-error simula navegador sem showPicker
    nativo.showPicker = undefined;
    const clique = vi.spyOn(nativo, 'click');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir calendário' }));
    expect(clique).toHaveBeenCalled();
  });

  it('abre pelo teclado (Enter) e devolve a data escolhida como DD/MM/AAAA', async () => {
    const { container } = render(<Campo />);
    const nativo = seletor(container);
    nativo.showPicker = vi.fn();
    const user = userEvent.setup();
    await user.tab(); // campo de texto
    await user.tab(); // botão de calendário (o seletor nativo não recebe foco)
    expect(screen.getByRole('button', { name: 'Abrir calendário' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(nativo.showPicker).toHaveBeenCalled();
    fireEvent.change(nativo, { target: { value: '2026-12-25' } });
    expect(screen.getByLabelText('Data')).toHaveValue('25/12/2026');
  });

  it('o seletor nativo começa na data digitada (ISO) e ignora texto incompleto', () => {
    const { container, rerender } = render(
      <BotaoCalendario valor="05/03/2026" onEscolher={() => {}} />,
    );
    expect(seletor(container)).toHaveValue('2026-03-05');
    rerender(<BotaoCalendario valor="05/03" onEscolher={() => {}} />);
    expect(seletor(container)).toHaveValue('');
  });

  it('desabilitado não abre o calendário', async () => {
    const { container } = render(<BotaoCalendario valor="" onEscolher={() => {}} disabled />);
    const nativo = seletor(container);
    nativo.showPicker = vi.fn();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir calendário' }));
    expect(nativo.showPicker).not.toHaveBeenCalled();
  });
});
