/**
 * Testes do cadastro e da edição de lojas na tela Mapa de lojas.
 * Usa o serviço real com o armazenamento do navegador limpo a cada teste
 * (as lojas iniciais são as fictícias de src/dados/lojas.json).
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { criarLoja, listarLojas } from '../../servicos/lojas-servico.ts';
import MapaLojas from './MapaLojas.tsx';

// Sem estado na URL a tela mostra o Brasil todo (nenhum estado selecionado).
const URL_BRASIL_TODO = '/mapa';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

async function renderizar() {
  const user = userEvent.setup();
  const tela = render(
    <MemoryRouter initialEntries={[URL_BRASIL_TODO]}>
      <MapaLojas />
    </MemoryRouter>,
  );
  await screen.findByRole('region', { name: 'Resumo das lojas' });
  return { user, tela };
}

const formulario = () => screen.getByRole('form');
const mapa = () => screen.getByRole('group', { name: /Mapa do Brasil por estado/ });
const painel = () => screen.getByRole('complementary', { name: 'Lojas' });
const confirmacao = () =>
  screen.getAllByRole('status').find((el) => el.classList.contains('mapa-lojas__confirmacao'));

async function lojaSalva(nome: string) {
  return (await listarLojas()).find((l) => l.nome === nome);
}

describe('Mapa de lojas: cadastro e edição', () => {
  it('"Importar planilha" é um link para /importar ao lado de "Cadastrar loja"', async () => {
    await renderizar();
    const link = screen.getByRole('link', { name: 'Importar planilha' });
    expect(link).toHaveAttribute('href', '/importar');
    expect(link.nextElementSibling).toBe(screen.getByRole('button', { name: 'Cadastrar loja' }));
  });

  it('"Cadastrar loja" abre o formulário vazio no lugar do mapa, com foco no nome', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Cadastrar loja' })).toBeInTheDocument();
    expect(formulario()).toHaveAccessibleName('Cadastrar loja');
    expect(screen.getByLabelText('Nome da loja')).toHaveFocus();
    expect(screen.getByLabelText('Nome da loja')).toHaveValue('');
    expect(screen.getByLabelText('Situação')).toHaveValue('ativa');
    expect(screen.getByLabelText('Etapa')).toHaveValue('');
    expect(screen.getByLabelText('Situação da implantação')).toHaveValue('aberto');
    // O formulário substitui o conteúdo e o botão do topo some.
    expect(screen.queryByRole('group', { name: /Mapa do Brasil/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cadastrar loja' })).not.toBeInTheDocument();
  });

  it('tem os campos do protótipo, com rótulos, limites, 27 estados e sugestões', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));

    const limites: Array<[string, number]> = [
      ['Nome da loja', 120],
      ['Cidade', 80],
      ['Código (opcional)', 40],
      ['Observação (opcional)', 500],
      ['Cliente', 80],
      ['Marca', 60],
      ['Montadora', 80],
    ];
    for (const [rotulo, limite] of limites) {
      expect(screen.getByLabelText(rotulo)).toHaveAttribute('maxlength', String(limite));
    }

    const estado = screen.getByLabelText('Estado');
    const opcoes = within(estado).getAllByRole('option');
    expect(opcoes).toHaveLength(28);
    expect(opcoes[0]).toHaveTextContent('Escolha…');
    expect(within(estado).getByRole('option', { name: 'Acre (AC)' })).toBeInTheDocument();
    expect(
      within(estado).getByRole('option', { name: 'Distrito Federal (DF)' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Inauguração')).toHaveAttribute('type', 'date');
    expect(
      within(screen.getByLabelText('Etapa')).getByRole('option', { name: 'Não acompanhada' }),
    ).toHaveValue('');
    expect(
      within(screen.getByLabelText('Risco')).getByRole('option', { name: 'Sem avaliação' }),
    ).toHaveValue('');
    expect(
      screen.getByRole('checkbox', { name: 'Escalada (precisa de decisão da liderança)' }),
    ).not.toBeChecked();
    expect(screen.getByRole('group', { name: 'Implantação (opcional)' })).toBeInTheDocument();
    expect(screen.getByText(/Não coloque dados pessoais/)).toBeInTheDocument();

    // Sugestões com os valores já usados (dados fictícios).
    const cliente = screen.getByLabelText('Cliente');
    const lista = document.getElementById(cliente.getAttribute('list') ?? '');
    expect(lista?.tagName).toBe('DATALIST');
    const valores = Array.from(lista?.querySelectorAll('option') ?? []).map((o) => o.value);
    expect(valores).toContain('Cliente Alfa');
    expect(new Set(valores).size).toBe(valores.length);
  });

  it('cada loja tem "Editar <nome>", que abre "Editar loja" preenchido', async () => {
    const { user } = await renderizar();
    await user.click(within(painel()).getByRole('button', { name: 'Editar Loja Vila Nova' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Editar loja' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome da loja')).toHaveValue('Loja Vila Nova');
    expect(screen.getByLabelText('Estado')).toHaveValue('SP');
    expect(screen.getByLabelText('Cidade')).toHaveValue('São Paulo');
    expect(screen.getByLabelText('Código (opcional)')).toHaveValue('LJ-003');
    expect(screen.getByLabelText('Situação')).toHaveValue('implantacao');
    expect(screen.getByLabelText('Observação (opcional)')).toHaveValue(
      'Terreno em fase de definição.',
    );
    expect(screen.getByLabelText('Etapa')).toHaveValue('planejamento');
    expect(screen.getByLabelText('Inauguração')).toHaveValue('2027-05-15');
    expect(screen.getByLabelText('Cliente')).toHaveValue('Cliente Alfa');
    expect(screen.getByLabelText('Marca')).toHaveValue('Marca Aurora');
    expect(screen.getByLabelText('Montadora')).toHaveValue('Montadora Exemplo Um');
    expect(screen.getByLabelText('Risco')).toHaveValue('baixo');
  });

  it('dados inválidos: erro junto a cada campo, foco no primeiro e nada é gravado', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));

    const nome = screen.getByLabelText('Nome da loja');
    const estado = screen.getByLabelText('Estado');
    expect(nome).toHaveAttribute('aria-invalid', 'true');
    expect(nome).toHaveAccessibleDescription('Informe o nome da loja.');
    expect(estado).toHaveAttribute('aria-invalid', 'true');
    expect(estado).toHaveAccessibleDescription('Escolha o estado.');
    expect(screen.getByLabelText('Cidade')).not.toHaveAttribute('aria-invalid');
    expect(nome).toHaveFocus();
    // Continua no formulário e nada foi gravado.
    expect(formulario()).toBeInTheDocument();
    expect(await listarLojas()).toHaveLength(27);

    // Corrigir o nome limpa o erro dele; o foco vai para o próximo com erro.
    await user.type(nome, '   ');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    expect(nome).toHaveAccessibleDescription('Informe o nome da loja.');
    await user.clear(nome);
    await user.type(nome, 'Loja Teste');
    expect(nome).not.toHaveAttribute('aria-invalid');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    expect(estado).toHaveFocus();
    expect(estado).toHaveAttribute('aria-invalid', 'true');
    expect(await listarLojas()).toHaveLength(27);
  });

  it('salvar uma loja nova grava, fecha, seleciona o estado, confirma e persiste', async () => {
    const { user, tela } = await renderizar();
    expect(within(mapa()).getByRole('button', { name: /^Acre:/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), '  Loja Rio Branco  ');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.type(screen.getByLabelText('Cidade'), 'Rio Branco');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));

    expect(await screen.findByText('Loja "Loja Rio Branco" cadastrada em Acre.')).toBe(
      confirmacao(),
    );
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    // A URL (com o estado) muda logo depois da confirmação.
    await waitFor(() =>
      expect(within(mapa()).getByRole('button', { name: /^Acre:/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
    expect(
      within(painel()).getByRole('heading', { level: 2, name: 'Lojas no Acre' }),
    ).toBeInTheDocument();
    expect(await within(painel()).findByText(/^1 loja/)).toBeInTheDocument();
    expect(within(painel()).getByText('Loja Rio Branco')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Resumo das lojas' })).toHaveTextContent(
      'Lojas28em todo o Brasil',
    );
    expect(screen.getByRole('button', { name: 'Cadastrar loja' })).toHaveFocus();

    expect(await lojaSalva('Loja Rio Branco')).toMatchObject({
      uf: 'AC',
      cidade: 'Rio Branco',
      situacao: 'ativa',
    });

    // Recarregar a página: a loja continua no mapa.
    tela.unmount();
    render(
      <MemoryRouter initialEntries={[URL_BRASIL_TODO]}>
        <MapaLojas />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Loja Rio Branco')).toBeInTheDocument();
  });

  it('cadastro e edição gravam endereço e CEP (opcionais; CEP com máscara)', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    expect(screen.getByLabelText('Endereço (opcional)')).toHaveAttribute('maxlength', '120');
    expect(screen.getByLabelText('CEP (opcional)')).toHaveAttribute('placeholder', '00000-000');
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Com Endereco');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.type(screen.getByLabelText('Endereço (opcional)'), '  Rua Ficticia, 10  ');
    await user.type(screen.getByLabelText('CEP (opcional)'), '69900100');
    expect(screen.getByLabelText('CEP (opcional)')).toHaveValue('69900-100');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText(/Loja "Loja Com Endereco" cadastrada/);
    expect(await lojaSalva('Loja Com Endereco')).toMatchObject({
      endereco: 'Rua Ficticia, 10',
      cep: '69900-100',
    });

    // Edição: o formulário abre preenchido e a troca é gravada
    await user.click(
      await within(painel()).findByRole('button', { name: 'Editar Loja Com Endereco' }),
    );
    expect(screen.getByLabelText('Endereço (opcional)')).toHaveValue('Rua Ficticia, 10');
    expect(screen.getByLabelText('CEP (opcional)')).toHaveValue('69900-100');
    const cep = screen.getByLabelText('CEP (opcional)');
    await user.clear(cep);
    await user.type(cep, '69900');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    expect(cep).toHaveAccessibleDescription('Use um CEP com 8 números (00000-000).');
    expect(cep).toHaveFocus();
    await user.clear(cep);
    await user.type(cep, '69900200');
    await user.clear(screen.getByLabelText('Endereço (opcional)'));
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText('Loja "Loja Com Endereco" atualizada.');
    const depois = await lojaSalva('Loja Com Endereco');
    expect(depois?.cep).toBe('69900-200');
    expect(depois?.endereco).toBeUndefined();
  });

  it('cadastro sem endereço e CEP continua válido', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Sem Endereco');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText(/Loja "Loja Sem Endereco" cadastrada/);
    const loja = await lojaSalva('Loja Sem Endereco');
    expect(loja?.endereco).toBeUndefined();
    expect(loja?.cep).toBeUndefined();
  });

  it('o botão do painel cadastra já no estado selecionado', async () => {
    const { user } = await renderizar();
    await user.click(within(mapa()).getByRole('button', { name: /^Goiás:/ }));
    await user.click(within(painel()).getByRole('button', { name: 'Cadastrar loja em GO' }));
    expect(screen.getByLabelText('Estado')).toHaveValue('GO');
  });

  it('editar grava as mudanças, mantém o id e confirma', async () => {
    const { user } = await renderizar();
    const antes = await lojaSalva('Loja Centro');
    await user.click(within(painel()).getByRole('button', { name: 'Editar Loja Centro' }));
    const nome = screen.getByLabelText('Nome da loja');
    await user.clear(nome);
    await user.type(nome, 'Loja Centro Histórico');
    await user.selectOptions(screen.getByLabelText('Situação'), 'pausada');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));

    expect(await screen.findByText('Loja "Loja Centro Histórico" atualizada.')).toBe(confirmacao());
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(within(mapa()).getByRole('button', { name: /^São Paulo:/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
    expect(await screen.findByText('Loja Centro Histórico')).toBeInTheDocument();
    const depois = await lojaSalva('Loja Centro Histórico');
    expect(depois).toMatchObject({ id: antes?.id, situacao: 'pausada', codigo: 'LJ-001' });
    expect(await listarLojas()).toHaveLength(27);
  });

  it('editar pelo Mapa preserva numero, tipo_projeto e demais campos fora do formulário', async () => {
    const criada = await criarLoja({
      nome: 'Loja Preservada',
      uf: 'AC',
      cidade: 'Rio Branco',
      situacao: 'ativa',
      marca: 'Marca Ficticia',
      montadora: 'Montadora Ficticia',
      numero: '123',
      tipo_projeto: 'reforma',
      endereco: 'Rua Ficticia, 10',
      cep: '69900-100',
      observacao: 'Observação ficticia',
    });
    const { user } = await renderizar();
    await user.click(
      await within(painel()).findByRole('button', { name: 'Editar Loja Preservada' }),
    );
    const nome = screen.getByLabelText('Nome da loja');
    await user.clear(nome);
    await user.type(nome, 'Loja Preservada 2');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText('Loja "Loja Preservada 2" atualizada.');

    const depois = (await listarLojas()).find((l) => l.id === criada.id);
    expect(depois).toMatchObject({
      nome: 'Loja Preservada 2',
      numero: '123',
      tipo_projeto: 'reforma',
      marca: 'Marca Ficticia',
      montadora: 'Montadora Ficticia',
      endereco: 'Rua Ficticia, 10',
      cep: '69900-100',
      observacao: 'Observação ficticia',
    });
  });

  it('editar pelo Mapa ainda permite limpar observação, endereço e CEP', async () => {
    const criada = await criarLoja({
      nome: 'Loja Limpeza',
      uf: 'AC',
      cidade: 'Rio Branco',
      situacao: 'ativa',
      numero: '77',
      tipo_projeto: 'abertura',
      endereco: 'Rua Ficticia, 20',
      cep: '69900-100',
      observacao: 'Texto ficticio',
    });
    const { user } = await renderizar();
    await user.click(await within(painel()).findByRole('button', { name: 'Editar Loja Limpeza' }));
    await user.clear(screen.getByLabelText('Endereço (opcional)'));
    await user.clear(screen.getByLabelText('CEP (opcional)'));
    await user.clear(screen.getByLabelText(/Observa/));
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText('Loja "Loja Limpeza" atualizada.');

    const depois = (await listarLojas()).find((l) => l.id === criada.id);
    expect(depois?.endereco).toBeUndefined();
    expect(depois?.cep).toBeUndefined();
    expect(depois?.observacao).toBeUndefined();
    expect(depois).toMatchObject({ numero: '77', tipo_projeto: 'abertura' });
  });

  it('"Cancelar" fecha sem gravar e devolve o foco', async () => {
    const { user } = await renderizar();
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Descartada');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cadastrar loja' })).toHaveFocus();
    expect(await listarLojas()).toHaveLength(27);
    expect(await lojaSalva('Loja Descartada')).toBeUndefined();

    // Na edição, o foco volta ao botão de editar da loja.
    await user.click(within(painel()).getByRole('button', { name: 'Editar Loja Centro' }));
    await user.clear(screen.getByLabelText('Nome da loja'));
    await user.type(screen.getByLabelText('Nome da loja'), 'Outro nome');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(within(painel()).getByRole('button', { name: 'Editar Loja Centro' })).toHaveFocus();
    expect(await lojaSalva('Outro nome')).toBeUndefined();
  });

  it('situação da implantação só é gravada quando há etapa', async () => {
    const { user } = await renderizar();

    // Sem etapa: a situação escolhida é ignorada.
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Sem Etapa');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.selectOptions(screen.getByLabelText('Situação da implantação'), 'concluida');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText(/Loja "Loja Sem Etapa" cadastrada/);
    const semEtapa = await lojaSalva('Loja Sem Etapa');
    expect(semEtapa).toBeDefined();
    expect(semEtapa).not.toHaveProperty('etapa');
    expect(semEtapa).not.toHaveProperty('situacao_impl');

    // Com etapa: grava a situação (padrão "Em aberto").
    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Com Etapa');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.selectOptions(screen.getByLabelText('Etapa'), 'obras');
    await user.click(screen.getByRole('checkbox', { name: /Escalada/ }));
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText(/Loja "Loja Com Etapa" cadastrada/);
    expect(await lojaSalva('Loja Com Etapa')).toMatchObject({
      etapa: 'obras',
      situacao_impl: 'aberto',
      escalada: true,
    });

    // Tirar a etapa de uma loja acompanhada remove a situação da implantação.
    await user.click(screen.getByRole('button', { name: 'Limpar estado selecionado' }));
    await user.click(within(painel()).getByRole('button', { name: 'Editar Loja Vila Nova' }));
    await user.selectOptions(screen.getByLabelText('Etapa'), '');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));
    await screen.findByText('Loja "Loja Vila Nova" atualizada.');
    const vilaNova = await lojaSalva('Loja Vila Nova');
    expect(vilaNova).not.toHaveProperty('etapa');
    expect(vilaNova).not.toHaveProperty('situacao_impl');
  });

  it('erro do serviço aparece como alerta e o formulário continua aberto', async () => {
    const { user } = await renderizar();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('armazenamento cheio');
    });

    await user.click(screen.getByRole('button', { name: 'Cadastrar loja' }));
    await user.type(screen.getByLabelText('Nome da loja'), 'Loja Sem Espaço');
    await user.selectOptions(screen.getByLabelText('Estado'), 'AC');
    await user.click(screen.getByRole('button', { name: 'Salvar loja' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar a loja.');
    expect(formulario()).toBeInTheDocument();
    expect(screen.getByLabelText('Nome da loja')).toHaveValue('Loja Sem Espaço');
    expect(screen.getByRole('button', { name: 'Salvar loja' })).toBeEnabled();

    vi.restoreAllMocks();
    expect(await lojaSalva('Loja Sem Espaço')).toBeUndefined();
  });
});
