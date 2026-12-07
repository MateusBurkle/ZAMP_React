/**
 * Testes: Editor de "Novo procedimento" (T2a), pelo fluxo real de NovoProcedimento.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import NovoProcedimento from './NovoProcedimento.tsx';
import { MODELOS } from './modelos-procedimento.ts';
import { obterTodosProcedimentos } from '../../servicos/procedimentos-servico.ts';

function Local() {
  const l = useLocation();
  return <output data-testid="local">{l.pathname + l.search}</output>;
}

const renderTela = (entrada = '/cadastro') =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route path="/cadastro" element={<NovoProcedimento />} />
        <Route path="/biblioteca" element={<p>Tela Biblioteca</p>} />
      </Routes>
      <Local />
    </MemoryRouter>,
  );

async function abrirEmBranco() {
  const user = userEvent.setup();
  renderTela();
  await user.click(screen.getByRole('button', { name: 'Começar novo' }));
  await user.click(screen.getByRole('tab', { name: 'Manual' }));
  await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
  return user;
}

const titulosPassos = () =>
  screen
    .getAllByRole('textbox', { name: /^Título do passo/ })
    .map((e) => (e as HTMLInputElement).value);

describe('Editor: origens e banner', () => {
  it('branco: banner, campos e 1 passo vazio', async () => {
    await abrirEmBranco();
    expect(screen.getByTestId('local')).toHaveTextContent('/cadastro?passo=editor');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByText('Novo procedimento', { selector: 'b' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Escreva um passo por vez. Enter no título cria o próximo passo. O que você digita é guardado neste navegador enquanto escreve.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome do procedimento')).toHaveAttribute(
      'placeholder',
      'Ex.: Solicitar acesso ao SOMA para loja nova',
    );
    expect(screen.getByLabelText('Objetivo')).toHaveAttribute('rows', '2');
    expect(screen.getByLabelText('Categoria')).toHaveAttribute(
      'placeholder',
      'Ex.: Criação de Usuário',
    );
    expect(screen.queryByText(/vídeo/i)).not.toBeInTheDocument();
    expect(titulosPassos()).toEqual(['']);
    expect(screen.getByRole('heading', { level: 2, name: /Passos/ })).toHaveTextContent('Passos 1');
    expect(screen.getByLabelText('Legenda')).toHaveTextContent('ConfirmadoInferidoPendente');
  });

  it('lista os sistemas e "Outro sistema"', async () => {
    await abrirEmBranco();
    const sel = await screen.findByLabelText('Sistema');
    const opcoes = within(sel)
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(opcoes[0]).toBe('Escolha o sistema…');
    expect(opcoes.at(-1)).toBe('Outro sistema');
    expect(opcoes.length).toBeGreaterThan(2);
  });

  it('modelo: nome, banner e passos PENDENTE do modelo', async () => {
    const user = userEvent.setup();
    renderTela();
    const m = MODELOS[0] as (typeof MODELOS)[number];
    await user.click(screen.getByRole('button', { name: new RegExp(m.nome) }));
    expect(screen.getByText(`Modelo: ${m.nome}`)).toBeInTheDocument();
    expect(
      screen.getByText(/Troque tudo o que estiver entre \[colchetes\] pelo que vale na prática\./),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue(m.nome);
    expect(titulosPassos()).toEqual(m.passos.map((p) => p.titulo));
    for (const s of screen.getAllByRole('combobox', { name: /^Validação do passo/ })) {
      expect(s).toHaveValue('PENDENTE');
      expect(s).toHaveClass('bad');
    }
    expect(screen.getByLabelText('Item 1 de Antes de começar')).toHaveValue(m.pre[0]);
  });

  it('cópia: "(cópia)", banner e nenhum passo confirmado', async () => {
    const user = userEvent.setup();
    renderTela();
    const p = obterTodosProcedimentos()[0] as ReturnType<typeof obterTodosProcedimentos>[number];
    const card = screen
      .getByRole('heading', { name: 'Copiar um existente' })
      .closest('section') as HTMLElement;
    await user.click(within(card).getByText(p.name).closest('button') as HTMLElement);
    expect(screen.getByText('Cópia de um procedimento')).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`Copiado de “${p.name.replace(/[()]/g, '\\$&')}”`)),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue(`${p.name} (cópia)`);
    expect(titulosPassos()).toHaveLength(p.steps.length);
    const vals = screen
      .getAllByRole('combobox', { name: /^Validação do passo/ })
      .map((s) => (s as HTMLSelectElement).value);
    expect(vals.every((v) => v === 'INFERIDO' || v === 'PENDENTE')).toBe(true);
  });

  it('sem escolha, abrir ?passo=editor redireciona para /cadastro', () => {
    renderTela('/cadastro?passo=editor');
    expect(screen.getByTestId('local')).toHaveTextContent(/^\/cadastro$/);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
  });

  it('o link Procedimentos leva à Biblioteca', async () => {
    await abrirEmBranco();
    expect(screen.getByRole('link', { name: 'Procedimentos' })).toHaveAttribute(
      'href',
      '/biblioteca',
    );
    expect(
      screen.queryByRole('link', { name: 'Voltar ao ponto de partida' }),
    ).not.toBeInTheDocument();
  });
});

describe('Editor: passos', () => {
  it('Enter no título cria o próximo passo logo abaixo e foca o título', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir o sistema{Enter}');
    expect(titulosPassos()).toEqual(['Abrir o sistema', '']);
    expect(screen.getByLabelText('Título do passo 2')).toHaveFocus();
    // Título vazio não cria passo.
    await user.keyboard('{Enter}');
    expect(titulosPassos()).toHaveLength(2);
    // No meio da lista, entra logo abaixo.
    await user.type(screen.getByLabelText('Título do passo 2'), 'Fim');
    await user.click(screen.getByLabelText('Título do passo 1'));
    await user.keyboard('{Enter}');
    expect(titulosPassos()).toEqual(['Abrir o sistema', '', 'Fim']);
    expect(screen.getByLabelText('Título do passo 2')).toHaveFocus();
  });

  it('adicionar passo foca o título do novo', async () => {
    const user = await abrirEmBranco();
    await user.click(screen.getByRole('button', { name: 'Adicionar passo' }));
    expect(titulosPassos()).toHaveLength(2);
    expect(screen.getByLabelText('Título do passo 2')).toHaveFocus();
    expect(screen.getByRole('heading', { level: 2, name: /Passos/ })).toHaveTextContent('Passos 2');
  });

  it('duplica, sobe e desce; desabilita nas pontas', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Título do passo 1'), 'A{Enter}B');
    expect(screen.getByRole('button', { name: 'Subir passo 1' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Descer passo 2' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Subir passo 2' }));
    expect(titulosPassos()).toEqual(['B', 'A']);
    expect(screen.getByRole('button', { name: 'Descer passo 1' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Descer passo 1' }));
    expect(titulosPassos()).toEqual(['A', 'B']);

    await user.click(screen.getByRole('button', { name: 'Duplicar passo 1' }));
    expect(titulosPassos()).toEqual(['A', 'A', 'B']);
    expect(screen.getByLabelText('Título do passo 2')).toHaveFocus();
  });

  it('validação não oferece "Confirmado" e a cor muda na hora', async () => {
    const user = await abrirEmBranco();
    const sel = screen.getByRole('combobox', { name: 'Validação do passo 1' });
    expect(
      within(sel)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Inferido', 'Pendente de validação']);
    const passo = sel.closest('li') as HTMLElement;
    expect(passo).toHaveClass('warn');
    expect(sel).toHaveClass('warn');
    await user.selectOptions(sel, 'PENDENTE');
    expect(passo).toHaveClass('bad');
    expect(sel).toHaveClass('bad');
    expect(passo).not.toHaveClass('warn');
  });

  it('ação e demais campos do passo são editáveis', async () => {
    const user = await abrirEmBranco();
    const acao = screen.getByRole('combobox', { name: 'Ação do passo 1' });
    expect(
      within(acao)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Abrir', 'Clicar', 'Selecionar', 'Preencher', 'Observar']);
    await user.selectOptions(acao, 'preencher');
    expect(acao).toHaveValue('preencher');
    await user.type(screen.getByLabelText('Descrição do passo 1'), 'Detalhe');
    await user.type(screen.getByLabelText('Valor do passo 1'), 'campo');
    await user.type(screen.getByLabelText('Observação do passo 1'), 'nota');
    expect(screen.getByLabelText('Descrição do passo 1')).toHaveValue('Detalhe');
    expect(screen.getByLabelText('Valor do passo 1')).toHaveValue('campo');
    expect(screen.getByLabelText('Observação do passo 1')).toHaveValue('nota');
  });

  it('remove passo sem título direto e sempre fica 1 passo', async () => {
    const user = await abrirEmBranco();
    await user.click(screen.getByRole('button', { name: 'Remover passo 1' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(titulosPassos()).toEqual(['']);
    expect(screen.getByRole('button', { name: 'Adicionar passo' })).toHaveFocus();
  });

  it('remover com título abre diálogo; Cancelar e Esc mantêm e devolvem o foco', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir{Enter}Fechar');
    const botao = screen.getByRole('button', { name: 'Remover passo 2' });
    await user.click(botao);

    const dialogo = screen.getByRole('dialog', { name: 'Remover o passo 2?' });
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(within(dialogo).getByText('Fechar')).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();

    // Foco preso: Tab circula entre os 2 botões.
    await user.tab();
    expect(within(dialogo).getByRole('button', { name: 'Remover passo' })).toHaveFocus();
    await user.tab();
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();

    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(titulosPassos()).toEqual(['Abrir', 'Fechar']);
    expect(screen.getByRole('button', { name: 'Remover passo 2' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Remover passo 2' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(titulosPassos()).toEqual(['Abrir', 'Fechar']);
    expect(screen.getByRole('button', { name: 'Remover passo 2' })).toHaveFocus();
  });

  it('confirmar remove e leva o foco ao passo vizinho', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Título do passo 1'), 'A{Enter}B{Enter}C');
    await user.click(screen.getByRole('button', { name: 'Remover passo 2' }));
    await user.click(screen.getByRole('button', { name: 'Remover passo' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(titulosPassos()).toEqual(['A', 'C']);
    expect(screen.getByLabelText('Título do passo 2')).toHaveFocus();

    // Último passo: o foco vai ao anterior.
    await user.click(screen.getByRole('button', { name: 'Remover passo 2' }));
    await user.click(screen.getByRole('button', { name: 'Remover passo' }));
    expect(titulosPassos()).toEqual(['A']);
    expect(screen.getByLabelText('Título do passo 1')).toHaveFocus();

    // Único passo com título: confirma e sobra 1 vazio, foco em "Adicionar passo".
    await user.click(screen.getByRole('button', { name: 'Remover passo 1' }));
    await user.click(screen.getByRole('button', { name: 'Remover passo' }));
    expect(titulosPassos()).toEqual(['']);
    expect(screen.getByRole('button', { name: 'Adicionar passo' })).toHaveFocus();
  });
});

describe('Editor: listas', () => {
  it('adiciona, edita e remove itens; mostra "Nenhum item."', async () => {
    const user = await abrirEmBranco();
    const grupo = screen.getByRole('group', { name: 'Antes de começar' });
    expect(within(grupo).getByText('Nenhum item.')).toBeInTheDocument();

    await user.click(within(grupo).getByRole('button', { name: 'Adicionar' }));
    const item = within(grupo).getByLabelText('Item 1 de Antes de começar');
    expect(item).toHaveFocus();
    expect(item).toHaveAttribute('placeholder', 'Ex.: Acesso ao SOMA');
    await user.type(item, 'Acesso');
    await user.click(within(grupo).getByRole('button', { name: 'Adicionar' }));
    await user.type(within(grupo).getByLabelText('Item 2 de Antes de começar'), 'VPN');

    await user.click(
      within(grupo).getByRole('button', { name: 'Remover item 1 de Antes de começar' }),
    );
    expect(within(grupo).getByLabelText('Item 1 de Antes de começar')).toHaveValue('VPN');
    await user.click(
      within(grupo).getByRole('button', { name: 'Remover item 1 de Antes de começar' }),
    );
    expect(within(grupo).getByText('Nenhum item.')).toBeInTheDocument();
    expect(within(grupo).getByRole('button', { name: 'Adicionar' })).toHaveFocus();
  });

  it('"O que ainda falta confirmar" tem o próprio placeholder e é independente', async () => {
    const user = await abrirEmBranco();
    const grupo = screen.getByRole('group', { name: 'O que ainda falta confirmar' });
    await user.click(within(grupo).getByRole('button', { name: 'Adicionar' }));
    expect(within(grupo).getByLabelText('Item 1 de O que ainda falta confirmar')).toHaveAttribute(
      'placeholder',
      'Ex.: Quem aprova o pedido?',
    );
    const antes = screen.getByRole('group', { name: 'Antes de começar' });
    expect(within(antes).getByText('Nenhum item.')).toBeInTheDocument();
  });
});

describe('Editor: lateral, rodapé e descartar (T2b)', () => {
  it('checklist inicial e legenda com os textos do protótipo', async () => {
    await abrirEmBranco();
    const lista = document.querySelector('.ia-chk') as HTMLElement;
    const lis = within(lista).getAllByRole('listitem');
    expect(lis.map((li) => li.textContent)).toEqual([
      'Nome definido',
      'Sistema escolhido',
      'Objetivo descrito',
      '1 passo(s) sem título',
      'Nada em [colchetes] por preencher',
      'Nenhum passo pendente',
    ]);
    expect(screen.getByText('Checklist antes de enviar')).toBeInTheDocument();
    expect(screen.getByText('Validação dos passos')).toBeInTheDocument();
    expect(screen.getByText('“Confirmado” só um revisor marca.')).toBeInTheDocument();
  });

  it('checklist muda ao digitar', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Pedido');
    await user.type(screen.getByLabelText('Título do passo 1'), 'Abrir [[tela]');
    const lista = document.querySelector('.ia-chk') as HTMLElement;
    const ok = within(lista)
      .getAllByRole('listitem')
      .filter((li) => li.classList.contains('ok'))
      .map((li) => li.textContent);
    expect(ok).toContain('Nome definido');
    expect(ok).toContain('Todos os passos têm título');
    expect(within(lista).getByText('1 trecho(s) em [colchetes] por preencher')).toBeInTheDocument();
  });

  it('rodapé: texto e botões de salvar habilitados (T4) e sem Excluir/Publicar', async () => {
    await abrirEmBranco();
    expect(screen.getByText('Ainda não salvo')).toBeInTheDocument();
    for (const nome of ['Salvar rascunho', 'Enviar para revisão']) {
      const b = screen.getByRole('button', { name: nome });
      expect(b).toBeEnabled();
      expect(b).not.toHaveAttribute('title');
    }
    expect(screen.queryByRole('button', { name: /Excluir|Publicar/ })).not.toBeInTheDocument();
  });

  it('descartar rascunho vazio volta direto ao ponto de partida', async () => {
    const user = await abrirEmBranco();
    await user.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('local')).toHaveTextContent(/^\/cadastro$/);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Como você quer começar?' }),
    ).toBeInTheDocument();
  });

  it('descartar com conteúdo abre diálogo: Esc devolve o foco, confirmar zera', async () => {
    const user = await abrirEmBranco();
    await user.type(screen.getByLabelText('Nome do procedimento'), 'Pedido');
    const botao = screen.getByRole('button', { name: 'Descartar' });
    await user.click(botao);
    const dialogo = screen.getByRole('dialog', { name: 'Descartar este rascunho?' });
    expect(within(dialogo).getByText('O que você escreveu será perdido.')).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await user.tab();
    expect(within(dialogo).getByRole('button', { name: 'Descartar rascunho' })).toHaveFocus();
    await user.tab();
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('Pedido');

    await user.click(botao);
    await user.click(screen.getByRole('button', { name: 'Descartar rascunho' }));
    expect(screen.getByTestId('local')).toHaveTextContent(/^\/cadastro$/);
    await user.click(screen.getByRole('button', { name: 'Começar novo' }));
    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    await user.click(screen.getByRole('button', { name: 'Começar em branco' }));
    expect(screen.getByLabelText('Nome do procedimento')).toHaveValue('');
  });
});
