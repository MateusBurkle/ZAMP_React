/**
 * Testes da Ficha da loja (/lojas/:id). Usa os serviços reais com o armazenamento do navegador
 * limpo a cada teste. Dados: lojas fictícias de src/dados/lojas.json.
 *  - loja-003 ("Loja Vila Nova"): em implantação, com checklist de exemplo e 2 chamados;
 *    sem número nem tipo de projeto (loja antiga).
 *  - loja-001 ("Loja Centro"): ativa, sem checklist.
 */

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { listarChamadosDaLoja } from '../../servicos/chamados-servico.ts';
import { obterLoja } from '../../servicos/lojas-servico.ts';
import FichaLoja from './FichaLoja.tsx';
import { DICA_SEM_CHECKLIST } from './CartaoChamados.tsx';

beforeEach(() => {
  window.localStorage.clear();
});

function abrir(id: string, state?: unknown) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[{ pathname: `/lojas/${id}`, state }]}>
      <Routes>
        <Route path="/lojas/:id" element={<FichaLoja />} />
        <Route path="/mapa" element={<p>Tela do mapa</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

async function abrirPronta(id = 'loja-003', state?: unknown) {
  const user = abrir(id, state);
  await screen.findByRole('heading', { level: 1 });
  await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
  return user;
}

const cartao = (nome: string) => screen.getByRole('region', { name: nome });
const botaoAdicionar = () => screen.getByRole('button', { name: 'Adicionar chamado' });

describe('FichaLoja: estados', () => {
  it('carregando: container com aria-busy e esqueleto, sem dados', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/lojas/loja-003']}>
        <Routes>
          <Route path="/lojas/:id" element={<FichaLoja />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(container.querySelector('.ficha-loja')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.ficha-esqueleto')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('preenchido: sai do carregando e mostra o cabeçalho e os cartões', async () => {
    await abrirPronta();
    expect(screen.getByRole('heading', { level: 1, name: 'Loja Vila Nova' })).toBeInTheDocument();
    expect(screen.getByText('Loja')).toBeInTheDocument();
    expect(screen.getByText('São Paulo / SP')).toBeInTheDocument();
    expect(document.querySelector('.ficha-loja')).toHaveAttribute('aria-busy', 'false');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('id inexistente mostra "Loja não encontrada" com ações de voltar', async () => {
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
    expect(screen.queryByRole('button', { name: 'Editar dados' })).not.toBeInTheDocument();
  });

  it('vazio: sem checklist, fornecedores nem procedimentos', async () => {
    await abrirPronta('loja-001');
    expect(screen.getByText('Checklist ainda não gerado')).toBeInTheDocument();
    expect(screen.getByText('Nenhum fornecedor vinculado')).toBeInTheDocument();
    expect(screen.getByText('Nenhum procedimento relacionado')).toBeInTheDocument();
    expect(screen.getByText('Nenhum chamado nesta loja')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir a Biblioteca/ })).toHaveAttribute(
      'href',
      '/biblioteca',
    );
    const kpis = screen.getByRole('region', { name: 'Resumo da loja' });
    expect(within(kpis).getByText('não gerado')).toBeInTheDocument();
    expect(within(kpis).getByText('vinculados')).toBeInTheDocument();
  });

  it('a ordem dos cartões é a do Figma em qualquer largura', async () => {
    await abrirPronta();
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual([
      'Dados do projeto',
      'Chamados',
      'Procedimentos relacionados',
      'HORSE',
      'Checklist de abertura',
      'Fornecedores',
      'Entrega da loja',
    ]);
  });

  it('KPIs: chamados, checklist e fornecedores "agendados ou concluídos"', async () => {
    await abrirPronta();
    const kpis = screen.getByRole('region', { name: 'Resumo da loja' });
    expect(within(kpis).getByText('2')).toBeInTheDocument();
    expect(within(kpis).getByText('nesta loja')).toBeInTheDocument();
    // Conta só itens aplicáveis (a impressora é "Não necessário")
    expect(within(kpis).getByText('3 de 8')).toBeInTheDocument();
    expect(within(kpis).getByText('itens concluídos')).toBeInTheDocument();
    expect(within(kpis).getByText('2 de 3')).toBeInTheDocument();
    expect(within(kpis).getByText('agendados ou concluídos')).toBeInTheDocument();
  });

  it('loja antiga mostra "Não informado" para número e tipo de projeto', async () => {
    await abrirPronta();
    const dados = cartao('Dados do projeto');
    expect(within(dados).getAllByText('Não informado').length).toBeGreaterThanOrEqual(2);
    expect(within(dados).getByText('15/05/2027')).toBeInTheDocument();
  });
});

describe('FichaLoja: endereço e CEP', () => {
  it('mostra endereço e CEP da loja, como linhas de dado', async () => {
    await abrirPronta('loja-001');
    const dados = cartao('Dados do projeto');
    const linha = (rotulo: string) => within(dados).getByText(rotulo).closest('.ficha-dado');
    expect(linha('Endereço')).toHaveTextContent('Rua Exemplo, 100 - Centro');
    expect(linha('CEP')).toHaveTextContent('01000-000');
  });

  it('loja sem endereço e CEP mostra "Não informado" nas duas linhas', async () => {
    await abrirPronta('loja-003');
    const dados = cartao('Dados do projeto');
    for (const rotulo of ['Endereço', 'CEP']) {
      expect(within(dados).getByText(rotulo).closest('.ficha-dado')).toHaveTextContent(
        'Não informado',
      );
    }
  });
});

describe('FichaLoja: resumo do checklist', () => {
  it('mostra contagens, próximos itens em aberto e o link "Ver checklist completo"', async () => {
    await abrirPronta();
    const checklist = cartao('Checklist de abertura');
    expect(within(checklist).getByRole('link', { name: /Ver checklist completo/ })).toHaveAttribute(
      'href',
      '/lojas/loja-003/checklist',
    );
    expect(
      within(checklist).getByRole('heading', { level: 3, name: 'Próximos itens' }),
    ).toBeVisible();
    // Só itens em aberto, no máximo 4: o mais antigo (ID SiTef, 04/12) primeiro
    const itens = within(checklist).getAllByRole('listitem').slice(4);
    expect(itens).toHaveLength(4);
    expect(itens[0]).toHaveTextContent('ID SiTef');
    expect(within(checklist).queryByText('Impressora (Simpress)')).not.toBeInTheDocument();
    expect(within(checklist).queryByText('E-mail da loja')).not.toBeInTheDocument();
  });

  it('sem checklist, o cartão oferece o caminho para gerar', async () => {
    await abrirPronta('loja-001');
    const checklist = cartao('Checklist de abertura');
    expect(within(checklist).getByRole('link', { name: /Gerar checklist/ })).toHaveAttribute(
      'href',
      '/lojas/loja-001/checklist',
    );
    expect(
      within(checklist).queryByRole('link', { name: /Ver checklist completo/ }),
    ).not.toBeInTheDocument();
  });
});

describe('FichaLoja: botão Voltar', () => {
  it('sem origem (URL direta ou recarga) volta ao Mapa de lojas', async () => {
    await abrirPronta();
    expect(screen.getByRole('link', { name: 'Voltar ao Mapa de lojas' })).toHaveAttribute(
      'href',
      '/mapa',
    );
  });

  it('origem mapa', async () => {
    await abrirPronta('loja-003', { origem: 'mapa' });
    expect(screen.getByRole('link', { name: 'Voltar ao Mapa de lojas' })).toHaveAttribute(
      'href',
      '/mapa',
    );
  });

  it('origem implantações', async () => {
    await abrirPronta('loja-003', { origem: 'implantacoes' });
    expect(screen.getByRole('link', { name: 'Voltar para Implantações' })).toHaveAttribute(
      'href',
      '/implantacoes',
    );
  });

  it('origem inválida cai no Mapa', async () => {
    await abrirPronta('loja-003', { origem: 'outra' });
    expect(screen.getByRole('link', { name: 'Voltar ao Mapa de lojas' })).toBeInTheDocument();
  });
});

describe('FichaLoja: chamados', () => {
  it('lista os chamados com editar e excluir por linha (nomes acessíveis com o número)', async () => {
    await abrirPronta();
    const chamados = cartao('Chamados');
    expect(within(chamados).getByRole('rowheader', { name: /CH-0001/ })).toBeInTheDocument();
    expect(within(chamados).getByText('03/12/2026')).toBeInTheDocument();
    expect(within(chamados).getByRole('button', { name: 'Editar chamado CH-0002' })).toBeVisible();
    expect(within(chamados).getByRole('button', { name: 'Excluir chamado CH-0002' })).toBeVisible();
  });

  it('sem checklist: "Adicionar chamado" desabilitado e dica ligada por aria-describedby', async () => {
    await abrirPronta('loja-001');
    const botao = botaoAdicionar();
    expect(botao).toBeDisabled();
    const dica = document.getElementById(botao.getAttribute('aria-describedby') ?? '');
    expect(dica).toHaveTextContent(DICA_SEM_CHECKLIST);
    expect(dica).toBeVisible();
    expect(screen.getAllByText(DICA_SEM_CHECKLIST)).toHaveLength(1);
  });

  it('com checklist o botão está habilitado e o item lista o checklist', async () => {
    const user = await abrirPronta();
    expect(botaoAdicionar()).toBeEnabled();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog', { name: 'Adicionar chamado' });
    expect(within(dialogo).getByPlaceholderText('CH-0000')).toHaveFocus();
    const item = within(dialogo).getByLabelText(/Item ao qual pertence/);
    const opcoes = within(item)
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(opcoes).toContain('Impressora (Simpress)');
    expect(opcoes).toHaveLength(10);
    expect(within(dialogo).getByText(/Campo obrigatório/)).toBeInTheDocument();
  });

  it('cria um chamado, atualiza a lista e o KPI e devolve o foco ao botão', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog');
    await user.type(within(dialogo).getByLabelText(/Número do chamado/), 'CH-0010');
    fireEvent.change(within(dialogo).getByLabelText(/Data do chamado/), {
      target: { value: '2026-12-08' },
    });
    await user.selectOptions(within(dialogo).getByLabelText(/Item ao qual pertence/), 'Notebook');
    await user.click(within(dialogo).getByRole('button', { name: 'Adicionar chamado' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(cartao('Chamados')).getByText('CH-0010')).toBeInTheDocument();
    expect(await listarChamadosDaLoja('loja-003')).toHaveLength(3);
    expect(
      within(screen.getByRole('region', { name: 'Resumo da loja' })).getByText('3'),
    ).toBeInTheDocument();
    expect(botaoAdicionar()).toHaveFocus();
  });

  it('número duplicado mostra o erro e desabilita o envio até corrigir', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog');
    const numero = within(dialogo).getByLabelText(/Número do chamado/);
    await user.type(numero, 'CH-0001');
    await user.selectOptions(within(dialogo).getByLabelText(/Item ao qual pertence/), 'Links');
    const enviar = within(dialogo).getByRole('button', { name: 'Adicionar chamado' });
    await user.click(enviar);

    const msg = await within(dialogo).findByText(
      'Já existe um chamado com este número nesta loja.',
    );
    expect(msg).toBeVisible();
    expect(numero).toHaveAttribute('aria-invalid', 'true');
    expect(numero.getAttribute('aria-describedby')).toContain(msg.closest('p')?.id);
    expect(enviar).toHaveAttribute('aria-disabled', 'true');
    expect(enviar.getAttribute('aria-describedby')).toContain(msg.closest('p')?.id);
    expect(await listarChamadosDaLoja('loja-003')).toHaveLength(2);

    await user.clear(numero);
    await user.type(numero, 'CH-0003');
    expect(enviar).not.toHaveAttribute('aria-disabled');
    expect(numero).not.toHaveAttribute('aria-invalid');
  });

  it('data vazia ou inválida mostra erro e desabilita o envio', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog');
    await user.type(within(dialogo).getByLabelText(/Número do chamado/), 'CH-0020');
    await user.selectOptions(within(dialogo).getByLabelText(/Item ao qual pertence/), 'IP');
    fireEvent.change(within(dialogo).getByLabelText(/Data do chamado/), { target: { value: '' } });
    const enviar = within(dialogo).getByRole('button', { name: 'Adicionar chamado' });
    await user.click(enviar);
    expect(await within(dialogo).findByText('Informe uma data válida.')).toBeVisible();
    expect(enviar).toHaveAttribute('aria-disabled', 'true');
  });

  it('com erro visível o foco fica no botão de envio e Escape fecha o modal', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog');
    const enviar = within(dialogo).getByRole('button', { name: 'Adicionar chamado' });
    await user.click(enviar);
    await within(dialogo).findByText('Informe o número do chamado.');
    expect(enviar).toHaveAttribute('aria-disabled', 'true');
    expect(enviar).toHaveFocus();
    expect(dialogo).toContainElement(document.activeElement as HTMLElement);
    await user.click(enviar);
    expect(await listarChamadosDaLoja('loja-003')).toHaveLength(2);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Escape fecha o modal mesmo com o foco no body', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    (document.activeElement as HTMLElement).blur();
    expect(document.body).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('item obrigatório', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    const dialogo = screen.getByRole('dialog');
    await user.type(within(dialogo).getByLabelText(/Número do chamado/), 'CH-0021');
    await user.click(within(dialogo).getByRole('button', { name: 'Adicionar chamado' }));
    expect(await within(dialogo).findByText('Escolha o item do checklist.')).toBeVisible();
  });

  it('Escape fecha o diálogo e devolve o foco', async () => {
    const user = await abrirPronta();
    await user.click(botaoAdicionar());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(botaoAdicionar()).toHaveFocus();
  });

  it('editar reabre o formulário preenchido e salva as alterações', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Editar chamado CH-0002' }));
    const dialogo = screen.getByRole('dialog', { name: 'Editar chamado' });
    expect(within(dialogo).getByText(/CH-0002/, { selector: 'p' })).toBeInTheDocument();
    const numero = within(dialogo).getByLabelText(/Número do chamado/);
    expect(numero).toHaveValue('CH-0002');
    expect(within(dialogo).getByLabelText(/Item ao qual pertence/)).toHaveValue('ID SiTef');
    expect(within(dialogo).getByLabelText(/Data do chamado/)).toHaveValue('2026-12-04');

    await user.selectOptions(within(dialogo).getByLabelText(/Item ao qual pertence/), 'Links');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar alterações' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const salvos = await listarChamadosDaLoja('loja-003');
    expect(salvos.find((c) => c.numero === 'CH-0002')?.item).toBe('Links');
    expect(screen.getByRole('button', { name: 'Editar chamado CH-0002' })).toHaveFocus();
  });

  it('excluir abre alertdialog com foco em Cancelar; cancelar mantém o chamado', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Excluir chamado CH-0002' }));
    const alerta = screen.getByRole('alertdialog', { name: /Excluir chamado/ });
    expect(within(alerta).getByText('Esta ação não pode ser desfeita.')).toBeInTheDocument();
    expect(within(alerta).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await user.click(within(alerta).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Excluir chamado CH-0002' })).toHaveFocus();
    expect(await listarChamadosDaLoja('loja-003')).toHaveLength(2);
  });

  it('confirmar a exclusão remove o chamado e leva o foco ao "Adicionar chamado"', async () => {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Excluir chamado CH-0002' }));
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: /Excluir$/ }),
    );
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.queryByText('CH-0002')).not.toBeInTheDocument();
    expect((await listarChamadosDaLoja('loja-003')).map((c) => c.numero)).toEqual(['CH-0001']);
    expect(botaoAdicionar()).toHaveFocus();
  });
});

