/**
 * Testes da tela Sistemas (grade de cartões e detalhe, conforme protótipo).
 * Usa o serviço real (dados do projeto) dentro de um MemoryRouter.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import Sistemas from './Sistemas.tsx';

function renderizar(url = '/sistemas') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Sistemas />
    </MemoryRouter>
  );
}

async function cartoes() {
  await screen.findByRole('heading', { name: 'Sistemas' });
  return Array.from(document.querySelectorAll<HTMLAnchorElement>('a.sy-card'));
}

describe('Sistemas: grade', () => {
  it('mostra cabeçalho, 4 KPIs e a dica de rodapé', async () => {
    renderizar();
    expect(await screen.findByRole('heading', { name: 'Sistemas' })).toBeTruthy();
    const titulos = Array.from(document.querySelectorAll('.rd-kt small')).map((e) => e.textContent);
    expect(titulos).toEqual(['Total de sistemas', 'Com procedimentos', 'Com gravações', 'Validados']);
    expect(document.querySelectorAll('.rd-kpi')).toHaveLength(4);
    expect(document.querySelector('.sy-dica')?.textContent).toContain(
      'validado, em validação ou a confirmar'
    );
  });

  it('lista os 10 sistemas, ordenados por procedimentos e nome', async () => {
    renderizar();
    const lista = await cartoes();
    expect(lista).toHaveLength(10);
    const nomes = lista.map((a) => a.querySelector('.sy-t b')?.textContent);
    expect(nomes).toEqual([
      'SOMA',
      'Outlook',
      'Excel',
      'WhatsApp Web',
      'Microsoft Teams',
      'Nota fiscal (PDF)',
      'Power BI',
      'StorePulse3S (3S Checkout)',
      'VISI / INSIDE',
      'VPN e acesso remoto à loja',
    ]);
  });

  it('cartão traz sigla, propósito, status, três linhas e link de abertura', async () => {
    renderizar();
    const soma = (await cartoes()).find((a) => a.href.includes('sis=soma')) as HTMLAnchorElement;
    expect(soma.querySelector('.av4')?.textContent).toBe('S');
    expect(soma.querySelector('.sy-t b')?.textContent).toBe('SOMA');
    expect(soma.querySelector('.sy-t small')?.textContent?.length).toBeGreaterThan(10);
    expect(soma.querySelector('.sy-st')).toBeTruthy();
    expect(soma.querySelectorAll('.sy-r li')).toHaveLength(3);
    expect(soma.textContent).toContain('Abrir sistema');
    expect(soma.getAttribute('href')).toContain('sis=soma');
  });

  it('busca filtra por nome, propósito ou host, ignorando acentos', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await cartoes();
    await usuario.type(screen.getByLabelText('Buscar'), 'powerbi');
    await waitFor(() => expect(document.querySelectorAll('a.sy-card')).toHaveLength(1));
    expect(document.querySelector('.sy-t b')?.textContent).toBe('Power BI');
  });

  it('filtro Procedimentos: todos os 10 têm procedimentos nos dados atuais', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await cartoes();
    await usuario.selectOptions(screen.getByLabelText('Procedimentos'), 'com');
    expect(document.querySelectorAll('a.sy-card')).toHaveLength(10);
    await usuario.selectOptions(screen.getByLabelText('Procedimentos'), 'sem');
    expect(await screen.findByText('Nenhum sistema encontrado.')).toBeTruthy();
  });

  it('mostra estado vazio quando nada corresponde', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await cartoes();
    await usuario.type(screen.getByLabelText('Buscar'), 'zzzzzz');
    expect(await screen.findByText('Nenhum sistema encontrado.')).toBeTruthy();
    expect(document.querySelector('.sy-grid')).toBeNull();
  });
});

describe('Sistemas: detalhe (?sis=)', () => {
  it('abre o detalhe ao clicar no cartão e volta pela ligação', async () => {
    const usuario = userEvent.setup();
    renderizar();
    const soma = (await cartoes()).find((a) => a.href.includes('sis=soma')) as HTMLAnchorElement;
    await usuario.click(soma);
    expect(await screen.findByRole('heading', { level: 1, name: 'SOMA' })).toBeTruthy();
    expect(screen.getByText('soma.zamp.com.br')).toBeTruthy();
    expect(screen.getByText('DECLARADO')).toBeTruthy();
    expect(screen.getByText('Fluxogramas do sistema')).toBeTruthy();
    expect(screen.getByText('Resumo do sistema')).toBeTruthy();
    expect(screen.getByText(/Validações em aberto/)).toBeTruthy();
    expect(screen.getByText(/Gravação relacionada/)).toBeTruthy();
    expect(screen.getByText('Procedimentos relacionados')).toBeTruthy();
    expect(document.querySelectorAll('.rd-kpi')).toHaveLength(4);

    await usuario.click(screen.getByText('Todos os sistemas'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy();
  });

  it('id desconhecido volta para a grade', async () => {
    renderizar('/sistemas?sis=nao-existe');
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy();
  });
});
