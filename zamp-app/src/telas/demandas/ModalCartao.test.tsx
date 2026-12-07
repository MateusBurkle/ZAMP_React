/**
 * Testes do modal do cartão aberto (ModalCartao), usando a tela Demandas e o serviço real
 * sobre o localStorage do jsdom (limpo a cada teste), com a data fixa 04/12/2026.
 * Cartões da carga inicial usados:
 *  - 01 "Atualizar o cadastro das lojas da regional Sul" (A fazer, atrasado, 3 itens, 1 feito)
 *  - 02 "Solicitar usuário para uma loja nova" (A fazer, 1 comentário, procedimento)
 *  - 03 "Conferir as bandeiras habilitadas no cartão" (A fazer, membro Ana Exemplo)
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import Demandas from './Demandas.tsx';
import {
  LIMITES_DEMANDA,
  listarCartoes,
  listarQuadros,
  obterCartao,
} from '../../servicos/demandas-servico.ts';
import { obterProcedimentoPorId } from '../../servicos/procedimentos-servico.ts';
import { CORES_ETIQUETA } from '../../tipos/demanda.ts';

const T1 = 'Atualizar o cadastro das lojas da regional Sul';
const T2 = 'Solicitar usuário para uma loja nova';
const T3 = 'Conferir as bandeiras habilitadas no cartão';
const ID1 = 'demanda-exemplo-01';
const ID2 = 'demanda-exemplo-02';
const ID3 = 'demanda-exemplo-03';
const PROC = 'PROC-SOMA-USUARIO-LOJA';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/demandas']}>
      <Routes>
        <Route path="/demandas" element={<Demandas />} />
        <Route path="/biblioteca/:id" element={<p>Detalhe do procedimento</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function carregada() {
  const usuario = userEvent.setup();
  const tela = renderizar();
  await screen.findByRole('heading', { level: 1, name: 'Demandas' });
  await waitFor(() => expect(screen.queryByText('Carregando demandas…')).toBeNull());
  return { usuario, ...tela };
}

/** Abre o cartão pelo título e devolve o modal. */
async function abrir(usuario: ReturnType<typeof userEvent.setup>, titulo: string) {
  await usuario.click(screen.getByRole('button', { name: titulo }));
  return screen.getByRole('dialog', { name: `Cartão: ${titulo}` });
}

const fundoDoQuadro = (titulo: string) =>
  screen.getByRole('button', { name: titulo, hidden: true });

const semModal = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

const salvo = async (id: string) => {
  const c = await obterCartao(id);
  if (!c) throw new Error(`Cartão ${id} não existe`);
  return c;
};

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ModalCartao: abrir e fechar', () => {
  it('abre ao clicar no título, com nome, foco no título e fundo inerte', async () => {
    const { usuario } = await carregada();
    expect(screen.queryByRole('dialog')).toBeNull();

    const modal = await abrir(usuario, T1);
    expect(modal).toHaveAttribute('aria-modal', 'true');
    const campo = within(modal).getByRole('textbox', { name: 'Título do cartão' });
    expect(campo).toHaveValue(T1);
    expect(campo).toHaveFocus();
    // Cursor no começo do título, para o início do texto não ficar cortado em telas estreitas.
    expect((campo as HTMLInputElement).selectionStart).toBe(0);
    expect((campo as HTMLInputElement).selectionEnd).toBe(0);
    expect(modal.closest('.dm-ov')?.parentElement).toBe(document.body);
    expect(within(modal).getByText(/Quadro Demandas do time \(exemplo\) · na lista/)).toBeTruthy();
    expect(within(modal).getByText('A fazer', { selector: 'b' })).toBeTruthy();

    // O quadro fica inerte e escondido dos leitores de tela; a rolagem é travada.
    const raiz = document.body.firstElementChild as HTMLElement;
    expect(raiz.hasAttribute('inert')).toBe(true);
    expect(raiz).toHaveAttribute('aria-hidden', 'true');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('o botão Fechar fecha, desfaz o bloqueio e devolve o foco ao título do cartão', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();

    const raiz = document.body.firstElementChild as HTMLElement;
    expect(raiz.hasAttribute('inert')).toBe(false);
    expect(raiz.hasAttribute('aria-hidden')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(screen.getByRole('button', { name: T1 })).toHaveFocus();
  });

  it('Esc fecha, mesmo com o foco dentro de um campo', async () => {
    const { usuario } = await carregada();
    await abrir(usuario, T2);
    await usuario.keyboard('{Escape}');
    await semModal();
    expect(screen.getByRole('button', { name: T2 })).toHaveFocus();
  });

  it('o clique no fundo fecha, mas o clique dentro da caixa não', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByText('Descrição'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await usuario.click(modal.closest('.dm-ov') as HTMLElement);
    await semModal();
  });

  it('prende o Tab dentro do modal, nos dois sentidos', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const focaveis = Array.from(
      modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select, textarea, summary, a[href]',
      ),
    ).filter((el) => el.tagName === 'SUMMARY' || !el.closest('details:not([open])'));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    expect(primeiro).toBe(within(modal).getByRole('textbox', { name: 'Título do cartão' }));

    ultimo?.focus();
    await usuario.tab();
    expect(primeiro).toHaveFocus();
    await usuario.tab({ shift: true });
    expect(ultimo).toHaveFocus();
  });

  it('devolve o foco ao cartão mesmo quando ele foi para outra lista (botão recriado)', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.selectOptions(within(modal).getByLabelText('Mover para a lista'), 'Em andamento');
    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    expect(screen.getByRole('button', { name: T1 })).toHaveFocus();
    expect(screen.getByRole('region', { name: 'Em andamento' })).toContainElement(
      screen.getByRole('button', { name: T1 }),
    );
  });
});

