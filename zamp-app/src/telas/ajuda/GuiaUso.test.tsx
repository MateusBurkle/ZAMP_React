/** Testes da tela Guia de uso (/ajuda). Usa o serviço real dentro de um MemoryRouter. */

import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import GuiaUso from './GuiaUso.tsx';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/ajuda']}>
      <Routes>
        <Route path="/ajuda" element={<GuiaUso />} />
        <Route path="/mapa" element={<p>Tela do Mapa</p>} />
        <Route path="*" element={<p>Outra rota</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function secoes() {
  await screen.findByRole('heading', { level: 1, name: 'Como usar a ferramenta' });
  return Array.from(document.querySelectorAll<HTMLElement>('section.gd-sec'));
}

describe('Guia de uso', () => {
  it('mostra cabeçalho, busca, índice com 11 assuntos e 11 seções numeradas', async () => {
    renderizar();
    const lista = await secoes();
    expect(screen.getByText('Guia de uso', { selector: '.lbl3' })).toBeTruthy();
    expect(screen.getByLabelText('Pesquisar no guia')).toBeTruthy();
    expect(document.querySelectorAll('nav.gd-idx a.chip3')).toHaveLength(11);
    expect(lista).toHaveLength(11);
    expect(lista.map((s) => s.querySelector('.gd-n')?.textContent)).toEqual(
      Array.from({ length: 11 }, (_, i) => String(i + 1)),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Primeiros passos' })).toBeTruthy();
  });

  it('cada seção tem passos em lista ordenada; dicas só quando existem', async () => {
    renderizar();
    const lista = await secoes();
    expect(lista.every((s) => s.querySelectorAll('ol.gd-ol > li').length > 0)).toBe(true);
    expect(document.querySelectorAll('.gd-dica')).toHaveLength(11);
    expect(screen.getAllByText('Dicas')).toHaveLength(11);
  });

  it('negrito vira <b>, sem marcação ** na tela', async () => {
    renderizar();
    await secoes();
    expect(document.querySelector('.gd-ol li b')?.textContent).toBe('menu');
    expect(document.body.textContent).not.toContain('**');
  });

  it('não cita login, modo demonstração nem Caderno nos textos', async () => {
    renderizar();
    const lista = await secoes();
    const texto = lista
      .map((s) => s.textContent)
      .join(' ')
      .toLowerCase();
    expect(texto).not.toContain('login');
    expect(texto).not.toContain('demonstra');
    expect(texto).not.toContain('caderno');
  });

  it('busca em tempo real ignora acentos e caixa', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await secoes();
    await usuario.type(screen.getByLabelText('Pesquisar no guia'), 'GRAVACOES');
    await waitFor(() =>
      expect(document.querySelectorAll('section.gd-sec').length).toBeLessThan(11),
    );
    expect(document.getElementById('gd-consultas')).toBeTruthy();
    // O índice continua completo, como no protótipo.
    expect(document.querySelectorAll('nav.gd-idx a.chip3')).toHaveLength(11);
  });

  it('a numeração se mantém ao filtrar', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await secoes();
    await usuario.type(screen.getByLabelText('Pesquisar no guia'), 'Dúvidas frequentes');
    await waitFor(() => expect(document.querySelectorAll('section.gd-sec')).toHaveLength(1));
    expect(document.querySelector('.gd-n')?.textContent).toBe('11');
  });

  it('mostra o estado vazio quando nada corresponde', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await secoes();
    await usuario.type(screen.getByLabelText('Pesquisar no guia'), 'zzzzzz');
    expect(
      await screen.findByText('Nada encontrado para “zzzzzz”. Tente outra palavra.'),
    ).toBeTruthy();
    expect(document.querySelectorAll('section.gd-sec')).toHaveLength(0);
  });

  it('chip do índice rola até a seção e leva o foco, sem trocar de rota', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await secoes();
    const chip = screen.getByRole('link', { name: 'Mapa de lojas' });
    expect(chip.getAttribute('href')).toBe('#gd-lojas');
    await usuario.click(chip);
    expect(document.activeElement).toBe(document.getElementById('gd-lojas'));
    expect(screen.getByRole('heading', { level: 1, name: 'Como usar a ferramenta' })).toBeTruthy();
  });

  it('botões "Ir para …" apontam para as rotas reais; Perfis e Dúvidas não têm botão', async () => {
    renderizar();
    await secoes();
    const hrefs = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.gd-go')).map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ]);
    expect(hrefs).toEqual([
      ['Ir para o Início', '/'],
      ['Ir para a Biblioteca', '/biblioteca'],
      ['Abrir um procedimento', '/biblioteca'],
      ['Ir para a Biblioteca', '/biblioteca'],
      ['Ir para a Biblioteca', '/biblioteca'],
      ['Ir para Demandas', '/demandas'],
      ['Ir para Demandas', '/demandas'],
      ['Ir para o Mapa', '/mapa'],
      ['Ir para Gravações', '/gravacoes'],
    ]);
    expect(document.querySelector('#gd-perfis .gd-go')).toBeNull();
    expect(document.querySelector('#gd-faq .gd-go')).toBeNull();
  });

  it('"Ir para o Mapa" navega para /mapa', async () => {
    const usuario = userEvent.setup();
    renderizar();
    await secoes();
    await usuario.click(screen.getByRole('link', { name: 'Ir para o Mapa' }));
    expect(await screen.findByText('Tela do Mapa')).toBeTruthy();
  });

  it('mostra o botão "Fazer o passeio rápido" no cabeçalho', async () => {
    renderizar();
    await secoes();
    const botao = screen.getByRole('button', { name: 'Fazer o passeio rápido' });
    expect(botao.closest('header.h4x')).toBeTruthy();
    expect(botao.className).toContain('btn3');
  });
});
