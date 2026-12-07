import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormularioPendencia } from './FormularioPendencia.tsx';
import { ConfirmarExclusaoPendencia } from './ConfirmarExclusaoPendencia.tsx';
import type { PendenciaImplantacao } from '../../tipos/loja.ts';

const pendencia = {
  id: 'p1',
  loja_id: 'l1',
  titulo: 'Enviar alvará',
  categoria: 'documentacao',
  prazo: null,
  critica: false,
  concluida: false,
} as unknown as PendenciaImplantacao;

describe('Diálogos de pendência', () => {
  it('formulário: role de diálogo, rótulo, foco no título e devolução do foco', () => {
    const origem = document.createElement('button');
    document.body.appendChild(origem);
    origem.focus();

    const { unmount } = render(<FormularioPendencia lojaId="l1" />);
    const dialogo = screen.getByRole('dialog', { name: 'Criar pendência' });
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText(/Título/)).toHaveFocus();

    unmount();
    expect(origem).toHaveFocus();
    origem.remove();
  });

  it('exclusão: alertdialog rotulado, foco em Cancelar e devolução do foco', () => {
    const origem = document.createElement('button');
    document.body.appendChild(origem);
    origem.focus();

    const { unmount } = render(<ConfirmarExclusaoPendencia pendencia={pendencia} />);
    const dialogo = screen.getByRole('alertdialog', { name: /Excluir pendência/ });
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();

    unmount();
    expect(origem).toHaveFocus();
    origem.remove();
  });
});