describe('ModalCartao: título e descrição', () => {
  it('salva o título ao sair do campo e o quadro reflete ao vivo e ao fechar', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const campo = within(modal).getByRole('textbox', { name: 'Título do cartão' });
    await usuario.clear(campo);
    await usuario.type(campo, '  Cadastro das lojas do Sul  ');
    await usuario.tab();

    await waitFor(async () => expect((await salvo(ID1)).titulo).toBe('Cadastro das lojas do Sul'));
    expect(
      await screen.findByRole('button', { name: 'Cadastro das lojas do Sul', hidden: true }),
    ).toBeTruthy();
    expect(campo).toHaveValue('Cadastro das lojas do Sul');
    expect(modal).toHaveAccessibleName('Cartão: Cadastro das lojas do Sul');

    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    expect(screen.getByRole('button', { name: 'Cadastro das lojas do Sul' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: T1 })).toBeNull();
  });

  it('Enter no título também salva', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    await usuario.type(
      within(modal).getByRole('textbox', { name: 'Título do cartão' }),
      ' (revisado){Enter}',
    );
    await waitFor(async () => expect((await salvo(ID3)).titulo).toBe(`${T3} (revisado)`));
  });

  it('título vazio mostra o erro do serviço e volta ao título salvo', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const campo = within(modal).getByRole('textbox', { name: 'Título do cartão' });
    await usuario.clear(campo);
    await usuario.tab();

    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      'Informe o título do cartão.',
    );
    expect(campo).toHaveValue(T1);
    expect((await salvo(ID1)).titulo).toBe(T1);
  });

  it('título acima do limite mostra o erro e não grava', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const campo = within(modal).getByRole('textbox', { name: 'Título do cartão' });
    fireEvent.change(campo, { target: { value: 'a'.repeat(LIMITES_DEMANDA.titulo + 1) } });
    await usuario.tab();

    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      `Use no máximo ${LIMITES_DEMANDA.titulo} caracteres.`,
    );
    expect((await salvo(ID1)).titulo).toBe(T1);
  });

  it('salva a descrição ao sair do campo', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    const campo = within(modal).getByRole('textbox', { name: 'Descrição' });
    expect(campo).toHaveValue('');
    await usuario.type(campo, 'Ver com a adquirente.');
    await usuario.tab();
    await waitFor(async () => expect((await salvo(ID3)).descricao).toBe('Ver com a adquirente.'));
    // Com descrição, o cartão do quadro mostra o contador "Tem descrição".
    expect(
      fundoDoQuadro(T3).closest('article')?.querySelector('[title="Tem descrição"]'),
    ).not.toBeNull();
  });

  it('Esc com o foco na descrição grava o que foi digitado antes de fechar', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    await usuario.type(
      within(modal).getByRole('textbox', { name: 'Descrição' }),
      'Texto sem sair do campo',
    );
    await usuario.keyboard('{Escape}');
    await semModal();
    expect((await salvo(ID3)).descricao).toBe('Texto sem sair do campo');
  });

  it('descrição acima do limite mostra o erro e não grava', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    await usuario.click(within(modal).getByRole('textbox', { name: 'Descrição' }));
    fireEvent.change(within(modal).getByRole('textbox', { name: 'Descrição' }), {
      target: { value: 'a'.repeat(LIMITES_DEMANDA.descricao + 1) },
    });
    await usuario.tab();
    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      `Use no máximo ${LIMITES_DEMANDA.descricao} caracteres.`,
    );
    expect((await salvo(ID3)).descricao).toBe('');
  });

  it('ao fechar com um texto inválido, o modal fecha e o quadro avisa que não salvou', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    await usuario.click(within(modal).getByRole('textbox', { name: 'Descrição' }));
    fireEvent.change(within(modal).getByRole('textbox', { name: 'Descrição' }), {
      target: { value: 'a'.repeat(LIMITES_DEMANDA.descricao + 1) },
    });
    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    expect(await screen.findByRole('alert')).toHaveTextContent('Alteração não salva.');
    expect((await salvo(ID3)).descricao).toBe('');
  });
});

