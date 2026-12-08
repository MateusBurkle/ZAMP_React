import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_CHAMADOS,
  ErroValidacaoChamado,
  MENSAGEM_NUMERO_DUPLICADO,
  atualizarChamado,
  criarChamado,
  excluirChamado,
  listarChamadosDaLoja,
  validarChamado,
} from './chamados-servico.ts';
import { CHAVE_LOJAS, criarLoja, excluirLoja, listarLojas } from './lojas-servico.ts';
import chamadosJson from '../dados/chamados.json';

const DATA = /^\d{4}-\d{2}-\d{2}$/;

const dados = (extra: Partial<{ numero: string; item: string; data: string }> = {}) => ({
  numero: 'CH-9001',
  item: 'IP',
  data: '2026-12-08',
  ...extra,
});

/** Primeiro item da lista (falha o teste se não existir), sem asserção não nula. */
function primeiro<T>(lista: readonly T[], indice = 0): T {
  const item = lista[indice];
  if (item === undefined) throw new Error('Lista sem o item esperado.');
  return item;
}

const gravado = (): unknown => JSON.parse(window.localStorage.getItem(CHAVE_CHAMADOS) ?? 'null');

beforeEach(() => {
  window.localStorage.clear();
});

describe('chamados-servico', () => {
  describe('dados iniciais', () => {
    it('no primeiro uso lista os chamados fictícios da loja', async () => {
      expect(window.localStorage.getItem(CHAVE_CHAMADOS)).toBeNull();
      const lista = await listarChamadosDaLoja('loja-003');
      expect(lista.map((c) => c.numero)).toEqual(['CH-0001', 'CH-0002']);
      expect(await listarChamadosDaLoja('loja-inexistente')).toEqual([]);
    });

    it('JSON inicial: poucos itens, ids únicos, datas válidas e sem situação', () => {
      expect(chamadosJson.length).toBeGreaterThan(0);
      expect(chamadosJson.length).toBeLessThanOrEqual(6);
      expect(new Set(chamadosJson.map((c) => c.id)).size).toBe(chamadosJson.length);
      for (const c of chamadosJson) {
        expect(Object.keys(c).sort()).toEqual(['data', 'id', 'item', 'loja_id', 'numero']);
        expect(c.data).toMatch(DATA);
        expect(c.numero).toMatch(/^CH-\d{4}$/);
      }
      const porLoja = chamadosJson.map((c) => `${c.loja_id}|${c.numero}`);
      expect(new Set(porLoja).size).toBe(porLoja.length);
    });

    it.each([
      ['JSON inválido', '{não é json'],
      ['não é lista', '{"c":[]}'],
      ['itens sem os campos', '[{"id":1}]'],
    ])('armazenamento corrompido (%s) cai na carga inicial', async (_caso, conteudo) => {
      window.localStorage.setItem(CHAVE_CHAMADOS, conteudo);
      expect(await listarChamadosDaLoja('loja-003')).toHaveLength(2);
    });

    it('lista vazia gravada é respeitada', async () => {
      window.localStorage.setItem(CHAVE_CHAMADOS, '[]');
      expect(await listarChamadosDaLoja('loja-003')).toEqual([]);
    });
  });

  describe('validação', () => {
    it('dados válidos não geram erros', () => {
      expect(validarChamado({ ...dados(), loja_id: 'loja-001' })).toEqual({});
    });

    it('número, item e data são obrigatórios', () => {
      const erros = validarChamado({ loja_id: 'loja-001', numero: ' ', item: '', data: '' });
      expect(erros.numero).toBe('Informe o número do chamado.');
      expect(erros.item).toBe('Escolha o item do checklist.');
      expect(erros.data).toBe('Informe uma data válida.');
    });

    it.each(['2026-02-31', '03/12/2026', '2026-13-01', 'hoje'])('data inválida (%s)', (data) => {
      expect(validarChamado({ ...dados({ data }), loja_id: 'loja-001' }).data).toBeDefined();
    });

    it('número repetido na mesma loja é recusado (sem diferenciar caixa nem espaços)', () => {
      const erros = validarChamado({ ...dados({ numero: ' ch-0001 ' }), loja_id: 'loja-003' });
      expect(erros.numero).toBe(MENSAGEM_NUMERO_DUPLICADO);
    });

    it('o mesmo número em outra loja é aceito', () => {
      expect(validarChamado({ ...dados({ numero: 'CH-0001' }), loja_id: 'loja-001' })).toEqual({});
    });

    it('limites de tamanho', () => {
      const erros = validarChamado({
        loja_id: 'loja-001',
        numero: 'C'.repeat(21),
        item: 'I'.repeat(81),
        data: '2026-12-08',
      });
      expect(erros.numero).toMatch(/no máximo 20/);
      expect(erros.item).toMatch(/no máximo 80/);
    });
  });

  describe('criar, atualizar e excluir', () => {
    it('criarChamado persiste, apara os textos e gera id único', async () => {
      const a = await criarChamado('loja-001', dados({ numero: '  CH-9001 ' }));
      const b = await criarChamado('loja-001', dados({ numero: 'CH-9002' }));
      expect(a.numero).toBe('CH-9001');
      expect(a.loja_id).toBe('loja-001');
      expect(a.id).not.toBe(b.id);
      expect((await listarChamadosDaLoja('loja-001')).map((c) => c.numero)).toEqual([
        'CH-9001',
        'CH-9002',
      ]);
      expect(Array.isArray(gravado())).toBe(true);
    });

    it('criarChamado rejeita com ErroValidacaoChamado e não grava', async () => {
      await expect(criarChamado('loja-003', dados({ numero: 'CH-0001' }))).rejects.toMatchObject({
        name: 'ErroValidacaoChamado',
        campos: { numero: MENSAGEM_NUMERO_DUPLICADO },
      });
      await expect(criarChamado('loja-003', dados({ data: '' }))).rejects.toBeInstanceOf(
        ErroValidacaoChamado,
      );
      expect(window.localStorage.getItem(CHAVE_CHAMADOS)).toBeNull();
    });

    it('atualizarChamado muda os campos, mantém id e loja e permite manter o próprio número', async () => {
      const lista0 = await listarChamadosDaLoja('loja-003');
      const um = primeiro(lista0);
      const atualizado = await atualizarChamado(um.id, {
        numero: um.numero,
        item: 'Links',
        data: '2026-12-09',
      });
      expect(atualizado).toMatchObject({ id: um.id, loja_id: 'loja-003', item: 'Links' });
      const lista = await listarChamadosDaLoja('loja-003');
      expect(lista.find((c) => c.id === um.id)?.data).toBe('2026-12-09');
    });

    it('atualizarChamado recusa o número de outro chamado da loja e id inexistente', async () => {
      const lista0 = await listarChamadosDaLoja('loja-003');
      const um = primeiro(lista0);
      await expect(atualizarChamado(um.id, dados({ numero: 'CH-0002' }))).rejects.toBeInstanceOf(
        ErroValidacaoChamado,
      );
      await expect(atualizarChamado('nao-existe', dados())).rejects.toThrow(
        'Chamado não encontrado.',
      );
    });

    it('excluirChamado remove só o chamado; id inexistente não faz nada', async () => {
      const lista0 = await listarChamadosDaLoja('loja-003');
      const um = primeiro(lista0);
      const segundo = primeiro(lista0, 1);
      await excluirChamado(um.id);
      expect((await listarChamadosDaLoja('loja-003')).map((c) => c.id)).toEqual([segundo.id]);
      await excluirChamado('nao-existe');
      expect(await listarChamadosDaLoja('loja-003')).toHaveLength(1);
    });
  });

  describe('exclusão da loja', () => {
    it('excluir a loja apaga os chamados dela e preserva os das outras', async () => {
      await excluirLoja('loja-003');
      expect(await listarChamadosDaLoja('loja-003')).toEqual([]);
      expect(await listarChamadosDaLoja('loja-004')).toHaveLength(1);
    });

    it('loja criada pelo usuário: chamados somem junto com ela', async () => {
      const loja = await criarLoja({
        nome: 'Loja Nova',
        uf: 'PR',
        cidade: 'Curitiba',
        situacao: 'ativa',
      });
      await criarChamado(loja.id, dados());
      await excluirLoja(loja.id);
      expect(await listarChamadosDaLoja(loja.id)).toEqual([]);
      expect(window.localStorage.getItem(CHAVE_LOJAS)).not.toBeNull();
      expect((await listarLojas()).some((l) => l.id === loja.id)).toBe(false);
    });
  });
});
