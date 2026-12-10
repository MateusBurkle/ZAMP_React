/**
 * Testes da tela Importar planilha (/importar). Serviços reais, armazenamento limpo a cada teste
 * e planilhas FICTÍCIAS montadas em memória (nunca a planilha real do usuário).
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { listarLojas, obterLojasEmImplantacao, criarLoja } from '../../servicos/lojas-servico.ts';
import {
  construirXlsxFicticio,
  type ValorFicticio,
} from '../../utilitarios/xlsx-ficticio-teste.ts';
import ImportarPlanilha from './ImportarPlanilha.tsx';

const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const CABECALHO = [
  'LOJA',
  'CIDADE',
  'UF',
  'BKN/PLKN/STARN',
  'MARCA',
  'INAUGURAÇÃO',
  'PROJETO',
  'INAUGURADA?',
  'E-MAIL',
  'GERENTE REGIONAL',
  'CNPJ',
  'DVR',
  'CAPEX',
  'ENDEREÇO',
  'CEP',
];

const SENSIVEIS = {
  'GERENTE REGIONAL': 'Pessoa Ficticia Zeta',
  CNPJ: 'CNPJ-FICTICIO-000111',
  DVR: 'senha-ficticia-xyz',
  CAPEX: 'R$ 987.654,32 FICTICIO',
};

function linha(valores: Record<string, ValorFicticio>): ValorFicticio[] {
  const todos: Record<string, ValorFicticio> = { ...SENSIVEIS, ...valores };
  return CABECALHO.map((c) => todos[c] ?? null);
}

const NOVA_A = linha({
  LOJA: 'Loja Ficticia Alfa',
  CIDADE: 'Cidade Alfa',
  UF: 'SP',
  'BKN/PLKN/STARN': 101,
  MARCA: 'BKB',
  INAUGURAÇÃO: '2027-03-15',
  PROJETO: 'ABERTURAS',
  ENDEREÇO: 'Rua Ficticia Alfa, 123',
  CEP: '01310-100',
});
const NOVA_B = linha({
  LOJA: 'Loja Ficticia Beta',
  CIDADE: 'Cidade Beta',
  UF: 'RJ',
  'BKN/PLKN/STARN': 202,
  MARCA: 'SBUX',
  INAUGURAÇÃO: '2027-04-01',
  PROJETO: 'REFM',
  CEP: '12345',
});
const COM_ERRO = linha({
  LOJA: 'Loja Ficticia Gama',
  CIDADE: 'Cidade Gama',
  UF: 'SX',
  'BKN/PLKN/STARN': 303,
  MARCA: 'PLK',
});
const REPETIDA = NOVA_A;

function arquivoXlsx(
  abas: Parameters<typeof construirXlsxFicticio>[0],
  nome = 'lojas_ficticias.xlsx',
) {
  return new File([construirXlsxFicticio(abas) as BlobPart], nome, { type: TIPO_XLSX });
}

function planilhaPadrao() {
  return arquivoXlsx([
    { nome: 'DADOS FICTICIOS', linhas: [CABECALHO, NOVA_A, NOVA_B, COM_ERRO, REPETIDA] },
    { nome: 'ABA OCULTA', estado: 'hidden', linhas: [CABECALHO, NOVA_B] },
  ]);
}

function renderizar() {
  const user = userEvent.setup({ applyAccept: false });
  render(
    <MemoryRouter initialEntries={['/importar']}>
      <Routes>
        <Route path="/importar" element={<ImportarPlanilha />} />
        <Route path="/mapa" element={<p>Mapa de lojas (tela)</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

const entrada = () => screen.getByLabelText('Arquivo da planilha (.xlsx)');

async function ateAPrevia(user: ReturnType<typeof userEvent.setup>, arquivo = planilhaPadrao()) {
  await user.upload(entrada(), arquivo);
  await screen.findByText('Escolha a aba que tem as lojas');
  await user.click(screen.getByRole('button', { name: 'Ver prévia' }));
  await screen.findByText('Prévia da importação');
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Importar planilha: arquivo', () => {
  it('mostra o estado inicial, as etapas e o aviso de privacidade', () => {
    renderizar();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Importar planilha' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar ao Mapa de lojas' })).toHaveAttribute(
      'href',
      '/mapa',
    );
    const etapas = screen.getByRole('list', { name: 'Etapas da importação' });
    expect(
      within(etapas)
        .getAllByRole('listitem')
        .map((e) => e.textContent?.replace(/\s*\(concluída\)/, '')),
    ).toEqual(['1Arquivo', '2Aba', '3Prévia', '4Resultado']);
    expect(within(etapas).getByText('Arquivo').closest('li')).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByText('O arquivo é lido só no seu navegador.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escolher arquivo' })).toBeInTheDocument();
  });

  it('recusa arquivo que não é .xlsx e mostra o nome do arquivo recusado', async () => {
    const user = renderizar();
    await user.upload(entrada(), new File(['x'], 'relatorio_exemplo.xls'));
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('O arquivo não é uma planilha .xlsx válida');
    expect(alerta).toHaveTextContent('relatorio_exemplo.xls');
    expect(alerta).toHaveTextContent('Nada foi gravado');
    expect(screen.getByRole('button', { name: 'Escolher outro arquivo' })).toBeInTheDocument();
  });

  it('recusa .xlsx corrompido', async () => {
    const user = renderizar();
    await user.upload(entrada(), new File([new Uint8Array([1, 2, 3])], 'quebrado.xlsx'));
    expect(await screen.findByRole('alert')).toHaveTextContent('quebrado.xlsx');
  });

  it('sem aba visível reconhecida: explica e oferece escolher outro arquivo', async () => {
    const user = renderizar();
    await user.upload(
      entrada(),
      arquivoXlsx([
        { nome: 'OCULTA', estado: 'hidden', linhas: [CABECALHO, NOVA_A] },
        {
          nome: 'SEM COLUNAS',
          linhas: [
            ['Coisa', 'Outra'],
            ['a', 'b'],
          ],
        },
      ]),
    );
    expect(
      await screen.findByText('Nenhuma aba visível reconhecida', { selector: 'b' }),
    ).toBeInTheDocument();
    expect(screen.getByText('O que a aba precisa ter')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver prévia' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escolher outro arquivo' })).toBeInTheDocument();
  });
});

describe('Importar planilha: aba e prévia', () => {
  it('lista só a aba visível reconhecida e só abre a prévia ao clicar em Ver prévia', async () => {
    const user = renderizar();
    await user.upload(entrada(), planilhaPadrao());
    await screen.findByText('Escolha a aba que tem as lojas');
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(1);
    expect(radios[0]).toBeChecked();
    expect(screen.getByText('DADOS FICTICIOS')).toBeInTheDocument();
    expect(screen.queryByText('ABA OCULTA')).not.toBeInTheDocument();
    expect(screen.queryByText('Prévia da importação')).not.toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Etapas da importação' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver prévia' }));
    expect(await screen.findByText('Prévia da importação')).toBeInTheDocument();
  });

  it('prévia: KPIs, colunas reconhecidas e ignoradas (só nomes), sem valores sensíveis', async () => {
    const user = renderizar();
    await ateAPrevia(user);
    const kpis = screen.getByRole('region', { name: 'Resumo da prévia' });
    expect(within(kpis).getByRole('button', { name: /^Linhas lidas: 4/ })).toBeInTheDocument();
    expect(within(kpis).getByRole('button', { name: /^Novas: 2/ })).toBeInTheDocument();
    expect(within(kpis).getByRole('button', { name: /^Com erro: 1/ })).toBeInTheDocument();
    expect(within(kpis).getByRole('button', { name: /^Ignoradas: 1/ })).toBeInTheDocument();

    const reconhecidas = screen.getByRole('list', { name: 'Colunas reconhecidas' });
    expect(within(reconhecidas).getByText('Marca')).toBeInTheDocument();
    expect(within(reconhecidas).getByText('Endereço')).toBeInTheDocument();
    expect(within(reconhecidas).getByText('CEP')).toBeInTheDocument();
    expect(within(reconhecidas).queryByText('em breve')).not.toBeInTheDocument();

    const ignoradas = screen.getByRole('list', { name: 'Colunas ignoradas' });
    expect(within(ignoradas).getByText('DVR')).toBeInTheDocument();
    expect(within(ignoradas).getByText('credenciais')).toBeInTheDocument();
    const corpo = document.body.textContent ?? '';
    for (const valor of Object.values(SENSIVEIS)) expect(corpo).not.toContain(valor);
  });

  it('linhas com erro mostram o motivo e o KPI filtra a tabela', async () => {
    const user = renderizar();
    await ateAPrevia(user);
    expect(screen.getByText(/1 linha com erro não será importada/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Com erro: 1/ }));
    const tabela = screen.getByRole('table');
    expect(within(tabela).getAllByRole('row')).toHaveLength(2);
    expect(within(tabela).getByText('UF inválida')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remover o filtro Com erro' })).toBeInTheDocument();
    // Clicar de novo no KPI desfaz o filtro
    await user.click(screen.getByRole('button', { name: /^Com erro: 1/ }));
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
  });

  it('loja existente: mostra "atual → novo" e a caixa Sobrescrever vem desmarcada', async () => {
    await criarLoja({
      nome: 'Nome Antigo',
      uf: 'SP',
      cidade: 'Cidade Alfa',
      situacao: 'implantacao',
      marca: 'BKB',
      numero: '101',
      tipo_projeto: 'reforma',
    });
    const user = renderizar();
    await ateAPrevia(user);
    const caixa = screen.getByRole('checkbox', { name: /Sobrescrever a linha 2/ });
    expect(caixa).not.toBeChecked();
    expect(screen.getByText('Nome Antigo')).toBeInTheDocument();
    expect(screen.getAllByText('será preenchido').length).toBeGreaterThan(0);
    expect(screen.getAllByText('mantido').length).toBeGreaterThan(0);
    await user.click(caixa);
    expect(caixa).toBeChecked();
    expect(screen.getAllByText('será trocado').length).toBeGreaterThan(0);
    // Só as linhas com troca têm a caixa
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
  });

  it('endereço e CEP: diferença "atual → novo" na linha Atualizar e aviso de CEP inválido sem bloquear', async () => {
    await criarLoja({
      nome: 'Nome Antigo',
      uf: 'SP',
      cidade: 'Cidade Alfa',
      situacao: 'implantacao',
      marca: 'BKB',
      numero: '101',
      endereco: 'Rua Antiga, 1',
    });
    const user = renderizar();
    await ateAPrevia(user);
    expect(screen.getByText('Rua Antiga, 1')).toBeInTheDocument();
    expect(screen.getByText('Rua Ficticia Alfa, 123')).toBeInTheDocument();
    expect(screen.getByText('01310-100')).toBeInTheDocument();
    // A linha da loja B entra com aviso (não é erro): continuam 2 novas/atualizar e 1 erro de UF
    expect(screen.getByText('CEP inválido, não importado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Com erro: 1/ })).toBeInTheDocument();
  });

  it('com 0 linhas válidas o botão fica desabilitado', async () => {
    const user = renderizar();
    await ateAPrevia(
      user,
      arquivoXlsx([{ nome: 'DADOS FICTICIOS', linhas: [CABECALHO, COM_ERRO] }]),
    );
    expect(screen.getByText('Nenhuma linha válida para importar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Importar 0 lojas' })).toBeDisabled();
  });
});

describe('Importar planilha: confirmar e resultado', () => {
  it('confirma no diálogo, grava (loja nova entra em Implantações) e mostra o resultado', async () => {
    const user = renderizar();
    await ateAPrevia(user);
    await user.click(screen.getByRole('button', { name: 'Importar 2 lojas' }));
    const dialogo = await screen.findByRole('dialog', { name: 'Importar 2 lojas?' });
    expect(
      within(dialogo).getByText(/lojas_ficticias\.xlsx · aba DADOS FICTICIOS/),
    ).toBeInTheDocument();
    expect(within(dialogo).getByText(/nenhum valor existente será trocado/)).toBeInTheDocument();
    expect(await listarLojas().then((l) => l.filter((x) => x.marca === 'BKB'))).toHaveLength(0);

    await user.click(within(dialogo).getByRole('button', { name: 'Importar 2 lojas' }));
    expect(await screen.findByRole('heading', { name: '2 lojas importadas' })).toBeInTheDocument();
    const totais = screen.getByRole('list', { name: 'Totais da importação' });
    expect(within(totais).getByText('novas').previousSibling).toHaveTextContent('2');
    expect(screen.getByRole('link', { name: 'Ver no Mapa de lojas' })).toHaveAttribute(
      'href',
      '/mapa',
    );

    const lojas = await listarLojas();
    const alfa = lojas.find((l) => l.numero === '101');
    expect(alfa).toMatchObject({
      nome: 'Loja Ficticia Alfa',
      situacao: 'implantacao',
      etapa: 'planejamento',
    });
    expect(obterLojasEmImplantacao(lojas).some((l) => l.id === alfa?.id)).toBe(true);
  });

  it('Cancelar no diálogo não grava nada e Esc fecha', async () => {
    const user = renderizar();
    await ateAPrevia(user);
    await user.click(screen.getByRole('button', { name: 'Importar 2 lojas' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar' }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect((await listarLojas()).some((l) => l.numero === '101')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Importar 2 lojas' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('Sobrescrever marcado vale só na linha marcada e aparece no diálogo', async () => {
    const existente = await criarLoja({
      nome: 'Nome Antigo',
      uf: 'SP',
      cidade: 'Cidade Alfa',
      situacao: 'implantacao',
      marca: 'BKB',
      numero: '101',
    });
    const user = renderizar();
    await ateAPrevia(user);
    await user.click(screen.getByRole('checkbox', { name: /Sobrescrever a linha 2/ }));
    await user.click(screen.getByRole('button', { name: 'Importar 2 lojas' }));
    const dialogo = await screen.findByRole('dialog');
    expect(within(dialogo).getByText(/em 1 linha com Sobrescrever marcado/)).toBeInTheDocument();
    await user.click(within(dialogo).getByRole('button', { name: 'Importar 2 lojas' }));
    await screen.findByRole('heading', { name: '2 lojas importadas' });
    const atual = (await listarLojas()).find((l) => l.id === existente.id);
    expect(atual?.nome).toBe('Loja Ficticia Alfa');
    // Loja existente não ganha etapa
    expect(atual?.etapa).toBeUndefined();
  });

  it('Cancelar na prévia volta ao Mapa de lojas', async () => {
    const user = renderizar();
    await ateAPrevia(user);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await screen.findByText('Mapa de lojas (tela)')).toBeInTheDocument();
  });
});