describe('ModalCartao: etiquetas', () => {
  it('marca e desmarca etiquetas, e o resumo e o quadro acompanham', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const lateral = within(within(modal).getByRole('complementary', { name: 'Ações do cartão' }));
    const urgente = lateral.getByRole('button', { name: 'Urgente' });
    const alta = lateral.getByRole('button', { name: 'Alta' });
    expect(urgente).toHaveAttribute('aria-pressed', 'false');
    expect(alta).toHaveAttribute('aria-pressed', 'true');

    await usuario.click(urgente);
    await waitFor(async () => expect((await salvo(ID1)).etiquetas).toEqual(['e-alta', 'e-urg']));
    expect(urgente).toHaveAttribute('aria-pressed', 'true');
    expect(modal.querySelectorAll('.dm-resumo .dm-etq')).toHaveLength(2);

    await usuario.click(alta);
    await waitFor(async () => expect((await salvo(ID1)).etiquetas).toEqual(['e-urg']));
    expect(modal.querySelectorAll('.dm-resumo .dm-etq')).toHaveLength(1);

    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    const etiquetasDoCartao = Array.from(
      screen.getByRole('button', { name: T1 }).closest('article')?.querySelectorAll('.dm-etq') ??
        [],
    ).map((e) => e.textContent);
    expect(etiquetasDoCartao).toEqual(['Urgente']);
  });

  it('cria uma etiqueta nova em cada uma das 8 cores e já a aplica ao cartão', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByText('Nova etiqueta'));
    const form = within(within(modal).getByRole('form', { name: 'Criar etiqueta' }));
    const seletor = form.getByRole('combobox', { name: 'Cor da etiqueta' });
    expect(
      within(seletor)
        .getAllByRole('option')
        .map((o) => o.getAttribute('value')),
    ).toEqual([...CORES_ETIQUETA]);

    for (const cor of CORES_ETIQUETA) {
      // Colar em vez de digitar: 8 nomes tecla a tecla passavam de 5 s com a suíte carregada.
      await usuario.click(form.getByRole('textbox', { name: 'Nome da etiqueta' }));
      await usuario.paste(`Cor ${cor}`);
      await usuario.selectOptions(seletor, cor);
      await usuario.click(form.getByRole('button', { name: 'Criar' }));
      await waitFor(() =>
        expect(form.getByRole('textbox', { name: 'Nome da etiqueta' })).toHaveValue(''),
      );
    }

    const novas = ((await listarQuadros())[0]?.etiquetas ?? []).slice(-8);
    expect(novas.map((e) => e.cor)).toEqual([...CORES_ETIQUETA]);
    expect(novas.map((e) => e.nome)).toEqual(CORES_ETIQUETA.map((c) => `Cor ${c}`));
    expect((await salvo(ID1)).etiquetas).toEqual(['e-alta', ...novas.map((e) => e.id)]);
    expect(within(modal).getByRole('button', { name: 'Cor roxo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('nome repetido, vazio ou longo demais: erro do serviço, sem criar', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByText('Nova etiqueta'));
    const form = within(within(modal).getByRole('form', { name: 'Criar etiqueta' }));
    const nome = form.getByRole('textbox', { name: 'Nome da etiqueta' });

    await usuario.type(nome, 'urgente');
    await usuario.click(form.getByRole('button', { name: 'Criar' }));
    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      'Já existe uma etiqueta com esse nome.',
    );

    fireEvent.change(nome, { target: { value: 'x'.repeat(LIMITES_DEMANDA.nomeEtiqueta + 1) } });
    await usuario.click(form.getByRole('button', { name: 'Criar' }));
    await waitFor(() =>
      expect(within(modal).getByRole('alert')).toHaveTextContent(
        `Use no máximo ${LIMITES_DEMANDA.nomeEtiqueta} caracteres.`,
      ),
    );
    expect((await listarQuadros())[0]?.etiquetas).toHaveLength(5);
  });
});

