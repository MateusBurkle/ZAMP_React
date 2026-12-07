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
    </MemoryRouter>,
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
    expect(titulos).toEqual([
      'Total de sistemas',
      'Com procedimentos',
      'Com gravações',
      'Validados',
    ]);
    expect(document.querySelectorAll('.rd-kpi')).toHaveLength(4);
    expect(document.querySelector('.sy-dica')?.textContent).toContain(
      'validado, em validação ou a confirmar',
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
      'Power BI',
      'Nota fiscal (PDF)',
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

  it('KPI "Com gravações" da grade reflete as gravações reais (8 de 10)', async () => {
    renderizar();
    await cartoes();
    const kpi = Array.from(document.querySelectorAll('.rd-kpi')).find((k) =>
      k.textContent?.includes('Com gravações'),
    );
    expect(kpi?.querySelector('b')?.textContent).toBe('8');
    const soma = document.querySelector('a.sy-card[href*="sis=soma"]');
    expect(soma?.textContent).toContain('2 gravações');
    const vpn = document.querySelector('a.sy-card[href*="sis=acesso-remoto"]');
    expect(vpn?.querySelectorAll('.sy-pill')[1]?.textContent).toBe('—');
  });

  it('"Gravação relacionada" lista as gravações com link para /gravacoes/:id', async () => {
    renderizar('/sistemas?sis=soma');
    await screen.findByRole('heading', { level: 1, name: 'SOMA' });
    const kpi = Array.from(document.querySelectorAll('.rd-kpi')).find((k) =>
      k.textContent?.includes('onde aparece'),
    );
    expect(kpi?.querySelector('b')?.textContent).toBe('2');
    const itens = Array.from(document.querySelectorAll('ul.sy-gv li'));
    expect(itens).toHaveLength(2);
    expect(itens[0]?.querySelector('small')?.textContent).toBe('F-06 · 30/10/2026');
    expect(itens[1]?.querySelector('small')?.textContent).toBe('F-07 · 03/11/2026');
    const links = itens.map((li) => li.querySelector('a.btn3.sm'));
    expect(links.map((a) => a?.getAttribute('href'))).toEqual([
      '/gravacoes/zamp-expansao-2026-10-30',
      '/gravacoes/celula-zamp-2026-11-03',
    ]);
    expect(links[0]?.textContent).toBe('Abrir gravação');
    expect(screen.queryByText('Nenhuma gravação ligada a este sistema.')).toBeNull();
  });

  it('sistema sem gravação mantém a mensagem de vazio', async () => {
    renderizar('/sistemas?sis=storepulse');
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByText('Nenhuma gravação ligada a este sistema.')).toBeTruthy();
    expect(document.querySelector('ul.sy-gv')).toBeNull();
  });

  it('id desconhecido volta para a grade', async () => {
    renderizar('/sistemas?sis=nao-existe');
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy();
  });
});
