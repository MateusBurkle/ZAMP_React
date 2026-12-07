/** Testes do serviço de dados e papéis (leitura, filtro e rótulos). */

import { describe, it, expect } from 'vitest';
import {
  contarDadosCampos,
  descricaoEvidencia,
  filtrarDadosCampos,
  iniciais,
  listarAspectos,
  listarDadosCampos,
  listarPapeis,
  montarCsv,
  rotuloEvidencia,
  rotuloFluxo,
} from './dados-campos-servico.ts';
import type { CampoDadoExibicao } from '../tipos/dados.ts';

function campo(extra: Partial<CampoDadoExibicao> = {}): CampoDadoExibicao {
  return {
    data: 'Campo fictício',
    source: 'Origem fictícia',
    purpose: 'Finalidade fictícia',
    evidence: 'observado',
    flow: 'projeto',
    fluxoRotulo: 'Projeto',
    ...extra,
  };
}

describe('dados-campos-servico', () => {
  it('lista os 17 campos e os 7 papéis do protótipo', async () => {
    expect(await contarDadosCampos()).toBe(17);
    expect(await listarDadosCampos()).toHaveLength(17);
    expect(await listarPapeis()).toHaveLength(7);
  });

  it('resolve fluxo e nome do procedimento ligado', async () => {
    const lista = await listarDadosCampos();
    const ligado = lista.find((c) => c.procedureId);
    expect(ligado?.fluxoRotulo).toBeTruthy();
    expect(ligado?.procedimentoNome).toBeTruthy();
  });

  it('traduz fluxo e evidência', () => {
    expect(rotuloFluxo('desmobilizacao')).toBe('Desmobilização de Loja');
    expect(rotuloFluxo('outro')).toBe('outro');
    expect(rotuloEvidencia('a-validar')).toBe('A validar');
    expect(descricaoEvidencia('observado')).toContain('visto na tela');
  });

  it('filtra por termos sem acento e por fluxo', () => {
    const lista = [
      campo({ data: 'Número do pedido', flow: 'projeto' }),
      campo({ data: 'Placa', flow: 'desmobilizacao', fluxoRotulo: 'Desmobilização de Loja' }),
    ];
    expect(filtrarDadosCampos(lista, { termo: 'numero PEDIDO' })).toHaveLength(1);
    expect(filtrarDadosCampos(lista, { termo: 'desmobilizacao' })).toHaveLength(1);
    expect(filtrarDadosCampos(lista, { fluxo: 'desmobilizacao' })[0]?.data).toBe('Placa');
    expect(filtrarDadosCampos(lista, { fluxo: 'invalido' })).toHaveLength(2);
    expect(filtrarDadosCampos(lista, { termo: 'inexistente' })).toHaveLength(0);
  });

  it('lista os 7 aspectos de comparação', async () => {
    const lista = await listarAspectos();
    expect(lista).toHaveLength(7);
    expect(lista[0]?.aspect).toBe('Tipo de Solicitação');
  });

  it('chama o fluxo transversal de "Comum aos fluxos"', () => {
    expect(rotuloFluxo('transversal')).toBe('Comum aos fluxos');
  });

  it('calcula iniciais: sem símbolos, duas primeiras palavras, maiúsculas', () => {
    expect(iniciais('Analista de Compras')).toBe('AD');
    expect(iniciais('gestor (loja)')).toBe('GL');
    expect(iniciais('Solicitante')).toBe('S');
    expect(iniciais('')).toBe('');
  });

  it('monta o CSV com BOM, ";" e \\r\\n, escapando aspas e quebras', async () => {
    const csv = montarCsv([
      campo({ data: 'A;B', note: 'diz "oi"\nlinha', purpose: 'simples' }),
      campo({ data: 'C' }),
    ]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const linhas = csv.slice(1).split('\r\n');
    expect(linhas[0]).toBe(
      'Dado;Origem;Destino;Finalidade;Evidência;Fluxo;Observação;Procedimento',
    );
    expect(linhas[1]).toBe('"A;B";Origem fictícia;;simples;Observado;Projeto;"diz ""oi""\nlinha";');
    expect(linhas[2]).toBe('C;Origem fictícia;;Finalidade fictícia;Observado;Projeto;;');
    const todos = montarCsv(await listarDadosCampos());
    expect(todos.split('\r\n')).toHaveLength(18);
  });
});