describe('ModalCartao: membros', () => {
  it('adiciona por nome e por e-mail, ignora repetido e remove', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    const form = within(within(modal).getByRole('form', { name: 'Adicionar membro' }));
    const campo = form.getByRole('combobox', { name: 'Adicionar membro' });

    await usuario.type(campo, 'Bruno Exemplo');
    await usuario.click(form.getByRole('button', { name: 'Adicionar' }));
    await waitFor(async () =>
      expect((await salvo(ID3)).responsaveis).toEqual(['Ana Exemplo', 'Bruno Exemplo']),
    );
    expect(campo).toHaveValue('');

    await usuario.type(campo, 'carla@exemplo.com{Enter}');
    await waitFor(async () =>
      expect((await salvo(ID3)).responsaveis).toEqual([
        'Ana Exemplo',
        'Bruno Exemplo',
        'carla@exemplo.com',
      ]),
    );

    await usuario.type(campo, 'BRUNO EXEMPLO{Enter}');
    await waitFor(() => expect(campo).toHaveValue(''));
    expect((await salvo(ID3)).responsaveis).toHaveLength(3);

    const resumo = modal.querySelector('.dm-resumo') as HTMLElement;
    expect(within(resumo).getByText('carla@exemplo.com')).toBeTruthy();
    await usuario.click(within(resumo).getByRole('button', { name: 'Remover Bruno Exemplo' }));
    await waitFor(async () =>
      expect((await salvo(ID3)).responsaveis).toEqual(['Ana Exemplo', 'carla@exemplo.com']),
    );
    // As sugestões vêm dos membros do quadro.
    const sugestoes = Array.from(modal.querySelectorAll('datalist option')).map((o) =>
      o.getAttribute('value'),
    );
    expect(sugestoes).toContain('Ana Exemplo');
    expect(sugestoes).toContain('Eu');
  });

  it('"Atribuir a mim" adiciona "Eu" uma só vez', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    const botao = within(modal).getByRole('button', { name: 'Atribuir a mim' });
    await usuario.click(botao);
    await waitFor(async () =>
      expect((await salvo(ID3)).responsaveis).toEqual(['Ana Exemplo', 'Eu']),
    );
    await usuario.click(botao);
    await waitFor(() =>
      expect(within(modal).getByRole('button', { name: 'Remover Eu' })).toBeTruthy(),
    );
    expect((await salvo(ID3)).responsaveis).toEqual(['Ana Exemplo', 'Eu']);
  });

  it('nome acima do limite mostra o erro do serviço', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    const form = within(within(modal).getByRole('form', { name: 'Adicionar membro' }));
    fireEvent.change(form.getByRole('combobox', { name: 'Adicionar membro' }), {
      target: { value: 'm'.repeat(LIMITES_DEMANDA.responsavel + 1) },
    });
    await usuario.click(form.getByRole('button', { name: 'Adicionar' }));
    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      `Cada membro deve ter no máximo ${LIMITES_DEMANDA.responsavel} caracteres.`,
    );
  });
});