describe('FichaLoja: Editar dados', () => {
  async function abrirEdicao() {
    const user = await abrirPronta();
    await user.click(screen.getByRole('button', { name: 'Editar dados' }));
    const dialogo = screen.getByRole('dialog', { name: 'Editar dados da loja' });
    return { user, dialogo };
  }

  it('abre com o primeiro campo em foco e mostra a legenda de obrigatório', async () => {
    const { dialogo } = await abrirEdicao();
    expect(within(dialogo).getByLabelText(/^Marca/)).toHaveFocus();
    expect(within(dialogo).getByText(/Campo obrigatório/)).toBeInTheDocument();
    expect(within(dialogo).getByLabelText(/Montadora/)).not.toHaveAttribute('aria-required');
  });

  it('salva, atualiza título, selo e dados e gera o nome (marca + número) sem mexer na situação', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.selectOptions(within(dialogo).getByLabelText(/^Marca/), 'Marca Boreal');
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '0123');
    await user.selectOptions(within(dialogo).getByLabelText(/Tipo de projeto/), 'Realocação');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(
      screen.getByRole('heading', { level: 1, name: 'Marca Boreal · Loja 0123' }),
    ).toBeInTheDocument();
    expect(within(cartao('Dados do projeto')).getByText('Realocação')).toHaveClass(
      'ficha-selo--realocacao',
      { exact: false },
    );
    const salva = await obterLoja('loja-003');
    expect(salva).toMatchObject({
      nome: 'Marca Boreal · Loja 0123',
      numero: '0123',
      tipo_projeto: 'realocacao',
      situacao: 'implantacao',
      codigo: 'LJ-003',
    });
    expect(screen.getByRole('button', { name: 'Editar dados' })).toHaveFocus();
  });

  it('Dados opcionais: mostra, salva (CNPJ com máscara) e aparecem na ficha', async () => {
    const { user, dialogo } = await abrirEdicao();
    expect(within(dialogo).getByText('Dados opcionais')).toBeInTheDocument();
    await user.selectOptions(within(dialogo).getByLabelText(/^Marca/), 'Marca Aurora');
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '8');
    await user.selectOptions(within(dialogo).getByLabelText(/Tipo de projeto/), 'Reforma');
    await user.type(within(dialogo).getByLabelText('Razão social'), 'Exemplo Ltda');
    await user.type(within(dialogo).getByLabelText('Nome fantasia'), 'Exemplo');
    await user.type(within(dialogo).getByLabelText('CNPJ'), '11222333000181');
    await user.type(within(dialogo).getByLabelText('Inscrição estadual'), '123456');
    await user.type(within(dialogo).getByLabelText('Divisão'), '7');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const salva = await obterLoja('loja-003');
    expect(salva).toMatchObject({
      razao_social: 'Exemplo Ltda',
      nome_fantasia: 'Exemplo',
      cnpj: '11.222.333/0001-81',
      inscricao_estadual: '123456',
      divisao: '7',
    });
    const opcionais = within(cartao('Dados do projeto'));
    expect(opcionais.getByText('Exemplo Ltda')).toBeInTheDocument();
    expect(opcionais.getByText('11.222.333/0001-81')).toBeInTheDocument();
  });

  it('CNPJ inválido mostra erro e não salva; vazio é permitido', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.selectOptions(within(dialogo).getByLabelText(/^Marca/), 'Marca Aurora');
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '8');
    await user.selectOptions(within(dialogo).getByLabelText(/Tipo de projeto/), 'Reforma');
    await user.type(within(dialogo).getByLabelText('CNPJ'), '123');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    expect(await within(dialogo).findByText('Use um CNPJ com 14 números.')).toBeVisible();
    expect((await obterLoja('loja-003'))?.cnpj).toBeUndefined();
    await user.clear(within(dialogo).getByLabelText('CNPJ'));
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect((await obterLoja('loja-003'))?.cnpj).toBeUndefined();
  });

  it('montadora é opcional: pode ser apagada', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.selectOptions(within(dialogo).getByLabelText(/Tipo de projeto/), 'Reforma');
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '7');
    await user.selectOptions(within(dialogo).getByLabelText(/^Marca/), 'Marca Aurora');
    await user.clear(within(dialogo).getByLabelText(/Montadora/));
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect((await obterLoja('loja-003'))?.montadora).toBeUndefined();
  });

  it('campos obrigatórios vazios mostram erro e desabilitam "Salvar dados"', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    expect(await within(dialogo).findByText('Informe o número da loja.')).toBeVisible();
    expect(within(dialogo).getByText('Escolha o tipo de projeto.')).toBeVisible();
    expect(within(dialogo).getByRole('button', { name: 'Salvar dados' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect((await obterLoja('loja-003'))?.numero).toBeUndefined();
  });

  it('com erro visível o foco fica no botão de envio e Escape fecha o modal', async () => {
    const { user, dialogo } = await abrirEdicao();
    const salvar = within(dialogo).getByRole('button', { name: 'Salvar dados' });
    await user.click(salvar);
    await within(dialogo).findByText('Informe o número da loja.');
    expect(salvar).toHaveAttribute('aria-disabled', 'true');
    expect(salvar).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar dados' })).toHaveFocus();
  });

  it('data de inauguração apagada é recusada', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '5');
    await user.selectOptions(within(dialogo).getByLabelText(/Tipo de projeto/), 'Abertura');
    fireEvent.change(within(dialogo).getByLabelText(/Data de inauguração/), {
      target: { value: '' },
    });
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar dados' }));
    expect(
      await within(dialogo).findByText('Informe uma data válida, no formato DD/MM/AAAA.'),
    ).toBeVisible();
  });

  it('Escape fecha sem salvar e devolve o foco a "Editar dados"', async () => {
    const { user, dialogo } = await abrirEdicao();
    await user.type(within(dialogo).getByLabelText(/Número da loja/), '9');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar dados' })).toHaveFocus();
    expect((await obterLoja('loja-003'))?.numero).toBeUndefined();
  });

  it('o diálogo é modal e o fundo fica inerte enquanto está aberto', async () => {
    const { user } = await abrirEdicao();
    const dialogo = screen.getByRole('dialog');
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(dialogo).toHaveAttribute('aria-labelledby');
    const fundo = Array.from(document.body.children).filter((el) => !el.contains(dialogo));
    expect(fundo.length).toBeGreaterThan(0);
    for (const el of fundo) expect(el).toHaveAttribute('inert');
    await user.keyboard('{Escape}');
    for (const el of fundo) expect(el).not.toHaveAttribute('inert');
  });
});
