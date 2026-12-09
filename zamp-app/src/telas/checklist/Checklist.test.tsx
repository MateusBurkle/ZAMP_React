/**
 * Testes da tela Checklist de abertura (/lojas/:id/checklist). Usa os serviços reais com o
 * armazenamento do navegador limpo a cada teste e a data fixada em 08/12/2026 (como no Figma).
 *  - loja-003 ("Loja Vila Nova"): checklist de exemplo (8 aplicáveis, 3 concluídos, 5 em aberto,
 *    1 vencido) e 2 chamados.
 *  - loja-001: sem checklist. loja-004: sem checklist, com 1 chamado.
 */

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listarChamadosDaLoja } from '../../servicos/chamados-servico.ts';
import { gerarChecklist, obterChecklistDaLoja } from '../../servicos/checklist-servico.ts';
import FichaLoja from '../ficha-loja/FichaLoja.tsx';
import Checklist from './Checklist.tsx';
import { AVISO_DADOS_SENSIVEIS, MENSAGEM_LIMITE } from './FormularioItem.tsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

function rotas() {
  return (
    <Routes>
      <Route path="/lojas/:id/checklist" element={<Checklist />} />
      <Route path="/lojas/:id" element={<FichaLoja />} />
      <Route path="/mapa" element={<p>Tela do mapa</p>} />
    </Routes>
  );
}

function abrir(id: string, state?: unknown) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[{ pathname: `/lojas/${id}/checklist`, state }]}>
      {rotas()}
    </MemoryRouter>,
  );
  return user;
}

async function abrirPronta(id = 'loja-003') {
  const user = abrir(id);
  await screen.findByRole('heading', { level: 2, name: 'Itens do checklist' });
  await waitFor(() =>
    expect(document.querySelector('.ck-tela')).toHaveAttribute('aria-busy', 'false'),
  );
  return user;
}

const kpis = () => screen.getByRole('region', { name: 'Resumo do checklist' });
const linha = (nome: string) =>
  screen.getByRole('rowheader', { name: new RegExp(`^${nome}`) }).closest('tr') as HTMLElement;
const selectDe = (nome: string) => screen.getByRole('combobox', { name: `Situação de ${nome}` });

function kpi(rotulo: string) {
  const caixa = within(kpis()).getByText(rotulo).closest('.rd-kpi') as HTMLElement;
  return {
    valor: caixa.querySelector('b')?.textContent,
    detalhe: caixa.querySelector('em')?.textContent,
  };
}