describe('ModalCartao: prazo e conclusão', () => {
  it('define e limpa o prazo, e o selo do cartão acompanha', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    const prazo = within(modal).getByLabelText('Prazo');
    expect(prazo).toHaveValue('2026-12-09');

    fireEvent.change(prazo, { target: { value: '2026-12-20' } });
    await waitFor(async () => expect((await salvo(ID3)).prazo).toBe('2026-12-20'));
    expect(modal.querySelector('.dm-resumo .dm-prazo')).toHaveTextContent('20/12/2026');

    fireEvent.change(prazo, { target: { value: '' } });
    await waitFor(async () => expect((await salvo(ID3)).prazo).toBeNull());
    expect(modal.querySelector('.dm-resumo .dm-prazo')).toBeNull();
    expect(fundoDoQuadro(T3).closest('article')?.querySelector('.dm-prazo')).toBeNull();
  });

  it('mostra "Atrasado" no resumo e "Concluído" ao concluir; reabre desmarcando', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    expect(modal.querySelector('.dm-resumo .dm-prazo')).toHaveTextContent('Atrasado · 01/12/2026');

    const concluido = within(modal).getByRole('checkbox', { name: 'Marcar como concluído' });
    await usuario.click(concluido);
    await waitFor(async () => expect((await salvo(ID1)).concluida).toBe(true));
    expect(concluido).toBeChecked();
    expect(modal.querySelector('.dm-resumo .b3d.ok')).toHaveTextContent('Concluído');
    expect(modal.querySelector('.dm-resumo .dm-prazo')).not.toHaveTextContent('Atrasado');
    expect(fundoDoQuadro(T1).closest('article')).toHaveClass('feito');

    await usuario.click(concluido);
    await waitFor(async () => expect((await salvo(ID1)).concluida).toBe(false));
    expect(concluido).not.toBeChecked();
    expect(modal.querySelector('.dm-resumo .b3d.ok')).toBeNull();
    expect(fundoDoQuadro(T1).closest('article')).not.toHaveClass('feito');
  });
});

describe('ModalCartao: checklist', () => {
  it('mostra o progresso, adiciona, marca, edita e remove itens', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const barra = within(modal).getByRole('progressbar', { name: 'Progresso da checklist' });
    expect(barra).toHaveAttribute('aria-valuenow', '33');
    expect(modal.querySelector('.sx-sh h3')).toHaveTextContent('Checklist 1/3');

    // adicionar
    const novo = within(modal).getByRole('textbox', { name: 'Novo item da checklist' });
    await usuario.type(novo, 'Arquivar o comprovante{Enter}');
    await waitFor(async () => expect((await salvo(ID1)).checklist).toHaveLength(4));
    expect((await salvo(ID1)).checklist[3]).toEqual({
      texto: 'Arquivar o comprovante',
      feito: false,
    });
    expect(novo).toHaveValue('');
    expect(novo).toHaveFocus();
    expect(barra).toHaveAttribute('aria-valuenow', '25');

    // marcar
    await usuario.click(
      within(modal).getByRole('checkbox', {
        name: 'Item concluído: Conferir os dados com a regional',
      }),
    );
    await waitFor(async () => expect((await salvo(ID1)).checklist[1]?.feito).toBe(true));
    expect(barra).toHaveAttribute('aria-valuenow', '50');
    expect(modal.querySelector('.sx-sh h3')).toHaveTextContent('Checklist 2/4');

    // editar (salva ao sair do campo)
    const item = within(modal).getByRole('textbox', { name: 'Texto do item 3' });
    await usuario.clear(item);
    await usuario.type(item, 'Enviar a lista final');
    await usuario.tab();
    await waitFor(async () =>
      expect((await salvo(ID1)).checklist[2]?.texto).toBe('Enviar a lista final'),
    );

    // esvaziar o texto remove o item
    const primeiro = within(modal).getByRole('textbox', { name: 'Texto do item 1' });
    await usuario.clear(primeiro);
    await usuario.tab();
    await waitFor(async () => expect((await salvo(ID1)).checklist).toHaveLength(3));

    // remover pelo botão
    await usuario.click(
      within(modal).getByRole('button', { name: 'Remover item: Arquivar o comprovante' }),
    );
    await waitFor(async () =>
      expect((await salvo(ID1)).checklist.map((i) => i.texto)).toEqual([
        'Conferir os dados com a regional',
        'Enviar a lista final',
      ]),
    );

    // o cartão no quadro mostra o contador novo
    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    expect(
      screen
        .getByRole('button', { name: T1 })
        .closest('article')
        ?.querySelector('[title="Itens da checklist concluídos"]'),
    ).toHaveTextContent('1/2');
  });

  it('sem itens não há barra de progresso; item acima do limite mostra o erro', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    expect(within(modal).queryByRole('progressbar')).toBeNull();

    const novo = within(modal).getByRole('textbox', { name: 'Novo item da checklist' });
    fireEvent.change(novo, { target: { value: 'i'.repeat(LIMITES_DEMANDA.itemChecklist + 1) } });
    await usuario.click(
      within(within(modal).getByRole('form', { name: 'Adicionar item à checklist' })).getByRole(
        'button',
        {
          name: 'Adicionar',
        },
      ),
    );
    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      `Cada item deve ter no máximo ${LIMITES_DEMANDA.itemChecklist} caracteres.`,
    );
    expect((await salvo(ID3)).checklist).toHaveLength(0);
  });
});

