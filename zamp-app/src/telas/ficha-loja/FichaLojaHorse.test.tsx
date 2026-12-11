/**
 * Testes do cartão HORSE e do grupo "Dados opcionais" da Ficha da loja (5.3c). Serviços reais com o
 * armazenamento do navegador limpo a cada teste; lojas fictícias criadas em cada teste.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { atualizarSituacaoItem, gerarChecklist } from '../../servicos/checklist-servico.ts';
import {
  definirConferencia,
  definirLojaReferencia,
  marcarComoEnviada,
} from '../../servicos/horse-servico.ts';
import { criarLoja, type DadosLoja } from '../../servicos/lojas-servico.ts';
import Icone from '../../componentes/Icone.tsx';
import { IDS_CONFERENCIA_PROPRIA } from '../../utilitarios/horse-regras.ts';
import FichaLoja from './FichaLoja.tsx';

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
  inauguracao: '2027-02-15',
};

const criar = (extra: Partial<DadosLoja> = {}) => criarLoja({ ...base, ...extra });

async function abrir(id: string) {
  render(
    <MemoryRouter initialEntries={[`/lojas/${id}`]}>
      <Routes>
        <Route path="/lojas/:id" element={<FichaLoja />} />
        <Route path="/lojas/:id/horse" element={<p>Tela da HORSE</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { level: 2, name: 'Dados do projeto' });
  return userEvent.setup();
}

const cartaoHorse = () => screen.getByRole('region', { name: 'HORSE' });
const linha = (rotulo: string) =>
  within(cartaoHorse()).getByText(rotulo).closest('div') as HTMLElement;

async function deixarCompleta(lojaId: string) {
  const referencia = await criar({ nome: 'Loja Referência', numero: '0718' });
  await gerarChecklist(lojaId);
  for (const item of ['separacao-equipamentos', 'id-sitef', 'ip']) {
    await atualizarSituacaoItem(lojaId, item, 'concluido');
  }
  for (const id of IDS_CONFERENCIA_PROPRIA) await definirConferencia(lojaId, id, true);
  await definirLojaReferencia(lojaId, referencia.id);
}

describe('Ficha da loja: cartão HORSE', () => {
  it('fica no início da coluna lateral, acima do Checklist de abertura', async () => {
    const loja = await criar();
    await abrir(loja.id);
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titulos.indexOf('HORSE')).toBe(titulos.indexOf('Checklist de abertura') - 1);
  });

  it('o cartão usa o ícone da cabeça de cavalo', async () => {
    const loja = await criar();
    await abrir(loja.id);
    const { container } = render(<Icone name="horse" />);
    expect(cartaoHorse().querySelector('.ficha-icone svg')?.innerHTML).toBe(
      container.querySelector('svg')?.innerHTML,
    );
  });

  it('Aguardando dados: selo, "Faltam N itens" e prazo calculado', async () => {
    const loja = await criar();
    await abrir(loja.id);
    expect(linha('Situação')).toHaveTextContent('Aguardando dados');
    expect(linha('Itens pendentes')).toHaveTextContent('Faltam 22 itens');
    expect(linha('Prazo de envio')).toHaveTextContent('02/02/2027');
    expect(within(cartaoHorse()).getByText('Aguardando dados')).toHaveClass(
      'ficha-selo--horse-aguardando',
    );
  });

  it('Pronta para envio: selo verde e "Nenhum item pendente"', async () => {
    const loja = await criar();
    await deixarCompleta(loja.id);
    await abrir(loja.id);
    expect(within(cartaoHorse()).getByText('Pronta para envio')).toHaveClass(
      'ficha-selo--horse-pronta',
    );
    expect(linha('Itens pendentes')).toHaveTextContent('Nenhum item pendente');
    expect(linha('Prazo de envio')).toHaveTextContent('02/02/2027');
  });

  it('Enviada: selo azul e "Nenhum item pendente"', async () => {
    const loja = await criar();
    await deixarCompleta(loja.id);
    await marcarComoEnviada(loja.id, '2026-12-01', '2026-12-10');
    await abrir(loja.id);
    expect(within(cartaoHorse()).getByText('Enviada')).toHaveClass('ficha-selo--horse-enviada');
    expect(linha('Itens pendentes')).toHaveTextContent('Nenhum item pendente');
  });

  it('sem inauguração: "Defina a inauguração"', async () => {
    const loja = await criar({ marca: 'Subway', inauguracao: undefined });
    await abrir(loja.id);
    expect(linha('Prazo de envio')).toHaveTextContent('Defina a inauguração');
  });

  it('Starbucks: itens "Por definir" e prazo Netlogic', async () => {
    const loja = await criar({ marca: 'Starbucks' });
    await abrir(loja.id);
    expect(linha('Situação')).toHaveTextContent('Aguardando dados');
    expect(linha('Itens pendentes')).toHaveTextContent('Por definir');
    expect(linha('Prazo de envio')).toHaveTextContent('Netlogic · sem prazo e-Deploy');
  });

  it('marca fora das três: prazo "Sem prazo de envio", como na HORSE da loja', async () => {
    const loja = await criar({ marca: 'Outra Marca' });
    await abrir(loja.id);
    expect(linha('Prazo de envio')).toHaveTextContent('Sem prazo de envio');
  });

  it('"Abrir" tem o nome acessível "Abrir HORSE da loja" e leva a /lojas/:id/horse', async () => {
    const loja = await criar();
    const user = await abrir(loja.id);
    await user.click(within(cartaoHorse()).getByRole('link', { name: 'Abrir HORSE da loja' }));
    expect(await screen.findByText('Tela da HORSE')).toBeInTheDocument();
  });
});

describe('Ficha da loja: Dados opcionais', () => {
  it('mostra os cinco campos; vazios aparecem como "Não informado"', async () => {
    const loja = await criar();
    await abrir(loja.id);
    const grupo = screen.getByRole('region', { name: 'Dados opcionais' });
    for (const rotulo of [
      'Razão social',
      'Nome fantasia',
      'CNPJ',
      'Inscrição estadual',
      'Divisão da loja',
    ]) {
      expect(within(grupo).getByText(rotulo).closest('.ficha-dado')).toHaveTextContent(
        'Não informado',
      );
    }
  });

  it('campos preenchidos aparecem ao lado dos vazios', async () => {
    const loja = await criar({
      razao_social: 'Operação Exemplo Ltda.',
      divisao: 'Núcleo Exemplo',
    });
    await abrir(loja.id);
    const grupo = screen.getByRole('region', { name: 'Dados opcionais' });
    const dado = (r: string) => within(grupo).getByText(r).closest('.ficha-dado');
    expect(dado('Razão social')).toHaveTextContent('Operação Exemplo Ltda.');
    expect(dado('Divisão da loja')).toHaveTextContent('Núcleo Exemplo');
    expect(dado('CNPJ')).toHaveTextContent('Não informado');
  });
});