describe('Checklist: estados', () => {
  it('carregando: aria-busy, texto para leitor de tela e esqueleto, sem dados', () => {
    render(<MemoryRouter initialEntries={['/lojas/loja-003/checklist']}>{rotas()}</MemoryRouter>);
    expect(document.querySelector('.ck-tela')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Carregando os itens do checklist');
    expect(document.querySelector('.ficha-esqueleto')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('preenchido: cabeçalho, eyebrow, link de voltar e os 9 itens', async () => {
    await abrirPronta();
    expect(screen.getByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeInTheDocument();
    expect(screen.getByText('Checklist de abertura')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para a ficha da loja' })).toHaveAttribute(
      'href',
      '/lojas/loja-003',
    );
    expect(screen.getByRole('button', { name: 'Excluir checklist' })).toBeVisible();
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(10);
    expect(screen.getByRole('rowheader', { name: /Impressora \(Simpress\)/ })).toBeInTheDocument();
  });

  it('erro: loja inexistente mostra "Loja não encontrada" com os dois links', async () => {
    abrir('nao-existe');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Loja não encontrada' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Voltar ao Mapa de lojas/ })).toHaveAttribute(
      'href',
      '/mapa',
    );
    expect(screen.getByRole('link', { name: /Ir para Implantações/ })).toHaveAttribute(
      'href',
      '/implantacoes',
    );
    expect(screen.queryByRole('button', { name: 'Excluir checklist' })).not.toBeInTheDocument();
  });

  it('vazio: KPIs "—" e "não gerado", ação Gerar checklist e sem botão Excluir', async () => {
    await abrirPronta('loja-001');
    for (const rotulo of ['Total', 'Concluídos', 'Em aberto', 'Vencidos']) {
      expect(kpi(rotulo)).toEqual({ valor: '—', detalhe: 'não gerado' });
    }
    expect(screen.getByText('Checklist ainda não gerado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gerar checklist' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Excluir checklist' })).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('vazio: o botão Gerar checklist usa o ícone de prancheta com mais', async () => {
    await abrirPronta('loja-001');
    const botao = screen.getByRole('button', { name: 'Gerar checklist' });
    expect(botao.querySelector('svg path[d*="M12 10v7"]')).not.toBeNull();
  });

  it('Gerar checklist cria os 9 itens pendentes e atualiza os KPIs', async () => {
    const user = await abrirPronta('loja-001');
    await user.click(screen.getByRole('button', { name: 'Gerar checklist' }));
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(10);
    expect(kpi('Total')).toEqual({ valor: '9', detalhe: 'itens aplicáveis' });
    expect(kpi('Em aberto').valor).toBe('9');
    expect(await obterChecklistDaLoja('loja-001')).toHaveLength(9);
    expect(screen.getByRole('button', { name: 'Excluir checklist' })).toBeVisible();
    // Dependência informativa do item Links
    expect(screen.getByText('Aguardando: ID SiTef')).toBeInTheDocument();
  });
});

describe('Checklist: KPIs', () => {
  it('Total, Concluídos, Em aberto e Vencidos contam só itens aplicáveis', async () => {
    await abrirPronta();
    expect(kpi('Total')).toEqual({ valor: '8', detalhe: 'itens aplicáveis · 1 não necessário' });
    expect(kpi('Concluídos')).toEqual({ valor: '3 de 8', detalhe: 'itens concluídos' });
    expect(kpi('Em aberto')).toEqual({ valor: '5', detalhe: 'pendentes ou solicitados' });
    expect(kpi('Vencidos')).toEqual({ valor: '1', detalhe: 'itens com prazo vencido' });
  });

  it('trocar a situação na linha recalcula os KPIs e mantém Concluídos + Em aberto = Total', async () => {
    const user = await abrirPronta();
    await user.selectOptions(selectDe('Notebook'), 'nao_necessario');
    await waitFor(() =>
      expect(kpi('Total')).toEqual({ valor: '7', detalhe: 'itens aplicáveis · 2 não necessários' }),
    );
    expect(kpi('Concluídos').valor).toBe('3 de 7');
    expect(kpi('Em aberto').valor).toBe('4');

    // Concluir o item vencido tira ele de Vencidos
    await user.selectOptions(selectDe('ID SiTef'), 'concluido');
    await waitFor(() => expect(kpi('Vencidos').valor).toBe('0'));
    expect(kpi('Concluídos').valor).toBe('4 de 7');
    expect(kpi('Em aberto').valor).toBe('3');
  });

  it('todos os itens não necessários: Total 0 e subtexto sem número', async () => {
    const user = await abrirPronta('loja-001');
    await user.click(screen.getByRole('button', { name: 'Gerar checklist' }));
    await screen.findByRole('table');
    for (const select of screen.getAllByRole('combobox')) {
      await user.selectOptions(select, 'nao_necessario');
    }
    await waitFor(() =>
      expect(kpi('Total')).toEqual({ valor: '0', detalhe: 'itens aplicáveis · 9 não necessários' }),
    );
    expect(kpi('Concluídos').valor).toBe('0 de 0');
    expect(kpi('Em aberto').valor).toBe('0');
  });
});

describe('Checklist: linhas', () => {
  it('situação editada direto na linha, com ponto de cor e texto, e grava "Atualizado em" de hoje', async () => {
    const user = await abrirPronta();
    const select = selectDe('Notebook');
    expect(select).toHaveValue('pendente');
    expect(
      within(select)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Pendente', 'Solicitado', 'Concluído', 'Não necessário']);
    await user.selectOptions(select, 'solicitado');
    await waitFor(() => expect(selectDe('Notebook')).toHaveValue('solicitado'));
    expect(
      linha('Notebook')
        .querySelector('.ck-situacao')
        ?.classList.contains('ck-situacao--solicitado'),
    ).toBe(true);
    expect(
      within(linha('Notebook')).getAllByText('Atualizado em 08/12/2026').length,
    ).toBeGreaterThan(0);
    const gravado = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'notebook');
    expect(gravado).toMatchObject({ situacao: 'solicitado', atualizado_em: '2026-12-08' });
  });

  it('selos "Vence em breve" e "Vencido" com texto, e só em itens não concluídos', async () => {
    await abrirPronta();
    expect(within(linha('IP')).getByText('Vence em breve')).toBeInTheDocument();
    expect(within(linha('ID SiTef')).getByText('Vencido')).toBeInTheDocument();
    // Concluídos com prazo passado não têm selo
    expect(within(linha('E-mail da loja')).queryByText('Vencido')).not.toBeInTheDocument();
    expect(within(linha('Celular')).queryByText('Vencido')).not.toBeInTheDocument();
    expect(screen.getAllByText('Vence em breve')).toHaveLength(1);
    expect(screen.getAllByText('Vencido')).toHaveLength(1);
  });

  it('prazos em DD/MM/AAAA, "Sem prazo" e "Sem regra de prazo" só em itens em aberto', async () => {
    await abrirPronta();
    expect(within(linha('Links')).getByText('18/12/2026')).toBeInTheDocument();
    const equip = within(linha('Separação de equipamentos'));
    expect(equip.getByText('Sem regra de prazo')).toBeInTheDocument();
    expect(equip.getByRole('link', { name: 'Definir regra de prazo' })).toBeInTheDocument();
    const impressora = within(linha('Impressora \\(Simpress\\)'));
    expect(impressora.getByText('Sem prazo')).toBeInTheDocument();
    expect(within(linha('Celular')).queryByText('Sem regra de prazo')).not.toBeInTheDocument();
  });

  it('dependência é só informativa: aparece enquanto o ID SiTef está em aberto e não bloqueia o item', async () => {
    const user = await abrirPronta();
    expect(within(linha('Links')).getByText('Aguardando: ID SiTef')).toBeInTheDocument();
    expect(selectDe('Links')).toBeEnabled();
    await user.selectOptions(selectDe('Links'), 'concluido');
    await waitFor(() => expect(selectDe('Links')).toHaveValue('concluido'));
    await user.selectOptions(selectDe('ID SiTef'), 'concluido');
    await waitFor(() =>
      expect(within(linha('Links')).queryByText(/Aguardando/)).not.toBeInTheDocument(),
    );
  });

  it('observação aparece sob o item e HORSE não aparece', async () => {
    await abrirPronta();
    expect(
      within(linha('Links')).getByText(
        'Observação: Aguardar o ID SiTef antes de solicitar os links.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/HORSE/i)).not.toBeInTheDocument();
  });

  it('botão de editar com aria-label "Editar item <nome>" e select com nome acessível', async () => {
    await abrirPronta();
    expect(screen.getByRole('button', { name: 'Editar item Links' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Editar item Impressora (Simpress)' })).toBeVisible();
    expect(screen.getAllByRole('button', { name: /^Editar item / })).toHaveLength(9);
    expect(screen.getAllByRole('combobox')).toHaveLength(9);
  });
});

describe('Checklist: modal Editar item', () => {
  async function abrirEdicao(nome = 'Links') {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: `Editar item ${nome}` }));
    const dialogo = screen.getByRole('dialog', { name: 'Editar item' });
    return { user, dialogo };
  }

  it('abre preenchido, com subtítulo, foco no prazo, sem asterisco e com o aviso de dados', async () => {
    const { dialogo } = await abrirEdicao();
    expect(within(dialogo).getByText('Links · Loja Vila Nova')).toBeInTheDocument();
    const prazo = within(dialogo).getByLabelText('Prazo (opcional)');
    expect(prazo).toHaveValue('18/12/2026');
    expect(prazo).toHaveFocus();
    const obs = within(dialogo).getByLabelText('Observação (opcional)');
    expect(obs).toHaveValue('Aguardar o ID SiTef antes de solicitar os links.');
    expect(obs).toHaveAttribute('maxlength', '200');
    expect(within(dialogo).getByText(AVISO_DADOS_SENSIVEIS)).toBeInTheDocument();
    expect(within(dialogo).queryByText(/Campo obrigatório/)).not.toBeInTheDocument();
    expect(within(dialogo).getByText('48/200')).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Salvar item' })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('salva prazo e observação, atualiza a linha e fecha o modal', async () => {
    const { user, dialogo } = await abrirEdicao('Notebook');
    await user.type(within(dialogo).getByLabelText('Prazo (opcional)'), '25122026');
    expect(within(dialogo).getByLabelText('Prazo (opcional)')).toHaveValue('25/12/2026');
    await user.type(within(dialogo).getByLabelText('Observação (opcional)'), 'Pedir à TI.');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar item' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(linha('Notebook')).getByText('25/12/2026')).toBeInTheDocument();
    expect(within(linha('Notebook')).getByText('Observação: Pedir à TI.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar item Notebook' })).toHaveFocus();
    const gravado = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'notebook');
    expect(gravado).toMatchObject({ prazo: '2026-12-25', observacao: 'Pedir à TI.' });
  });

  it('apagar o prazo e a observação volta a "Sem regra de prazo"', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.clear(within(dialogo).getByLabelText('Prazo (opcional)'));
    await user.clear(within(dialogo).getByLabelText('Observação (opcional)'));
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar item' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(linha('Links')).getByText('Sem regra de prazo')).toBeInTheDocument();
    expect(within(linha('Links')).queryByText(/Observação:/)).not.toBeInTheDocument();
  });

  it('data inválida: erro visível, Salvar item desabilitado (aria-disabled) e nada é gravado', async () => {
    const { user, dialogo } = await abrirEdicao();
    const prazo = within(dialogo).getByLabelText('Prazo (opcional)');
    await user.clear(prazo);
    await user.type(prazo, '31022026');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar item' }));
    expect(
      within(dialogo).getByText('Informe uma data válida, no formato DD/MM/AAAA.'),
    ).toBeVisible();
    expect(prazo).toHaveAttribute('aria-invalid', 'true');
    const salvar = within(dialogo).getByRole('button', { name: 'Salvar item' });
    expect(salvar).toHaveAttribute('aria-disabled', 'true');
    await user.click(salvar);
    expect(screen.getByRole('dialog', { name: 'Editar item' })).toBeInTheDocument();
    const gravado = (await obterChecklistDaLoja('loja-003')).find((i) => i.id === 'links');
    expect(gravado?.prazo).toBe('2026-12-18');

    // Corrigir a data limpa o erro e libera o botão
    await user.clear(prazo);
    await user.type(prazo, '28022026');
    expect(within(dialogo).queryByText(/Informe uma data válida/)).not.toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Salvar item' })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('data incompleta também é inválida ao sair do campo', async () => {
    const { user, dialogo } = await abrirEdicao();
    const prazo = within(dialogo).getByLabelText('Prazo (opcional)');
    await user.clear(prazo);
    await user.type(prazo, '1012');
    await user.tab();
    expect(within(dialogo).getByText(/Informe uma data válida/)).toBeVisible();
  });

  it('observação: contador anunciado por aria-live e limite de 200 com aviso (ícone e texto)', async () => {
    const { user, dialogo } = await abrirEdicao();
    const obs = within(dialogo).getByLabelText('Observação (opcional)');
    const contador = within(dialogo).getByText('48/200').closest('[aria-live]') as HTMLElement;
    expect(contador).toHaveAttribute('aria-live', 'polite');
    expect(within(dialogo).queryByText(MENSAGEM_LIMITE)).not.toBeInTheDocument();

    await user.clear(obs);
    fireEvent.change(obs, { target: { value: 'a'.repeat(200) } });
    expect(within(dialogo).getByText('200/200')).toBeInTheDocument();
    expect(within(contador).getByText(MENSAGEM_LIMITE)).toBeInTheDocument();
    expect(contador.querySelector('svg')).not.toBeNull();

    // Não passa de 200: o excedente é cortado
    fireEvent.change(obs, { target: { value: 'b'.repeat(260) } });
    expect(obs).toHaveValue('b'.repeat(200));
    await user.type(obs, 'x');
    expect(obs).toHaveValue('b'.repeat(200));

    await user.type(obs, '{Backspace}');
    expect(within(dialogo).queryByText(MENSAGEM_LIMITE)).not.toBeInTheDocument();
    expect(within(dialogo).getByText('199/200')).toBeInTheDocument();
  });

  it('Cancelar e Escape fecham sem gravar e devolvem o foco ao botão de editar', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.clear(within(dialogo).getByLabelText('Observação (opcional)'));
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar item Links' })).toHaveFocus();
    expect(screen.getByText(/Observação: Aguardar o ID SiTef/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Editar item Links' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Checklist: modal Excluir checklist', () => {
  async function abrirExclusao(id = 'loja-003') {
    const user = await abrirPronta(id);
    await user.click(screen.getByRole('button', { name: 'Excluir checklist' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Excluir checklist' });
    return { user, dialogo };
  }

  it('o diálogo recebe as classes de escopo da tela (título escuro, só o ícone vermelho)', async () => {
    const { dialogo } = await abrirExclusao();
    expect(dialogo).toHaveClass('ck-dialogo', 'ck-dialogo--alerta');
  });

  it('N chamados: "Os N chamados ligados a este checklist também serão excluídos."', async () => {
    const { dialogo } = await abrirExclusao();
    expect(
      within(dialogo).getByText('Os 2 chamados ligados a este checklist também serão excluídos.'),
    ).toBeVisible();
    expect(within(dialogo).getByText(/Esta ação não pode ser desfeita\./)).toBeVisible();
    expect(
      within(dialogo).getByText(
        /Depois de excluir, a tela volta ao estado vazio, com a ação Gerar checklist\./,
      ),
    ).toBeVisible();
    expect(within(dialogo).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  });

  it('1 chamado: "O chamado ligado a este checklist também será excluído."', async () => {
    await gerarChecklist('loja-004');
    const { dialogo } = await abrirExclusao('loja-004');
    expect(
      within(dialogo).getByText('O chamado ligado a este checklist também será excluído.'),
    ).toBeVisible();
  });

  it('0 chamados: sem aviso de chamados, mas com a frase da ação irreversível', async () => {
    await gerarChecklist('loja-001');
    const { dialogo } = await abrirExclusao('loja-001');
    expect(within(dialogo).queryByText(/chamado/)).not.toBeInTheDocument();
    expect(within(dialogo).getByText(/Esta ação não pode ser desfeita\./)).toBeVisible();
  });

  it('Cancelar não exclui nada', async () => {
    const { user, dialogo } = await abrirExclusao();
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(await obterChecklistDaLoja('loja-003')).toHaveLength(9);
    expect(await listarChamadosDaLoja('loja-003')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Excluir checklist' })).toHaveFocus();
  });

  it('confirmar exclui o checklist e os chamados, volta ao estado vazio e foca em Gerar checklist', async () => {
    const { user, dialogo } = await abrirExclusao();
    await user.click(within(dialogo).getByRole('button', { name: 'Excluir checklist' }));
    expect(await screen.findByText('Checklist ainda não gerado')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(kpi('Total')).toEqual({ valor: '—', detalhe: 'não gerado' });
    expect(screen.getByRole('button', { name: 'Gerar checklist' })).toHaveFocus();
    expect(await obterChecklistDaLoja('loja-003')).toEqual([]);
    expect(await listarChamadosDaLoja('loja-003')).toEqual([]);
  });
});

describe('Checklist: integração com a ficha da loja', () => {
  it('excluir o checklist desabilita "Adicionar chamado" na ficha; gerar libera de novo', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/lojas/loja-003']}>{rotas()}</MemoryRouter>);
    await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
    expect(screen.getByRole('button', { name: 'Adicionar chamado' })).toBeEnabled();

    await user.click(screen.getByRole('link', { name: /Ver checklist completo/ }));
    await screen.findByRole('heading', { level: 2, name: 'Itens do checklist' });
    await user.click(await screen.findByRole('button', { name: 'Excluir checklist' }));
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Excluir checklist' }),
    );
    await screen.findByText('Checklist ainda não gerado');
    await user.click(screen.getByRole('link', { name: 'Voltar para a ficha da loja' }));

    await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
    expect(screen.getByRole('button', { name: 'Adicionar chamado' })).toBeDisabled();
    expect(screen.getByText('Nenhum chamado nesta loja')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Resumo da loja' })).getByText('não gerado'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Gerar checklist/ }));
    await user.click(await screen.findByRole('button', { name: 'Gerar checklist' }));
    await screen.findByRole('table');
    await user.click(screen.getByRole('link', { name: 'Voltar para a ficha da loja' }));
    await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
    expect(screen.getByRole('button', { name: 'Adicionar chamado' })).toBeEnabled();
  });

  it('o Voltar da tela mantém a origem da ficha (Implantações)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/lojas/loja-003', state: { origem: 'implantacoes' } }]}
      >
        {rotas()}
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
    await user.click(screen.getByRole('link', { name: /Ver checklist completo/ }));
    await screen.findByRole('heading', { level: 2, name: 'Itens do checklist' });
    await user.click(screen.getByRole('link', { name: 'Voltar para a ficha da loja' }));
    expect(
      await screen.findByRole('link', { name: 'Voltar para Implantações' }),
    ).toBeInTheDocument();
  });

  it('mudanças de situação na tela aparecem no resumo da ficha', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/lojas/loja-003/checklist']}>{rotas()}</MemoryRouter>);
    await screen.findByRole('heading', { level: 2, name: 'Itens do checklist' });
    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Situação de Notebook' }),
      'concluido',
    );
    await act(async () => {});
    await user.click(screen.getByRole('link', { name: 'Voltar para a ficha da loja' }));
    await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
    const kpisFicha = screen.getByRole('region', { name: 'Resumo da loja' });
    expect(within(kpisFicha).getByText('4 de 8')).toBeInTheDocument();
  });
});