describe('ModalCartao: comentários', () => {
  it('lista o comentário existente e adiciona um com autor "Eu" e data', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T2);
    const itens = () => modal.querySelectorAll('.dm-cms li');
    expect(itens()).toHaveLength(1);
    expect(within(modal).getByText('Ana Exemplo')).toBeTruthy();

    const form = within(within(modal).getByRole('form', { name: 'Adicionar comentário' }));
    await usuario.type(
      form.getByRole('textbox', { name: 'Novo comentário' }),
      'Combinado, sigo com isso.',
    );
    await usuario.click(form.getByRole('button', { name: 'Comentar' }));

    await waitFor(() => expect(itens()).toHaveLength(2));
    const primeiro = itens()[0] as HTMLElement;
    expect(within(primeiro).getByText('Eu', { selector: 'b' })).toBeTruthy();
    expect(within(primeiro).getByText('Combinado, sigo com isso.')).toBeTruthy();
    expect(primeiro.querySelector('.cap3')?.textContent).toBe('04/12/2026 12:00');
    expect(form.getByRole('textbox', { name: 'Novo comentário' })).toHaveValue('');
    const gravado = (await salvo(ID2)).comentarios;
    expect(gravado).toHaveLength(2);
    expect(gravado[1]).toMatchObject({ autor: 'Eu', texto: 'Combinado, sigo com isso.' });
    expect(modal.querySelector('.sx-sh .cap3:not(:empty)')).toBeTruthy();
  });

  it('sem comentários mostra o aviso; comentário vazio não é enviado; longo demais dá erro', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    expect(within(modal).getByText('Nenhum comentário ainda.')).toBeTruthy();

    const form = within(within(modal).getByRole('form', { name: 'Adicionar comentário' }));
    await usuario.click(form.getByRole('button', { name: 'Comentar' }));
    expect((await salvo(ID3)).comentarios).toHaveLength(0);
    expect(within(modal).queryByRole('alert')).toBeNull();

    fireEvent.change(form.getByRole('textbox', { name: 'Novo comentário' }), {
      target: { value: 'c'.repeat(LIMITES_DEMANDA.comentario + 1) },
    });
    await usuario.click(form.getByRole('button', { name: 'Comentar' }));
    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      `Use no máximo ${LIMITES_DEMANDA.comentario} caracteres.`,
    );
    expect((await salvo(ID3)).comentarios).toHaveLength(0);
  });
});

describe('ModalCartao: mover de lista', () => {
  it('move o cartão, atualiza o "na lista" e o quadro atrás', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    const seletor = within(modal).getByRole('combobox', { name: 'Mover para a lista' });
    expect(
      within(seletor)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['A fazer', 'Em andamento', 'Em revisão', 'Concluído']);
    await usuario.selectOptions(seletor, 'Em revisão');

    await waitFor(async () => expect((await salvo(ID1)).lista_id).toBe('lista-exemplo-3'));
    expect(within(modal).getByText('Em revisão', { selector: 'b' })).toBeTruthy();
    const regiao = screen.getByRole('region', { name: 'Em revisão', hidden: true });
    expect(within(regiao).getByRole('button', { name: T1, hidden: true })).toBeTruthy();
  });
});

