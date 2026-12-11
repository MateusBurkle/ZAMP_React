/**
 * Testes da HORSE da loja (/lojas/:id/horse). Usa os serviços reais com o armazenamento do
 * navegador limpo a cada teste. Lojas fictícias criadas em cada teste.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { atualizarSituacaoItem, gerarChecklist } from '../../servicos/checklist-servico.ts';
import { CHAVE_HORSE, obterRegistroHorse } from '../../servicos/horse-servico.ts';
import { criarLoja, obterLoja, type DadosLoja } from '../../servicos/lojas-servico.ts';
import { definirRegra } from '../../servicos/regras-prazo-servico.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import HorseLoja from './HorseLoja.tsx';

beforeEach(() => {
  window.localStorage.clear();
});

const base: DadosLoja = {
  nome: 'Loja Vila das Palmeiras',
  uf: 'SP',
  cidade: 'São Paulo',
  situacao: 'implantacao',
  marca: 'Burger King',
  numero: '0421',
  inauguracao: '2026-12-22',
};

const criar = (extra: Partial<DadosLoja> = {}) => criarLoja({ ...base, ...extra });

function abrir(id: string, state?: unknown) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[{ pathname: `/lojas/${id}/horse`, state }]}>
      <Routes>
        <Route path="/lojas/:id/horse" element={<HorseLoja />} />
        <Route path="/lojas/:id" element={<p>Tela da ficha</p>} />
        <Route path="/lojas/:id/checklist" element={<p>Tela do checklist</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

async function abrirPronta(id: string) {
  const user = abrir(id);
  await screen.findByRole('heading', { level: 1, name: 'HORSE da loja' });
  await screen.findByRole('region', { name: 'Resumo da HORSE' });
  return user;
}

const resumo = () => screen.getByRole('region', { name: 'Resumo da HORSE' });
const cartao = (nome: string) => screen.getByRole('region', { name: nome });

async function conferirTudo(lojaId: string) {
  await gerarChecklist(lojaId);
  for (const item of ['separacao-equipamentos', 'id-sitef', 'ip']) {
    await atualizarSituacaoItem(lojaId, item, 'concluido');
  }
}

async function marcarTodasAsCaixas(user: ReturnType<typeof userEvent.setup>) {
  for (const caixa of screen.getAllByRole('checkbox')) {
    if (!(caixa as HTMLInputElement).checked) await user.click(caixa);
  }
}

async function escolherReferencia(user: ReturnType<typeof userEvent.setup>, nome: string) {
  await user.click(screen.getByRole('button', { name: /^(Buscar|Trocar) loja$/ }));
  const dialogo = await screen.findByRole('dialog', { name: 'Buscar loja de referência' });
  await user.type(within(dialogo).getByRole('textbox', { name: 'Buscar lojas' }), nome);
  await user.click(within(dialogo).getByRole('radio', { name: new RegExp(nome) }));
  await user.click(within(dialogo).getByRole('button', { name: 'Usar esta loja' }));
}

describe('HorseLoja: estados', () => {
  it('carregando: aria-busy e esqueleto; depois mostra a tela', async () => {
    const loja = await criar();
    const { container } = render(
      <MemoryRouter initialEntries={[`/lojas/${loja.id}/horse`]}>
        <Routes>
          <Route path="/lojas/:id/horse" element={<HorseLoja />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(container.querySelector('.hs-tela')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.ficha-esqueleto')).not.toBeNull();
    await screen.findByRole('region', { name: 'Resumo da HORSE' });
    expect(container.querySelector('.hs-tela')).toHaveAttribute('aria-busy', 'false');
  });

  it('loja inexistente: "Loja não encontrada"', async () => {
    abrir('nao-existe');
    expect(await screen.findByRole('heading', { name: 'Loja não encontrada' })).toBeInTheDocument();
  });

  it('vazio: conferência inicial, atalhos para os sete blocos, sem pendência numerada', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    expect(screen.getByRole('heading', { level: 1, name: 'HORSE da loja' })).toBeInTheDocument();
    expect(screen.getByText('Conferência operacional')).toBeInTheDocument();
    expect(within(resumo()).getByText('Aguardando dados')).toBeInTheDocument();
    const falta = cartao('O que falta');
    expect(within(falta).getByText('Conferência inicial')).toBeInTheDocument();
    expect(
      within(falta).getByText(
        'Nenhum item foi conferido. Comece pelos blocos abaixo e selecione a loja de referência.',
      ),
    ).toBeInTheDocument();
    expect(
      within(falta)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual([
      'Dados cadastrais',
      'Funcionamento',
      'Equipamentos',
      'Rede',
      'Fiscal',
      'Loja de referência',
      'Acessos BK Office',
    ]);
    expect(screen.queryByRole('button', { name: 'Marcar como enviada' })).toBeNull();
  });

  it('resumo: marca, loja, prazo D-9 em dias úteis, destino e-Deploy e situação', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    const r = within(resumo());
    expect(r.getByText('Burger King')).toBeInTheDocument();
    expect(r.getByText('Loja Vila das Palmeiras')).toBeInTheDocument();
    expect(r.getByText('BK 0421 · SP')).toBeInTheDocument();
    expect(r.getByText('09/12/2026')).toBeInTheDocument();
    expect(r.getByText('D-9 · dias úteis antes da inauguração')).toBeInTheDocument();
    expect(r.getByText('e-Deploy')).toBeInTheDocument();
  });

  it('usa a regra e-Deploy das Regras de prazo quando definida', async () => {
    await definirRegra('e-deploy', '5');
    const loja = await criar();
    await abrirPronta(loja.id);
    const r = within(resumo());
    expect(r.getByText('15/12/2026')).toBeInTheDocument();
    expect(r.getByText('D-5 · dias úteis antes da inauguração')).toBeInTheDocument();
  });

  it('sem inauguração: "Defina a inauguração" com link para a ficha', async () => {
    const loja = await criar({ marca: 'Subway', numero: '0148', inauguracao: undefined });
    await abrirPronta(loja.id);
    const r = within(resumo());
    expect(r.getByText('Defina a inauguração')).toBeInTheDocument();
    expect(r.getByText('Sem data cadastrada')).toBeInTheDocument();
    expect(r.getByText('SW 0148 · SP')).toBeInTheDocument();
    expect(r.getByText('e-Deploy')).toBeInTheDocument();
    const link = r.getByRole('link', { name: /Definir a inauguração na ficha/ });
    expect(link).toHaveAttribute('href', `/lojas/${loja.id}`);
  });

  it('"Voltar para a ficha da loja" leva a /lojas/:id', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    const voltar = screen.getByRole('link', { name: 'Voltar para a ficha da loja' });
    expect(voltar).toHaveAttribute('href', `/lojas/${loja.id}`);
    await user.click(voltar);
    expect(await screen.findByText('Tela da ficha')).toBeInTheDocument();
  });
});

describe('HorseLoja: Padrões aplicados e Arredondar', () => {
  it('mostra os padrões somente leitura e Arredondar Sim para SP, com o motivo', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    const padroes = cartao('Padrões aplicados');
    const p = within(padroes);
    expect(p.getByText('Somente leitura')).toBeInTheDocument();
    for (const [rotulo, valor] of [
      ['Tecnologia fiscal', 'NFC'],
      ['Configuração do SID Token', '2'],
      ['Regime tributário', 'Lucro Real'],
      ['OP Wi-Fi', 'Sim'],
      ['Interface de preços', 'Sim'],
      ['Bloqueio por tempo', '0'],
    ] as const) {
      expect(p.getByText(rotulo).nextElementSibling).toHaveTextContent(valor);
    }
    expect(p.getByText('Arredondar').nextElementSibling).toHaveTextContent('Sim · UF SP');
    expect(
      p.getByText(
        'Arredondar é definido pela UF da loja. São Paulo (SP) está na lista de estados que arredondam.',
      ),
    ).toBeInTheDocument();
    expect(within(padroes).queryByRole('textbox')).toBeNull();
    expect(within(padroes).queryByRole('checkbox')).toBeNull();
  });

  it('Arredondar Não fora da lista de UFs', async () => {
    const loja = await criar({ uf: 'BA', cidade: 'Salvador' });
    await abrirPronta(loja.id);
    const p = within(cartao('Padrões aplicados'));
    expect(p.getByText('Arredondar').nextElementSibling).toHaveTextContent('Não · UF BA');
    expect(
      p.getByText(/Bahia \(BA\) não está na lista de estados que arredondam/),
    ).toBeInTheDocument();
  });
});

describe('HorseLoja: conferência dos itens', () => {
  it('os sete blocos e seus itens, todos pendentes no início', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    for (const bloco of [
      'Dados cadastrais',
      'Funcionamento',
      'Equipamentos',
      'Rede',
      'Fiscal',
      'Loja de referência',
      'Acessos BK Office',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: bloco })).toBeInTheDocument();
    }
    // 16 caixas próprias: dados 2, funcionamento 4, equipamentos 5, rede 2, fiscal 3, BK 2 = 18
    expect(screen.getAllByRole('checkbox')).toHaveLength(18);
    expect(screen.getByRole('checkbox', { name: 'Bump bar' })).not.toBeChecked();
    // 18 caixas + separação + ID CTF/SiTef + IP + loja de referência = 22 selos Pendente
    expect(screen.getAllByText('Pendente')).toHaveLength(22);
    expect(screen.queryByText('Conferido')).toBeNull();
  });

  it('o rótulo do item é o nome acessível da caixa; conferir grava e atualiza "O que falta"', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    const caixa = screen.getByRole('checkbox', { name: 'Certificado fiscal' });
    await user.click(caixa);
    expect(caixa).toBeChecked();
    expect(within(cartao('Fiscal')).getAllByText('Conferido')).toHaveLength(1);
    expect((await obterRegistroHorse(loja.id)).conferidos).toEqual(['certificado-fiscal']);
    const falta = cartao('O que falta');
    expect(within(falta).getByText('21 pendências')).toBeInTheDocument();
    expect(within(falta).queryByText('Conferência inicial')).toBeNull();
    expect(within(falta).queryByRole('button', { name: 'Certificado fiscal' })).toBeNull();
    expect(within(falta).getByRole('button', { name: 'Bump bar' })).toBeInTheDocument();

    await user.click(caixa);
    expect(caixa).not.toBeChecked();
    expect((await obterRegistroHorse(loja.id)).conferidos).toEqual([]);
  });

  it('as conferências persistem ao reabrir a tela', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    await user.click(screen.getByRole('checkbox', { name: 'POS' }));
    await waitFor(async () => {
      expect((await obterRegistroHorse(loja.id)).conferidos).toEqual(['pos']);
    });
    document.body.innerHTML = '';
    await abrirPronta(loja.id);
    expect(screen.getByRole('checkbox', { name: 'POS' })).toBeChecked();
  });

  it('itens do checklist não têm caixa: mostram o estado lido e "Ver no checklist"', async () => {
    const loja = await criar();
    await gerarChecklist(loja.id);
    await atualizarSituacaoItem(loja.id, 'ip', 'concluido');
    const user = await abrirPronta(loja.id);
    expect(screen.queryByRole('checkbox', { name: 'IP' })).toBeNull();
    expect(screen.queryByRole('checkbox', { name: 'ID CTF/SiTef' })).toBeNull();
    const rede = within(cartao('Rede'));
    const linhaIp = rede.getByText('IP').closest('li') as HTMLElement;
    expect(within(linhaIp).getByText('Conferido')).toBeInTheDocument();
    const linhaSitef = rede.getByText('ID CTF/SiTef').closest('li') as HTMLElement;
    expect(within(linhaSitef).getByText('Pendente')).toBeInTheDocument();
    const ver = within(linhaSitef).getByRole('link', { name: 'Ver no checklist: ID CTF/SiTef' });
    expect(ver).toHaveAttribute('href', `/lojas/${loja.id}/checklist`);
    const equipamentos = within(cartao('Equipamentos'));
    expect(
      equipamentos.getByRole('link', { name: 'Separação de equipamentos no checklist' }),
    ).toHaveAttribute('href', `/lojas/${loja.id}/checklist`);
    await user.click(ver);
    expect(await screen.findByText('Tela do checklist')).toBeInTheDocument();
  });

  it('atalho de "O que falta" leva o foco ao controle do item', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    await user.click(screen.getByRole('checkbox', { name: 'POS' }));
    await user.click(
      within(cartao('O que falta')).getByRole('button', { name: 'Certificado fiscal' }),
    );
    expect(screen.getByRole('checkbox', { name: 'Certificado fiscal' })).toHaveFocus();
    await user.click(within(cartao('O que falta')).getByRole('button', { name: 'ID CTF/SiTef' }));
    expect(screen.getByRole('link', { name: 'Ver no checklist: ID CTF/SiTef' })).toHaveFocus();
    await user.click(
      within(cartao('O que falta')).getByRole('button', { name: 'Loja de referência' }),
    );
    expect(screen.getByRole('button', { name: 'Buscar loja' })).toHaveFocus();
  });

  it('atalho da conferência inicial leva o foco ao bloco', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    await user.click(within(cartao('O que falta')).getByRole('button', { name: 'Fiscal' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Fiscal' })).toHaveFocus();
  });
});

describe('HorseLoja: fiscal e BK Office (nunca pedem nem mostram valores)', () => {
  it('avisos exatos e regras de formação como texto, sem campos de valor', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    const fiscal = cartao('Fiscal');
    expect(
      within(fiscal).getByText('O ZAMP não guarda o valor; peça ao time fiscal.'),
    ).toBeInTheDocument();
    for (const item of ['SID Token', 'CSC', 'Certificado fiscal']) {
      expect(within(fiscal).getByRole('checkbox', { name: item })).toBeInTheDocument();
    }
    const bk = cartao('Acessos BK Office');
    expect(
      within(bk).getByText(
        'O ZAMP registra somente a conferência. A senha do BK Office não é guardada.',
      ),
    ).toBeInTheDocument();
    expect(within(bk).getByText('Usuário: "pos" + divisão')).toBeInTheDocument();
    expect(within(bk).getByText('Senha: "@l" + divisão')).toBeInTheDocument();
    expect(within(bk).getByRole('checkbox', { name: 'Usuário BK Office' })).toBeInTheDocument();
    expect(within(bk).getByRole('checkbox', { name: 'Senha BK Office' })).toBeInTheDocument();
    // Nenhum campo de texto ou senha fora dos diálogos
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    expect(document.querySelector('input[type="password"]')).toBeNull();
  });

  it('conferir tudo e enviar nunca grava valores sigilosos', async () => {
    const loja = await criar();
    const outra = await criar({ nome: 'Loja Estação das Palmeiras', numero: '0718' });
    await conferirTudo(loja.id);
    const user = await abrirPronta(loja.id);
    await marcarTodasAsCaixas(user);
    await escolherReferencia(user, 'Estação');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Marcar como enviada' })).toBeVisible(),
    );
    const gravado = JSON.parse(window.localStorage.getItem(CHAVE_HORSE) ?? '{}') as Record<
      string,
      Record<string, unknown>
    >;
    expect(Object.keys(gravado[loja.id] ?? {}).sort()).toEqual(['conferidos', 'lojaReferenciaId']);
    expect(gravado[loja.id]?.lojaReferenciaId).toBe(outra.id);
    expect(window.localStorage.getItem(CHAVE_HORSE)).not.toMatch(/@l|pos0421|token=|csc=/i);
  });
});

describe('HorseLoja: situação calculada, envio e reabertura', () => {
  async function deixarPronta() {
    const loja = await criar();
    await criar({
      nome: 'Loja Estação das Palmeiras',
      numero: '0718',
      uf: 'SP',
      cidade: 'São Paulo',
    });
    await criar({ nome: 'Loja Estação do Cedro', numero: '0453', cidade: 'Campinas' });
    await conferirTudo(loja.id);
    const user = await abrirPronta(loja.id);
    await marcarTodasAsCaixas(user);
    return { loja, user };
  }

  it('só com os itens conferidos e sem loja de referência continua aguardando dados', async () => {
    await deixarPronta();
    expect(within(resumo()).getByText('Aguardando dados')).toBeInTheDocument();
    const falta = cartao('O que falta');
    expect(within(falta).getByText('1 pendência')).toBeInTheDocument();
    expect(within(falta).getByRole('button', { name: 'Loja de referência' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Marcar como enviada' })).toBeNull();
  });

  it('busca a loja de referência por BK number ou nome, sem listar a própria loja', async () => {
    const { user } = await deixarPronta();
    await user.click(screen.getByRole('button', { name: 'Buscar loja' }));
    const dialogo = await screen.findByRole('dialog', { name: 'Buscar loja de referência' });
    expect(
      within(dialogo).getByText('Selecione uma loja do Mapa pelo BK number ou nome.'),
    ).toBeInTheDocument();
    const busca = within(dialogo).getByRole('textbox', { name: 'Buscar lojas' });
    expect(busca).toHaveFocus();
    const salvar = within(dialogo).getByRole('button', { name: 'Usar esta loja' });
    expect(salvar).toBeDisabled();
    // A própria loja (BK 0421) não aparece
    expect(within(dialogo).queryByRole('radio', { name: /Vila das Palmeiras/ })).toBeNull();
    await user.type(busca, 'BK 0453');
    expect(within(dialogo).getAllByRole('radio')).toHaveLength(1);
    expect(
      within(dialogo).getByRole('radio', { name: /BK 0453 · Loja Estação do Cedro/ }),
    ).toBeInTheDocument();
    await user.clear(busca);
    await user.type(busca, '0421');
    expect(
      within(dialogo).getByText('Nenhuma loja encontrada para essa busca.'),
    ).toBeInTheDocument();
    await user.clear(busca);
    await user.type(busca, 'palmeiras');
    expect(within(dialogo).getAllByRole('radio')).toHaveLength(1);
    await user.click(within(dialogo).getByRole('radio'));
    expect(salvar).toBeEnabled();
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Buscar loja' })).toHaveFocus();
    expect(screen.getByText('Nenhuma loja selecionada')).toBeInTheDocument();
  });

  it('com tudo conferido e a loja de referência: pronta para envio', async () => {
    const { user } = await deixarPronta();
    await escolherReferencia(user, 'Estação das Palmeiras');
    expect(await within(resumo()).findByText('Pronta para envio')).toBeInTheDocument();
    const falta = cartao('O que falta');
    expect(within(falta).getByText('0 pendências')).toBeInTheDocument();
    expect(
      within(falta).getByText(
        'Itens obrigatórios conferidos e loja de referência definida. Registre o envio após encaminhar a HORSE.',
      ),
    ).toBeInTheDocument();
    const ref = within(cartao('Loja de referência'));
    expect(ref.getByText('BK 0718 · Loja Estação das Palmeiras')).toBeInTheDocument();
    expect(ref.getByText('Loja de referência selecionada no Mapa')).toBeInTheDocument();
    expect(ref.getByRole('button', { name: 'Trocar loja' })).toBeInTheDocument();
  });

  it('desmarcar um item volta a aguardando dados', async () => {
    const { user } = await deixarPronta();
    await escolherReferencia(user, 'Estação das Palmeiras');
    await within(resumo()).findByText('Pronta para envio');
    await user.click(screen.getByRole('checkbox', { name: 'KDS' }));
    expect(await within(resumo()).findByText('Aguardando dados')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Marcar como enviada' })).toBeNull();
  });

  it('Marcar como enviada (com data) -> Enviada, só leitura; Reabrir recalcula', async () => {
    const { loja, user } = await deixarPronta();
    await escolherReferencia(user, 'Estação das Palmeiras');
    await user.click(await screen.findByRole('button', { name: 'Marcar como enviada' }));
    const dialogo = await screen.findByRole('dialog', { name: 'Marcar como enviada' });
    expect(
      within(dialogo).getByText('Informe a data em que a HORSE foi enviada à e-Deploy.'),
    ).toBeInTheDocument();
    expect(within(dialogo).getByText('O registro da data é manual.')).toBeInTheDocument();
    const data = within(dialogo).getByRole('textbox', { name: 'Data de envio' });
    expect(data).toHaveFocus();
    expect(data).toHaveValue(isoParaTexto(hojeISOLocal()));

    // data inválida e futura
    await user.clear(data);
    await user.type(data, '31022026');
    await user.click(within(dialogo).getByRole('button', { name: 'Confirmar envio' }));
    expect(
      within(dialogo).getByText('Informe uma data válida, no formato DD/MM/AAAA.'),
    ).toBeInTheDocument();
    await user.clear(data);
    await user.type(data, '01012099');
    await user.click(within(dialogo).getByRole('button', { name: 'Confirmar envio' }));
    expect(within(dialogo).getByText('A data de envio não pode ser futura.')).toBeInTheDocument();
    expect((await obterRegistroHorse(loja.id)).dataEnvio).toBeUndefined();

    await user.clear(data);
    await user.type(data, '08122026');
    await user.click(within(dialogo).getByRole('button', { name: 'Confirmar envio' }));
    expect(await within(resumo()).findByText('Enviada')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(resumo()).getByText('Envio registrado em 08/12/2026.')).toBeInTheDocument();
    expect((await obterRegistroHorse(loja.id)).dataEnvio).toBe('2026-12-08');
    // consulta: sem caixas, sem Marcar como enviada, sem Trocar loja nem Editar opcionais
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Marcar como enviada' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Trocar loja' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Editar opcionais' })).toBeNull();
    expect(within(cartao('Fiscal')).getAllByText('Conferido')).toHaveLength(3);
    const reabrir = screen.getByRole('button', { name: 'Reabrir' });
    expect(reabrir).toHaveFocus();

    await user.click(reabrir);
    const confirmacao = await screen.findByRole('dialog', { name: 'Reabrir HORSE' });
    expect(
      within(confirmacao).getByText(
        'Remove a marcação de envio e mantém as conferências registradas.',
      ),
    ).toBeInTheDocument();
    expect(
      within(confirmacao).getByText('A situação será recalculada com os dados atuais.'),
    ).toBeInTheDocument();
    expect(within(confirmacao).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await user.click(within(confirmacao).getByRole('button', { name: 'Reabrir' }));
    expect(await within(resumo()).findByText('Pronta para envio')).toBeInTheDocument();
    expect((await obterRegistroHorse(loja.id)).dataEnvio).toBeUndefined();
    expect(screen.getAllByRole('checkbox')).toHaveLength(18);
    expect(screen.getByRole('checkbox', { name: 'KDS' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Marcar como enviada' })).toHaveFocus();
  });

  it('Reabrir com uma conferência perdida no checklist recalcula para aguardando dados', async () => {
    const { loja, user } = await deixarPronta();
    await escolherReferencia(user, 'Estação das Palmeiras');
    await user.click(await screen.findByRole('button', { name: 'Marcar como enviada' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar envio' }),
    );
    await within(resumo()).findByText('Enviada');
    await atualizarSituacaoItem(loja.id, 'ip', 'pendente');
    await user.click(screen.getByRole('button', { name: 'Reabrir' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Reabrir' }),
    );
    // recarrega a tela para ler o checklist atual
    document.body.innerHTML = '';
    await abrirPronta(loja.id);
    expect(within(resumo()).getByText('Aguardando dados')).toBeInTheDocument();
    expect(within(cartao('O que falta')).getByRole('button', { name: 'IP' })).toBeInTheDocument();
  });

  it('Escape fecha o diálogo e devolve o foco ao botão', async () => {
    const { user } = await deixarPronta();
    const botao = screen.getByRole('button', { name: 'Buscar loja' });
    await user.click(botao);
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(botao).toHaveFocus();
  });
});

describe('HorseLoja: campos opcionais', () => {
  it('abre vazio ("Não informado"), valida o CNPJ e grava sem mudar a situação', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    const botao = screen.getByRole('button', { name: 'Editar opcionais' });
    await user.click(botao);
    const dialogo = await screen.findByRole('dialog', { name: 'Editar campos opcionais' });
    expect(
      within(dialogo).getByText(
        'Preencha os dados disponíveis. Eles não bloqueiam o envio da HORSE.',
      ),
    ).toBeInTheDocument();
    const campos = [
      'Razão social',
      'Nome fantasia',
      'CNPJ',
      'Inscrição estadual',
      'Divisão da loja',
    ];
    for (const nome of campos) {
      const campo = within(dialogo).getByRole('textbox', { name: nome });
      expect(campo).toHaveValue('');
      expect(campo).toHaveAttribute('placeholder', 'Não informado');
    }
    expect(within(dialogo).getByRole('textbox', { name: 'Razão social' })).toHaveFocus();

    await user.type(within(dialogo).getByRole('textbox', { name: 'CNPJ' }), '123');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar opcionais' }));
    expect(within(dialogo).getByText('Use um CNPJ com 14 números.')).toBeInTheDocument();
    expect(within(dialogo).getByRole('textbox', { name: 'CNPJ' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect((await obterLoja(loja.id))?.cnpj).toBeUndefined();

    const cnpj = within(dialogo).getByRole('textbox', { name: 'CNPJ' });
    await user.clear(cnpj);
    await user.type(cnpj, '11222333000181');
    await user.type(within(dialogo).getByRole('textbox', { name: 'Razão social' }), 'Exemplo Ltda');
    await user.type(within(dialogo).getByRole('textbox', { name: 'Divisão da loja' }), '0421');
    await user.click(within(dialogo).getByRole('button', { name: 'Salvar opcionais' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(botao).toHaveFocus();
    const salva = await obterLoja(loja.id);
    expect(salva).toMatchObject({
      razao_social: 'Exemplo Ltda',
      cnpj: '11.222.333/0001-81',
      divisao: '0421',
    });
    const dados = within(cartao('Dados cadastrais'));
    expect(dados.getByText('11.222.333/0001-81')).toBeInTheDocument();
    expect(dados.getByText('Exemplo Ltda')).toBeInTheDocument();
    // os opcionais nunca entram na situação
    expect(within(resumo()).getByText('Aguardando dados')).toBeInTheDocument();
    expect(within(cartao('O que falta')).getByText('Conferência inicial')).toBeInTheDocument();
  });

  it('Cancelar não grava nada', async () => {
    const loja = await criar();
    const user = await abrirPronta(loja.id);
    await user.click(screen.getByRole('button', { name: 'Editar opcionais' }));
    const dialogo = await screen.findByRole('dialog');
    await user.type(within(dialogo).getByRole('textbox', { name: 'Razão social' }), 'Texto');
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect((await obterLoja(loja.id))?.razao_social).toBeUndefined();
  });

  it('texto dos opcionais no bloco: são opcionais', async () => {
    const loja = await criar();
    await abrirPronta(loja.id);
    expect(
      screen.getByText(
        'Razão social, nome fantasia, CNPJ, inscrição estadual e divisão são opcionais.',
      ),
    ).toBeInTheDocument();
  });
});

describe('HorseLoja: Starbucks (Netlogic)', () => {
  it('sem prazo e-Deploy, sempre aguardando dados, campos e responsável por definir', async () => {
    const loja = await criar({ marca: 'Starbucks', numero: '0248', nome: 'Loja Bosque do Luar' });
    await abrirPronta(loja.id);
    const r = within(resumo());
    expect(r.getByText('Starbucks')).toBeInTheDocument();
    expect(r.getByText('Netlogic')).toBeInTheDocument();
    expect(r.getByText('Sem prazo e-Deploy')).toBeInTheDocument();
    expect(r.getByText('Fluxo Netlogic')).toBeInTheDocument();
    expect(r.getByText('SB 0248 · SP')).toBeInTheDocument();
    expect(r.getByText('Aguardando dados')).toBeInTheDocument();
    expect(r.queryByText(/D-9/)).toBeNull();
    expect(
      within(cartao('O que falta')).getByText(
        'Definir os campos de conferência e identificar o responsável pelo fluxo Netlogic.',
      ),
    ).toBeInTheDocument();
    const sb = cartao('Conferência Starbucks');
    expect(
      within(sb).getByText('A HORSE desta marca segue o fluxo da Netlogic.'),
    ).toBeInTheDocument();
    expect(within(sb).getByText('Campos de conferência').nextElementSibling).toHaveTextContent(
      'Por definir',
    );
    expect(within(sb).getByText('Responsável').nextElementSibling).toHaveTextContent('Por definir');
    expect(screen.queryByRole('button', { name: 'Marcar como enviada' })).toBeNull();
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
    expect(screen.queryByRole('heading', { name: 'Padrões aplicados' })).toBeNull();
  });

  it('mesmo com envio gravado e tudo conferido, a Starbucks não vira pronta nem enviada', async () => {
    const loja = await criar({ marca: 'Starbucks', numero: '0248' });
    window.localStorage.setItem(
      CHAVE_HORSE,
      JSON.stringify({ [loja.id]: { conferidos: ['pos'], dataEnvio: '2026-12-08' } }),
    );
    await abrirPronta(loja.id);
    expect(within(resumo()).getByText('Aguardando dados')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reabrir' })).toBeNull();
  });
});
