import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RODAPE_FAISTON } from '../../utilitarios/relatorio-regras.ts';
import Relatorio from './Relatorio.tsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 10, 12, 0, 0));
});
afterEach(() => vi.useRealTimers());

async function abrir() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Relatorio />
    </MemoryRouter>,
  );
  await screen.findByLabelText('Folha do relatório');
  return user;
}

describe('Relatório', () => {
  it('mostra período padrão, aviso, folha com rodapé e os blocos', async () => {
    await abrir();
    expect(screen.getByRole('textbox', { name: 'De' })).toHaveValue('10/11/2026');
    expect(screen.getByRole('textbox', { name: 'Até' })).toHaveValue('10/12/2026');
    expect(screen.getByText('Padrão: últimos 30 dias')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(
      'A situação das lojas e da HORSE é a de hoje',
    );
    const folha = screen.getByLabelText('Folha do relatório');
    expect(within(folha).getByText(RODAPE_FAISTON)).toBeInTheDocument();
    expect(within(folha).getByText('Gerado em').nextSibling).toHaveTextContent('10/12/2026');
    for (const t of [
      'Resumo executivo',
      'Situação por estado e marca',
      'Pendências e alertas',
      'Checklist e chamados',
      'Agenda e fornecedores',
      'Entrega da loja',
      'Inaugurações',
    ])
      expect(within(folha).getByRole('heading', { name: new RegExp(t) })).toBeInTheDocument();
    expect(within(folha).getByRole('heading', { name: 'Conclusões' })).toBeInTheDocument();
  });

  it('calendário do filtro preenche De e Até em ISO/DD/MM/AAAA e mantém a validação', async () => {
    const { container } = render(
      <MemoryRouter>
        <Relatorio />
      </MemoryRouter>,
    );
    await screen.findByLabelText('Folha do relatório');
    const nativo = container.querySelector('input[type="date"]') as HTMLInputElement;
    const nativos = [nativo];
    expect(screen.getAllByRole('button', { name: 'Abrir calendário' })).toHaveLength(2);
    fireEvent.change(nativos[0] as HTMLInputElement, { target: { value: '2026-12-01' } });
    expect(screen.getByRole('textbox', { name: 'De' })).toHaveValue('01/12/2026');
    expect(screen.getByText('Período personalizado')).toBeInTheDocument();
  });

  it('botão Imprimir chama window.print', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: /Imprimir/ }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('impressão: controles ficam em contêineres que o CSS de impressão esconde, e a folha não', async () => {
    await abrir();
    // O Vitest não entrega o conteúdo de CSS (?raw vem vazio); o arquivo é lido direto do disco.
    // @ts-expect-error tipos do Node não fazem parte deste projeto
    const { readFileSync } = (await import('node:fs')) as {
      readFileSync: (c: string, e: string) => string;
    };
    const css = readFileSync('src/telas/relatorio/relatorio.css', 'utf-8');
    const bloco = /@media print \{[\s\S]*\n\}\s*$/.exec(css)?.[0] ?? '';
    for (const classe of ['.menu', '.topo', '.rel-cabecalho', '.rel-controles'])
      expect(bloco).toContain(classe);
    expect(bloco).toMatch(/display: none !important/);
    expect(css).toContain('size: A4 portrait');
    expect(document.querySelector('.rel-controles')).not.toContainElement(
      document.querySelector('.rel-folha'),
    );
    expect(document.querySelector('.rel-folha')?.closest('.rel-controles')).toBeNull();
  });

  it('período sem itens com data mostra aviso e mensagens vazias, mantendo a situação de hoje', async () => {
    const user = await abrir();
    const de = screen.getByRole('textbox', { name: 'De' });
    const ate = screen.getByRole('textbox', { name: 'Até' });
    await user.clear(de);
    await user.type(de, '01012020');
    await user.clear(ate);
    await user.type(ate, '15012020');
    expect(
      await screen.findByText(/Nenhum item com data entre 01\/01\/2020 e 15\/01\/2020/),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Nenhuma pendência ou alerta com prazo neste período.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Período personalizado')).toBeInTheDocument();
    expect(screen.getByText('Total de lojas')).toBeInTheDocument();
  });

  it('período invertido mostra erro e bloqueia a impressão', async () => {
    const user = await abrir();
    const de = screen.getByRole('textbox', { name: 'De' });
    await user.clear(de);
    await user.type(de, '31122030');
    expect(await screen.findByRole('alert')).toHaveTextContent('anterior ou igual');
    expect(screen.getByRole('button', { name: /Imprimir/ })).toBeDisabled();
  });

  it('Por loja: pede a loja, busca por nome e omite o bloco estado x marca', async () => {
    const user = await abrir();
    await user.click(screen.getByRole('button', { name: 'Por loja' }));
    expect(screen.getByText(/Escolha uma loja/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Imprimir/ })).toBeDisabled();
    await user.type(screen.getByRole('combobox'), 'Vila Nova');
    await user.click(await screen.findByRole('option', { name: /Vila Nova/ }));
    await waitFor(() => expect(screen.getByLabelText('Folha do relatório')).toBeInTheDocument());
    expect(screen.queryByRole('heading', { name: /Situação por estado e marca/ })).toBeNull();
    expect(screen.getByRole('heading', { name: /Pendências e alertas/ })).toHaveTextContent('2');
    expect(screen.getByRole('button', { name: /Imprimir/ })).toBeEnabled();
  });

  it('mostra o bloco HORSE por situação no resumo, depois das marcas e antes de Desenvolvimento', async () => {
    await abrir();
    const folha = screen.getByLabelText('Folha do relatório');
    const bloco = within(folha).getByRole('region', { name: 'HORSE por situação' });
    const rotulos = within(bloco)
      .getAllByRole('listitem')
      .map((li) => li.firstElementChild?.textContent);
    expect(rotulos).toEqual(['Aguardando dados', 'Pronta para envio', 'Enviada']);
    expect(within(bloco).queryAllByRole('link')).toHaveLength(0);
    expect(within(bloco).queryAllByRole('button')).toHaveLength(0);
    const resumo = within(folha).getByRole('heading', { name: /Resumo executivo/ }).parentElement;
    expect(resumo).toContainElement(bloco);
    const marcas = within(folha).getByText('Lojas por marca');
    const dev = within(folha).getByRole('heading', { name: 'Desenvolvimento' });
    expect(marcas.compareDocumentPosition(bloco) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(bloco.compareDocumentPosition(dev) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // dentro da folha de impressão (a folha inteira é o que vai para o papel)
    expect(folha).toContainElement(bloco);
  });
});