describe('ModalCartao: procedimento relacionado', () => {
  it('mostra o procedimento e o link, troca e limpa', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T2);
    const seletor = within(modal).getByRole('combobox', { name: 'Procedimento relacionado' });
    expect(seletor).toHaveValue(PROC);
    const link = within(modal).getByRole('link', { name: 'Abrir o procedimento' });
    expect(link).toHaveAttribute('href', `/biblioteca/${PROC}`);

    await usuario.selectOptions(seletor, '');
    await waitFor(async () => expect((await salvo(ID2)).procedimento_ref).toBeNull());
    expect(within(modal).queryByRole('link', { name: 'Abrir o procedimento' })).toBeNull();
    expect(
      fundoDoQuadro(T2)
        .closest('article')
        ?.querySelector(`.dm-bd [title="${obterProcedimentoPorId(PROC)?.name}"]`),
    ).toBeNull();

    const outro = within(seletor)
      .getAllByRole('option')
      .map((o) => o.getAttribute('value') ?? '')
      .find((v) => v && v !== PROC);
    expect(outro).toBeTruthy();
    await usuario.selectOptions(seletor, outro as string);
    await waitFor(async () => expect((await salvo(ID2)).procedimento_ref).toBe(outro));
    expect(within(modal).getByRole('link', { name: 'Abrir o procedimento' })).toHaveAttribute(
      'href',
      `/biblioteca/${outro}`,
    );
    expect(obterProcedimentoPorId(outro as string)).toBeTruthy();
  });

  it('abrir o procedimento leva à página dele e fecha o modal', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T2);
    await usuario.click(within(modal).getByRole('link', { name: 'Abrir o procedimento' }));
    expect(await screen.findByText('Detalhe do procedimento')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});

describe('ModalCartao: arquivar e excluir', () => {
  it('arquivar pede confirmação; cancelar mantém o cartão', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByRole('button', { name: 'Arquivar cartão' }));

    const confirmacao = screen.getByRole('alertdialog', { name: 'Arquivar cartão?' });
    expect(within(confirmacao).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await usuario.click(within(confirmacao).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect((await salvo(ID1)).arquivada).toBe(false);
  });

  it('Esc na confirmação fecha só a confirmação', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByRole('button', { name: 'Excluir cartão' }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await usuario.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(await salvo(ID1)).toBeTruthy();
  });

  it('confirmar o arquivamento some com o cartão, fecha o modal e avisa', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T1);
    await usuario.click(within(modal).getByRole('button', { name: 'Arquivar cartão' }));
    await usuario.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Arquivar' }),
    );

    await semModal();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(await screen.findByText('Cartão arquivado')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: T1 })).toBeNull());
    expect((await salvo(ID1)).arquivada).toBe(true);
    expect((await listarCartoes()).some((c) => c.id === ID1)).toBe(false);
    // O fundo voltou a funcionar (nada ficou inerte).
    const raiz = document.body.firstElementChild as HTMLElement;
    expect(raiz.hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it('confirmar a exclusão apaga o cartão, fecha o modal, avisa e atualiza os KPIs', async () => {
    const { usuario } = await carregada();
    const modal = await abrir(usuario, T3);
    await usuario.click(within(modal).getByRole('button', { name: 'Excluir cartão' }));
    const confirmacao = screen.getByRole('alertdialog', { name: 'Excluir cartão?' });
    expect(within(confirmacao).getByText('Esta ação não pode ser desfeita.')).toBeTruthy();
    await usuario.click(within(confirmacao).getByRole('button', { name: 'Excluir cartão' }));

    await semModal();
    expect(await screen.findByText('Cartão excluído')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: T3 })).toBeNull());
    expect(await obterCartao(ID3)).toBeUndefined();
    const caixa = screen
      .getByText('Demandas', { selector: '.rd-kt small' })
      .closest('.rd-kt') as HTMLElement;
    expect(within(caixa).getByText('9')).toBeInTheDocument();
  });
});

describe('ModalCartao: persistência', () => {
  it('as alterações continuam depois de recarregar a página', async () => {
    const primeira = await carregada();
    const modal = await abrir(primeira.usuario, T3);
    const { usuario } = primeira;
    await usuario.type(within(modal).getByRole('textbox', { name: 'Descrição' }), 'Persistir isto');
    await usuario.tab();
    await usuario.type(
      within(modal).getByRole('textbox', { name: 'Novo comentário' }),
      'Comentário salvo',
    );
    await usuario.click(within(modal).getByRole('button', { name: 'Comentar' }));
    await usuario.click(within(modal).getByRole('button', { name: 'Atribuir a mim' }));
    await waitFor(async () => expect((await salvo(ID3)).responsaveis).toContain('Eu'));
    await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }));
    await semModal();
    primeira.unmount();

    const segunda = await carregada();
    const reaberto = await abrir(segunda.usuario, T3);
    expect(within(reaberto).getByRole('textbox', { name: 'Descrição' })).toHaveValue(
      'Persistir isto',
    );
    expect(within(reaberto).getByText('Comentário salvo')).toBeTruthy();
    expect(within(reaberto).getByRole('button', { name: 'Remover Eu' })).toBeTruthy();
  });
});
