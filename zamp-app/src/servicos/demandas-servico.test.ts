import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHAVE_DEMANDAS,
  CHAVE_LISTAS,
  CHAVE_QUADROS,
  ErroValidacaoDemanda,
  LIMITES_DEMANDA,
  SEM_MEMBRO,
  USUARIO_ATUAL,
  adicionarComentario,
  adicionarItemChecklist,
  adicionarResponsavel,
  agruparMinhasTarefas,
  agruparPorLista,
  arquivarCartao,
  arquivarLista,
  arquivarQuadro,
  atribuirAMim,
  atualizarCartao,
  atualizarItemChecklist,
  cartoesDaLista,
  cartoesPorDia,
  concluirCartao,
  contarSemPrazoEmAberto,
  criarCartao,
  criarEtiqueta,
  criarLista,
  criarQuadro,
  estaAtrasado,
  excluirCartao,
  excluirLista,
  excluirQuadro,
  filtrarCartoes,
  listarCartoes,
  listarListas,
  listarMembros,
  listarQuadros,
  moverCartao,
  obterCartao,
  posicaoEntre,
  reabrirCartao,
  removerItemChecklist,
  removerResponsavel,
  renomearLista,
  renomearQuadro,
  reordenarLista,
  resumirCartoes,
  somarDias,
  validarDemanda,
  validarEtiqueta,
  validarNomeLista,
  validarNomeQuadro,
} from './demandas-servico.ts';
import { obterProcedimentoPorId } from './procedimentos-servico.ts';
import { CORES_ETIQUETA, type DadosDemanda, type Demanda } from '../tipos/demanda.ts';
import demandasJson from '../dados/demandas.json';

const HOJE = '2026-12-04';
const DATA = /^\d{4}-\d{2}-\d{2}$/;

// Os testes leem os dados gravados direto do localStorage só para conferir a persistência.
const gravado = (chave: string): unknown =>
  JSON.parse(window.localStorage.getItem(chave) ?? 'null');

const dadosCartao = (extra: Partial<DadosDemanda> = {}): DadosDemanda => ({
  titulo: 'Cartão de teste',
  descricao: '',
  etiquetas: [],
  responsaveis: [],
  prazo: null,
  concluida: false,
  checklist: [],
  procedimento_ref: null,
  ...extra,
});

/** Cartão mínimo para testar as funções puras. */
const cartao = (extra: Partial<Demanda> = {}): Demanda => ({
  id: 'c',
  quadro_id: 'q',
  lista_id: 'l',
  posicao: 1024,
  titulo: 'T',
  descricao: '',
  etiquetas: [],
  responsaveis: [],
  prazo: null,
  concluida: false,
  checklist: [],
  comentarios: [],
  procedimento_ref: null,
  arquivada: false,
  criado_por: USUARIO_ATUAL,
  criado_em: '2026-12-01T00:00:00.000Z',
  atualizado_em: '2026-12-01T00:00:00.000Z',
  ...extra,
});

function ok<T>(v: T | undefined | null): T {
  if (v === undefined || v === null) throw new Error('valor ausente no teste');
  return v;
}

async function primeiroQuadro() {
  const [q] = await listarQuadros();
  if (!q) throw new Error('sem quadro');
  return q;
}

async function listasDo(quadroId: string) {
  return listarListas(quadroId);
}

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('demandas-servico', () => {
  describe('carga inicial', () => {
    it('no primeiro uso grava 1 quadro fictício com 4 listas e 10 cartões', async () => {
      expect(window.localStorage.getItem(CHAVE_QUADROS)).toBeNull();
      const quadros = await listarQuadros();
      expect(quadros).toHaveLength(1);
      expect(demandasJson.cartoes).toHaveLength(10);
      const q = ok(quadros[0]);
      expect(await listasDo(q.id)).toHaveLength(4);
      expect(await listarCartoes(q.id)).toHaveLength(10);
      expect(gravado(CHAVE_QUADROS)).toHaveLength(1);
      expect(gravado(CHAVE_LISTAS)).toHaveLength(4);
      expect(gravado(CHAVE_DEMANDAS)).toHaveLength(10);
    });

    it('persiste após "recarregar" (as alterações voltam nas próximas leituras)', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const novo = await criarCartao(ok(lista).id, 'Persistente');
      await renomearQuadro(q.id, 'Quadro renomeado');
      expect((await primeiroQuadro()).nome).toBe('Quadro renomeado');
      expect((await obterCartao(novo.id))?.titulo).toBe('Persistente');
      expect(await listarCartoes(q.id)).toHaveLength(11);
    });

    it.each([
      ['JSON inválido', '{não é json'],
      ['não é lista', '{"q":[]}'],
      ['itens sem os campos', '[{"id":1}]'],
    ])('armazenamento corrompido (%s) volta para a carga inicial', async (_caso, conteudo) => {
      window.localStorage.setItem(CHAVE_QUADROS, conteudo);
      window.localStorage.setItem(CHAVE_LISTAS, conteudo);
      window.localStorage.setItem(CHAVE_DEMANDAS, conteudo);
      expect(await listarQuadros()).toHaveLength(1);
      expect(await listarCartoes()).toHaveLength(10);
    });

    it('lista de quadros vazia gravada é respeitada', async () => {
      window.localStorage.setItem(CHAVE_QUADROS, '[]');
      window.localStorage.setItem(CHAVE_LISTAS, '[]');
      window.localStorage.setItem(CHAVE_DEMANDAS, '[]');
      expect(await listarQuadros()).toEqual([]);
      expect(await listarCartoes()).toEqual([]);
    });

    it('cartões fictícios têm dados variados e válidos', async () => {
      const q = await primeiroQuadro();
      const cartoes = await listarCartoes(q.id);
      const ids = new Set(cartoes.map((c) => c.id));
      expect(ids.size).toBe(cartoes.length);
      const etiquetas = new Set(q.etiquetas.map((e) => e.id));
      for (const c of cartoes) {
        expect(validarDemanda(c, q.etiquetas)).toEqual({});
        for (const e of c.etiquetas) expect(etiquetas).toContain(e);
        if (c.prazo) expect(c.prazo).toMatch(DATA);
      }
      expect(cartoes.some((c) => estaAtrasado(c, HOJE))).toBe(true);
      expect(cartoes.some((c) => c.prazo === HOJE)).toBe(true);
      expect(cartoes.some((c) => c.prazo && c.prazo > HOJE)).toBe(true);
      expect(cartoes.some((c) => c.prazo === null)).toBe(true);
      expect(cartoes.some((c) => c.checklist.length > 0)).toBe(true);
      expect(cartoes.some((c) => c.comentarios.length > 0)).toBe(true);
      expect(cartoes.some((c) => c.concluida)).toBe(true);
    });

    it('procedimento_ref dos cartões fictícios aponta para procedimentos existentes', async () => {
      const refs = (await listarCartoes())
        .map((c) => c.procedimento_ref)
        .filter((r): r is string => r !== null);
      expect(refs.length).toBeGreaterThan(0);
      for (const r of refs) expect(obterProcedimentoPorId(r)).toBeDefined();
    });

    it('os prazos da carga inicial são relativos a hoje', async () => {
      const prazos = (await listarCartoes()).map((c) => c.prazo).filter(Boolean);
      expect(prazos).toContain(HOJE);
      expect(prazos).toContain(somarDias(HOJE, -3));
    });

    it('dados fictícios não contêm pessoas reais (só nomes de exemplo e Eu)', async () => {
      const nomes = listarMembros(await listarCartoes());
      expect(nomes).toEqual(['Ana Exemplo', 'Bruno Exemplo', 'Eu', 'exemplo@exemplo.com']);
    });
  });

  describe('quadros', () => {
    it('cria quadro com 4 listas e 5 etiquetas padrão, criado por "Eu"', async () => {
      const q = await criarQuadro('  Meu quadro  ');
      expect(q.nome).toBe('Meu quadro');
      expect(q.criado_por).toBe(USUARIO_ATUAL);
      expect(q.arquivado).toBe(false);
      expect(q.etiquetas.map((e) => e.nome)).toEqual([
        'Urgente',
        'Alta',
        'Média',
        'Baixa',
        'Bloqueado',
      ]);
      const listas = await listasDo(q.id);
      expect(listas.map((l) => l.nome)).toEqual([
        'A fazer',
        'Em andamento',
        'Em revisão',
        'Concluído',
      ]);
      expect(listas.map((l) => l.posicao)).toEqual([1024, 2048, 3072, 4096]);
      expect(await listarQuadros()).toHaveLength(2);
    });

    it('quadros novos não compartilham ids de lista nem de etiqueta por referência', async () => {
      const a = await criarQuadro('Quadro A');
      ok(a.etiquetas[0]).nome = 'Mudou fora do serviço';
      const b = await criarQuadro('Quadro B');
      expect(ok(b.etiquetas[0]).nome).toBe('Urgente');
      const ids = [...(await listasDo(a.id)), ...(await listasDo(b.id))].map((l) => l.id);
      expect(new Set(ids).size).toBe(8);
    });

    it('rejeita nome curto ou longo e não grava nada', async () => {
      await expect(criarQuadro(' a ')).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(criarQuadro('x'.repeat(81))).rejects.toMatchObject({
        campos: { nome: expect.any(String) },
      });
      expect(window.localStorage.getItem(CHAVE_QUADROS)).toBeNull();
    });

    it('renomeia e rejeita nome inválido ou quadro inexistente', async () => {
      const q = await primeiroQuadro();
      expect((await renomearQuadro(q.id, ' Novo nome ')).nome).toBe('Novo nome');
      await expect(renomearQuadro(q.id, 'a')).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(renomearQuadro('x', 'Nome válido')).rejects.toThrow('Quadro não encontrado.');
    });

    it('arquivar tira o quadro e os cartões das consultas, mas mantém os dados', async () => {
      const q = await primeiroQuadro();
      await arquivarQuadro(q.id);
      expect(await listarQuadros()).toEqual([]);
      expect(await listarCartoes()).toEqual([]);
      expect(await listarCartoes(q.id)).toEqual([]);
      expect(gravado(CHAVE_DEMANDAS)).toHaveLength(10);
      await expect(arquivarQuadro('x')).rejects.toThrow('Quadro não encontrado.');
    });

    it('excluir remove em cascata as listas e os cartões do quadro', async () => {
      const q = await primeiroQuadro();
      const outro = await criarQuadro('Outro quadro');
      const [l] = await listasDo(outro.id);
      await criarCartao(ok(l).id, 'Do outro quadro');

      await excluirQuadro(q.id);

      expect(await listarQuadros()).toHaveLength(1);
      expect(gravado(CHAVE_LISTAS)).toHaveLength(4);
      expect(gravado(CHAVE_DEMANDAS)).toHaveLength(1);
      expect((await listarCartoes()).map((c) => c.titulo)).toEqual(['Do outro quadro']);
    });

    it('excluir id inexistente não faz nada', async () => {
      await excluirQuadro('x');
      expect(await listarQuadros()).toHaveLength(1);
      expect(gravado(CHAVE_DEMANDAS)).toHaveLength(10);
    });
  });

  describe('etiquetas', () => {
    it('cria etiqueta com nome e cor e a guarda no quadro', async () => {
      const q = await primeiroQuadro();
      const e = await criarEtiqueta(q.id, ' Cliente ', 'ciano');
      expect(e).toMatchObject({ nome: 'Cliente', cor: 'ciano' });
      expect((await primeiroQuadro()).etiquetas).toHaveLength(6);
    });

    it('aceita as 8 cores e rejeita cor ou nome inválido ou repetido', async () => {
      expect(CORES_ETIQUETA).toHaveLength(8);
      for (const cor of CORES_ETIQUETA) expect(validarEtiqueta('Teste', cor)).toEqual({});
      const q = await primeiroQuadro();
      await expect(criarEtiqueta(q.id, 'Teste', 'verde')).rejects.toMatchObject({
        campos: { cor: expect.any(String) },
      });
      await expect(criarEtiqueta(q.id, ' ', 'azul')).rejects.toMatchObject({
        campos: { nome: expect.any(String) },
      });
      await expect(criarEtiqueta(q.id, 'x'.repeat(31), 'azul')).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
      await expect(criarEtiqueta(q.id, 'urgente', 'azul')).rejects.toMatchObject({
        campos: { nome: 'Já existe uma etiqueta com esse nome.' },
      });
      await expect(criarEtiqueta('x', 'Nova', 'azul')).rejects.toThrow('Quadro não encontrado.');
    });

    it('cartão aceita etiqueta do quadro e rejeita etiqueta de outro', async () => {
      const q = await criarQuadro('Quadro com etiquetas');
      const extra = await criarEtiqueta(q.id, 'Extra', 'roxo');
      const [l] = await listasDo(q.id);
      const c = await criarCartao(ok(l).id, 'Com etiqueta');
      expect((await atualizarCartao(c.id, { etiquetas: [extra.id, 'e-urg'] })).etiquetas).toEqual([
        extra.id,
        'e-urg',
      ]);
      await expect(atualizarCartao(c.id, { etiquetas: ['nao-existe'] })).rejects.toMatchObject({
        campos: { etiquetas: expect.any(String) },
      });
    });
  });

  describe('listas', () => {
    it('cria no fim, renomeia, arquiva e exclui com os cartões', async () => {
      const q = await primeiroQuadro();
      const nova = await criarLista(q.id, ' Backlog ');
      expect(nova).toMatchObject({ nome: 'Backlog', posicao: 5120, arquivada: false });
      expect((await listasDo(q.id)).at(-1)?.id).toBe(nova.id);

      expect((await renomearLista(nova.id, 'Ideias')).nome).toBe('Ideias');

      const c = await criarCartao(nova.id, 'Na lista nova');
      await arquivarLista(nova.id);
      expect((await listasDo(q.id)).map((l) => l.id)).not.toContain(nova.id);
      expect((await listarCartoes()).map((x) => x.id)).not.toContain(c.id);

      await excluirLista(nova.id);
      expect(await obterCartao(c.id)).toBeUndefined();
      expect(gravado(CHAVE_LISTAS)).toHaveLength(4);
    });

    it('rejeita nome vazio ou longo e quadro ou lista inexistente', async () => {
      const q = await primeiroQuadro();
      await expect(criarLista(q.id, '  ')).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(criarLista(q.id, 'x'.repeat(81))).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(criarLista('x', 'Lista')).rejects.toThrow('Quadro não encontrado.');
      await expect(renomearLista('x', 'Lista')).rejects.toThrow('Lista não encontrada.');
      await expect(arquivarLista('x')).rejects.toThrow('Lista não encontrada.');
      await excluirLista('x');
    });

    it('reordena para o início, meio e fim', async () => {
      const q = await primeiroQuadro();
      const [a, b, c, d] = await listasDo(q.id);
      const nomes = async () => (await listasDo(q.id)).map((l) => l.nome);

      await reordenarLista(ok(d).id, 0);
      expect(await nomes()).toEqual([ok(d).nome, ok(a).nome, ok(b).nome, ok(c).nome]);

      await reordenarLista(ok(d).id, 2);
      expect(await nomes()).toEqual([ok(a).nome, ok(b).nome, ok(d).nome, ok(c).nome]);

      await reordenarLista(ok(a).id, 99);
      expect(await nomes()).toEqual([ok(b).nome, ok(d).nome, ok(c).nome, ok(a).nome]);
      await expect(reordenarLista('x', 0)).rejects.toThrow('Lista não encontrada.');
    });

    it('reordenar muitas vezes no mesmo ponto mantém a ordem (renumera posições coladas)', async () => {
      const q = await primeiroQuadro();
      const [a, b, c] = await listasDo(q.id);
      for (let i = 0; i < 60; i++) {
        await reordenarLista(i % 2 === 0 ? ok(c).id : ok(b).id, 1);
      }
      const ordem = await listasDo(q.id);
      const posicoes = ordem.map((l) => l.posicao);
      expect(posicoes).toEqual([...posicoes].sort((x, y) => x - y));
      expect(new Set(posicoes).size).toBe(4);
      expect(ordem[0]?.id).toBe(ok(a).id);
    });
  });

  describe('cartões', () => {
    it('cria no fim da lista com os valores padrão, criado por "Eu"', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const antes = cartoesDaLista(await listarCartoes(q.id), ok(lista).id);
      const c = await criarCartao(ok(lista).id, '  Novo cartão  ');
      expect(c).toMatchObject({
        titulo: 'Novo cartão',
        quadro_id: q.id,
        lista_id: ok(lista).id,
        descricao: '',
        etiquetas: [],
        responsaveis: [],
        prazo: null,
        concluida: false,
        checklist: [],
        comentarios: [],
        procedimento_ref: null,
        arquivada: false,
        criado_por: USUARIO_ATUAL,
      });
      expect(c.posicao).toBe((antes.at(-1)?.posicao ?? 0) + 1024);
      expect(c.criado_em).toBe(c.atualizado_em);
      const depois = cartoesDaLista(await listarCartoes(q.id), ok(lista).id);
      expect(depois.at(-1)?.id).toBe(c.id);
    });

    it('rejeita título vazio ou longo e lista inexistente', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      await expect(criarCartao(ok(lista).id, '  ')).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(criarCartao(ok(lista).id, 'x'.repeat(201))).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
      await expect(criarCartao('x', 'Título')).rejects.toThrow('Lista não encontrada.');
    });

    it('edita só os campos informados, apara textos e atualiza atualizado_em', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const c = await criarCartao(ok(lista).id, 'Original');
      vi.setSystemTime(new Date(2026, 11, 5, 9, 0, 0));
      const editado = await atualizarCartao(c.id, {
        titulo: '  Editado ',
        descricao: ' Detalhe ',
        prazo: '2026-12-20',
        responsaveis: [' Ana Exemplo ', 'ana exemplo', ''],
        procedimento_ref: 'PROC-SOMA-USUARIO-LOJA',
      });
      expect(editado).toMatchObject({
        titulo: 'Editado',
        descricao: 'Detalhe',
        prazo: '2026-12-20',
        responsaveis: ['Ana Exemplo'],
        procedimento_ref: 'PROC-SOMA-USUARIO-LOJA',
        concluida: false,
      });
      expect(editado.atualizado_em > c.atualizado_em).toBe(true);
      expect(await obterCartao(c.id)).toEqual(editado);
      expect(
        (await atualizarCartao(c.id, { prazo: null, procedimento_ref: null })).prazo,
      ).toBeNull();
    });

    it('rejeita alterações inválidas e não grava nada', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const c = await criarCartao(ok(lista).id, 'Original');
      await expect(atualizarCartao(c.id, { titulo: ' ' })).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
      await expect(atualizarCartao(c.id, { prazo: '2026-02-30' })).rejects.toMatchObject({
        campos: { prazo: expect.any(String) },
      });
      await expect(
        atualizarCartao(c.id, { procedimento_ref: 'PROC-NAO-EXISTE' }),
      ).rejects.toMatchObject({ campos: { procedimento_ref: expect.any(String) } });
      await expect(atualizarCartao('x', { titulo: 'Y' })).rejects.toThrow('Cartão não encontrado.');
      expect((await obterCartao(c.id))?.titulo).toBe('Original');
    });

    it('concluir e reabrir', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const c = await criarCartao(ok(lista).id, 'Tarefa');
      expect((await concluirCartao(c.id)).concluida).toBe(true);
      expect((await obterCartao(c.id))?.concluida).toBe(true);
      expect((await reabrirCartao(c.id)).concluida).toBe(false);
    });

    it('arquivar tira das consultas e excluir remove de vez', async () => {
      const q = await primeiroQuadro();
      const [lista] = await listasDo(q.id);
      const a = await criarCartao(ok(lista).id, 'Arquivar');
      const b = await criarCartao(ok(lista).id, 'Excluir');
      await arquivarCartao(a.id);
      await excluirCartao(b.id);
      const ids = (await listarCartoes()).map((c) => c.id);
      expect(ids).not.toContain(a.id);
      expect(ids).not.toContain(b.id);
      expect((await obterCartao(a.id))?.arquivada).toBe(true);
      expect(await obterCartao(b.id)).toBeUndefined();
      await expect(arquivarCartao('x')).rejects.toThrow('Cartão não encontrado.');
      await excluirCartao('x');
    });

    it('alterar o objeto devolvido não altera os dados', async () => {
      const [primeiro] = await listarCartoes();
      ok(primeiro).titulo = 'Alterado fora do serviço';
      ok(primeiro).checklist.push({ texto: 'x', feito: false });
      const igual = await obterCartao(ok(primeiro).id);
      expect(igual?.titulo).not.toBe('Alterado fora do serviço');
      expect(igual?.checklist).not.toContainEqual({ texto: 'x', feito: false });
    });
  });

  describe('mover cartão', () => {
    const titulosDa = async (listaId: string) =>
      cartoesDaLista(await listarCartoes(), listaId).map((c) => c.titulo);

    it('move entre listas na posição escolhida e no fim por padrão', async () => {
      const q = await criarQuadro('Quadro de mover');
      const [l1, l2] = await listasDo(q.id);
      const a = await criarCartao(ok(l1).id, 'A');
      await criarCartao(ok(l1).id, 'B');
      await criarCartao(ok(l2).id, 'X');
      await criarCartao(ok(l2).id, 'Y');

      await moverCartao(a.id, ok(l2).id, 1);
      expect(await titulosDa(ok(l2).id)).toEqual(['X', 'A', 'Y']);
      expect(await titulosDa(ok(l1).id)).toEqual(['B']);
      expect((await obterCartao(a.id))?.lista_id).toBe(ok(l2).id);

      await moverCartao(a.id, ok(l1).id);
      expect(await titulosDa(ok(l1).id)).toEqual(['B', 'A']);
    });

    it('reordena dentro da mesma lista (início, meio e fim)', async () => {
      const q = await criarQuadro('Quadro de ordem');
      const [l] = await listasDo(q.id);
      const [a, , c, d] = [
        await criarCartao(ok(l).id, 'A'),
        await criarCartao(ok(l).id, 'B'),
        await criarCartao(ok(l).id, 'C'),
        await criarCartao(ok(l).id, 'D'),
      ];
      await moverCartao(ok(d).id, ok(l).id, 0);
      expect(await titulosDa(ok(l).id)).toEqual(['D', 'A', 'B', 'C']);
      await moverCartao(ok(d).id, ok(l).id, 2);
      expect(await titulosDa(ok(l).id)).toEqual(['A', 'B', 'D', 'C']);
      await moverCartao(ok(a).id, ok(l).id, 99);
      expect(await titulosDa(ok(l).id)).toEqual(['B', 'D', 'C', 'A']);
      await moverCartao(ok(c).id, ok(l).id, 0);
      expect(await titulosDa(ok(l).id)).toEqual(['C', 'B', 'D', 'A']);
    });

    it('mover muitas vezes para o mesmo ponto mantém a ordem', async () => {
      const q = await criarQuadro('Quadro de precisão');
      const [l] = await listasDo(q.id);
      const a = await criarCartao(ok(l).id, 'A');
      const b = await criarCartao(ok(l).id, 'B');
      const c = await criarCartao(ok(l).id, 'C');
      for (let i = 0; i < 60; i++) await moverCartao(i % 2 === 0 ? c.id : b.id, ok(l).id, 1);
      const ordem = cartoesDaLista(await listarCartoes(), ok(l).id);
      expect(ordem[0]?.id).toBe(a.id);
      expect(new Set(ordem.map((x) => x.posicao)).size).toBe(3);
    });

    it('move para lista de outro quadro e troca o quadro_id', async () => {
      const q1 = await primeiroQuadro();
      const q2 = await criarQuadro('Outro quadro');
      const [l1] = await listasDo(q1.id);
      const [l2] = await listasDo(q2.id);
      const c = await criarCartao(ok(l1).id, 'Viajante');
      const movido = await moverCartao(c.id, ok(l2).id);
      expect(movido.quadro_id).toBe(q2.id);
    });

    it('rejeita cartão ou lista inexistente e lista arquivada', async () => {
      const q = await primeiroQuadro();
      const [l1, l2] = await listasDo(q.id);
      const c = await criarCartao(ok(l1).id, 'C');
      await expect(moverCartao('x', ok(l1).id)).rejects.toThrow('Cartão não encontrado.');
      await expect(moverCartao(c.id, 'x')).rejects.toThrow('Lista não encontrada.');
      await arquivarLista(ok(l2).id);
      await expect(moverCartao(c.id, ok(l2).id)).rejects.toThrow('arquivada');
    });

    it('posicaoEntre segue a regra do protótipo', () => {
      expect(posicaoEntre([], 0)).toBe(1024);
      expect(posicaoEntre([{ posicao: 1024 }], 0)).toBe(0);
      expect(posicaoEntre([{ posicao: 1024 }], 1)).toBe(2048);
      expect(posicaoEntre([{ posicao: 1024 }, { posicao: 2048 }], 1)).toBe(1536);
      expect(posicaoEntre([{ posicao: 1024 }], 50)).toBe(2048);
    });
  });

  describe('checklist, comentários e membros', () => {
    async function novoCartao() {
      const q = await primeiroQuadro();
      const [l] = await listasDo(q.id);
      return criarCartao(ok(l).id, 'Cartão completo');
    }

    it('adiciona, marca, edita e remove itens da checklist', async () => {
      const c = await novoCartao();
      await adicionarItemChecklist(c.id, ' Primeiro ');
      await adicionarItemChecklist(c.id, 'Segundo');
      let atual = await atualizarItemChecklist(c.id, 0, { feito: true });
      expect(atual.checklist).toEqual([
        { texto: 'Primeiro', feito: true },
        { texto: 'Segundo', feito: false },
      ]);
      atual = await atualizarItemChecklist(c.id, 1, { texto: 'Segundo editado' });
      expect(atual.checklist[1]?.texto).toBe('Segundo editado');
      atual = await removerItemChecklist(c.id, 0);
      expect(atual.checklist).toEqual([{ texto: 'Segundo editado', feito: false }]);
    });

    it('rejeita item vazio ou longo e índice inexistente', async () => {
      const c = await novoCartao();
      await expect(adicionarItemChecklist(c.id, ' ')).rejects.toMatchObject({
        campos: { checklist: expect.any(String) },
      });
      await expect(adicionarItemChecklist(c.id, 'x'.repeat(201))).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
      await expect(atualizarItemChecklist(c.id, 3, { feito: true })).rejects.toThrow(
        'Item da checklist não encontrado.',
      );
      await expect(removerItemChecklist(c.id, 0)).rejects.toThrow(
        'Item da checklist não encontrado.',
      );
      await expect(adicionarItemChecklist('x', 'Item')).rejects.toThrow('Cartão não encontrado.');
    });

    it('comentário tem autor "Eu" e data de agora, e vem no fim da lista', async () => {
      const c = await novoCartao();
      await adicionarComentario(c.id, ' Primeiro ');
      vi.setSystemTime(new Date(2026, 11, 4, 13, 0, 0));
      const atual = await adicionarComentario(c.id, 'Segundo');
      expect(atual.comentarios.map((x) => x.texto)).toEqual(['Primeiro', 'Segundo']);
      expect(atual.comentarios[1]).toEqual({
        autor: 'Eu',
        em: new Date(2026, 11, 4, 13, 0, 0).toISOString(),
        texto: 'Segundo',
      });
      expect((await obterCartao(c.id))?.comentarios).toHaveLength(2);
    });

    it('rejeita comentário vazio ou longo', async () => {
      const c = await novoCartao();
      await expect(adicionarComentario(c.id, '  ')).rejects.toBeInstanceOf(ErroValidacaoDemanda);
      await expect(adicionarComentario(c.id, 'x'.repeat(2001))).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
      await expect(adicionarComentario('x', 'Oi')).rejects.toThrow('Cartão não encontrado.');
    });

    it('atribui a "Eu" sem duplicar, adiciona e remove membros', async () => {
      const c = await novoCartao();
      await atribuirAMim(c.id);
      expect((await atribuirAMim(c.id)).responsaveis).toEqual(['Eu']);
      await adicionarResponsavel(c.id, 'exemplo@exemplo.com');
      expect((await obterCartao(c.id))?.responsaveis).toEqual(['Eu', 'exemplo@exemplo.com']);
      expect((await removerResponsavel(c.id, ' EU ')).responsaveis).toEqual([
        'exemplo@exemplo.com',
      ]);
    });

    it('rejeita membro com nome longo e mais de 20 membros', async () => {
      const c = await novoCartao();
      await expect(adicionarResponsavel(c.id, 'x'.repeat(81))).rejects.toMatchObject({
        campos: { responsaveis: expect.any(String) },
      });
      const muitos = Array.from({ length: 21 }, (_, i) => `Membro ${i}`);
      await expect(atualizarCartao(c.id, { responsaveis: muitos })).rejects.toBeInstanceOf(
        ErroValidacaoDemanda,
      );
    });
  });

  describe('indicador de atrasado', () => {
    it('só é atrasado se não concluído e com prazo anterior a hoje', () => {
      expect(estaAtrasado(cartao({ prazo: '2026-12-03' }), HOJE)).toBe(true);
      expect(estaAtrasado(cartao({ prazo: HOJE }), HOJE)).toBe(false);
      expect(estaAtrasado(cartao({ prazo: '2026-12-05' }), HOJE)).toBe(false);
      expect(estaAtrasado(cartao({ prazo: null }), HOJE)).toBe(false);
      expect(estaAtrasado(cartao({ prazo: '2026-12-03', concluida: true }), HOJE)).toBe(false);
    });

    it('usa a data de hoje por padrão', () => {
      expect(estaAtrasado(cartao({ prazo: '2026-12-03' }))).toBe(true);
      expect(estaAtrasado(cartao({ prazo: '2026-12-04' }))).toBe(false);
    });

    it('somarDias passa de mês e de ano', () => {
      expect(somarDias('2026-12-30', 3)).toBe('2027-01-02');
      expect(somarDias('2026-03-01', -1)).toBe('2026-02-28');
    });
  });

  describe('filtros', () => {
    const lista = [
      cartao({ id: '1', titulo: 'Revisar Contrato', descricao: 'urgente', etiquetas: ['e1'] }),
      cartao({ id: '2', titulo: 'Outra', responsaveis: ['Ana Exemplo'] }),
      cartao({ id: '3', titulo: 'Mais uma', etiquetas: ['e1', 'e2'], responsaveis: ['Eu'] }),
    ];
    const ids = (f: Parameters<typeof filtrarCartoes>[1]) =>
      filtrarCartoes(lista, f).map((c) => c.id);

    it('filtro vazio devolve tudo', () => {
      expect(ids({})).toEqual(['1', '2', '3']);
      expect(ids(undefined)).toEqual(['1', '2', '3']);
    });

    it('texto procura no título e na descrição sem diferenciar maiúsculas', () => {
      expect(ids({ texto: 'contrato' })).toEqual(['1']);
      expect(ids({ texto: ' URGENTE ' })).toEqual(['1']);
      expect(ids({ texto: 'nada' })).toEqual([]);
    });

    it('etiqueta e membro, inclusive "sem membro", e combinações', () => {
      expect(ids({ etiqueta: 'e1' })).toEqual(['1', '3']);
      expect(ids({ etiqueta: 'e2' })).toEqual(['3']);
      expect(ids({ membro: 'ana exemplo' })).toEqual(['2']);
      expect(ids({ membro: SEM_MEMBRO })).toEqual(['1']);
      expect(ids({ etiqueta: 'e1', membro: 'Eu' })).toEqual(['3']);
    });

    it('listarMembros e resumirCartoes', () => {
      expect(listarMembros(lista)).toEqual(['Ana Exemplo', 'Eu']);
      const r = resumirCartoes(
        [
          cartao({ prazo: '2026-12-01' }),
          cartao({ prazo: '2026-12-01', concluida: true }),
          cartao({ prazo: null }),
        ],
        HOJE,
      );
      expect(r).toEqual({ total: 3, abertos: 2, atrasados: 1 });
    });
  });

  describe('visão Quadro', () => {
    it('agrupa os cartões por lista, cada grupo por posição', async () => {
      const q = await primeiroQuadro();
      const listas = await listasDo(q.id);
      const grupos = agruparPorLista(await listarCartoes(q.id), listas);
      expect(Object.keys(grupos)).toEqual(listas.map((l) => l.id));
      expect(Object.values(grupos).flat()).toHaveLength(10);
      for (const g of Object.values(grupos)) {
        const pos = g.map((c) => c.posicao);
        expect(pos).toEqual([...pos].sort((a, b) => a - b));
      }
    });
  });

  describe('visão Minhas tarefas', () => {
    it('agrupa em Atrasados, Hoje, Próximos 7 dias, Depois, Sem prazo e Concluídos', async () => {
      const g = agruparMinhasTarefas(await listarCartoes(), {}, HOJE);
      expect(g.atrasados).toHaveLength(2);
      expect(g.hoje).toHaveLength(1);
      expect(g.proximos7Dias).toHaveLength(1);
      expect(g.depois).toHaveLength(1);
      expect(g.semPrazo).toHaveLength(1);
      expect(g.concluidos).toHaveLength(1);
      expect(g.atrasados.every((c) => ok(c.prazo) < HOJE && !c.concluida)).toBe(true);
      expect(g.hoje.every((c) => c.prazo === HOJE)).toBe(true);
      // só cartões de "Eu"
      for (const c of Object.values(g).flat()) expect(c.responsaveis).toContain('Eu');
    });

    it('limites do grupo "Próximos 7 dias" e "Depois"', () => {
      const lista = [
        cartao({ id: 'a', responsaveis: ['Eu'], prazo: '2026-12-05' }),
        cartao({ id: 'b', responsaveis: ['Eu'], prazo: '2026-12-11' }),
        cartao({ id: 'c', responsaveis: ['Eu'], prazo: '2026-12-12' }),
        cartao({ id: 'd', responsaveis: ['Outra'], prazo: '2026-12-05' }),
      ];
      const g = agruparMinhasTarefas(lista, {}, HOJE);
      expect(g.proximos7Dias.map((c) => c.id)).toEqual(['a', 'b']);
      expect(g.depois.map((c) => c.id)).toEqual(['c']);
    });

    it('ordena cada grupo por prazo e aplica filtros', async () => {
      const g = agruparMinhasTarefas(await listarCartoes(), {}, HOJE);
      const prazos = g.atrasados.map((c) => ok(c.prazo));
      expect(prazos).toEqual([...prazos].sort());
      const filtrado = agruparMinhasTarefas(await listarCartoes(), { texto: 'rede' }, HOJE);
      expect(Object.values(filtrado).flat().length).toBe(1);
    });

    it('atribuir a mim faz o cartão aparecer na visão', async () => {
      const antes = agruparMinhasTarefas(await listarCartoes(), {}, HOJE);
      const alvo = (await listarCartoes()).find((c) => !c.responsaveis.includes('Eu'));
      await atribuirAMim(ok(alvo).id);
      const depois = agruparMinhasTarefas(await listarCartoes(), {}, HOJE);
      const total = (x: typeof antes) => Object.values(x).flat().length;
      expect(total(depois)).toBe(total(antes) + 1);
    });
  });

  describe('visão Calendário', () => {
    it('agrupa por dia só os cartões com prazo e conta os sem prazo em aberto', async () => {
      const cartoes = await listarCartoes();
      const dias = cartoesPorDia(cartoes);
      expect(Object.keys(dias).every((d) => DATA.test(d))).toBe(true);
      expect(dias[HOJE]).toHaveLength(1);
      expect(Object.values(dias).flat()).toHaveLength(cartoes.filter((c) => c.prazo).length);
      // cartão 04 está em aberto sem prazo; o 10 está concluído sem prazo
      expect(contarSemPrazoEmAberto(cartoes)).toBe(1);
    });

    it('vários cartões no mesmo dia ficam juntos, por posição', () => {
      const dias = cartoesPorDia([
        cartao({ id: 'b', prazo: '2026-12-10', posicao: 2048 }),
        cartao({ id: 'a', prazo: '2026-12-10', posicao: 1024 }),
        cartao({ id: 'c', prazo: null }),
      ]);
      expect(dias['2026-12-10']?.map((c) => c.id)).toEqual(['a', 'b']);
      expect(Object.keys(dias)).toEqual(['2026-12-10']);
    });
  });

  describe('validação', () => {
    it('dados mínimos válidos retornam objeto vazio', () => {
      expect(validarDemanda(dadosCartao())).toEqual({});
      expect(validarNomeQuadro('ab')).toEqual({});
      expect(validarNomeLista('a')).toEqual({});
    });

    it.each<[string, Partial<DadosDemanda>, string]>([
      ['título vazio', { titulo: '  ' }, 'titulo'],
      ['título com mais de 200', { titulo: 't'.repeat(201) }, 'titulo'],
      ['descrição com mais de 5000', { descricao: 'd'.repeat(5001) }, 'descricao'],
      ['prazo em outro formato', { prazo: '04/12/2026' }, 'prazo'],
      ['prazo com data inexistente', { prazo: '2026-02-30' }, 'prazo'],
      ['concluída não booleana', { concluida: 'sim' as unknown as boolean }, 'concluida'],
      ['membro com mais de 80', { responsaveis: ['m'.repeat(81)] }, 'responsaveis'],
      [
        'mais de 20 membros',
        { responsaveis: Array.from({ length: 21 }, (_, i) => `M${i}`) },
        'responsaveis',
      ],
      ['item de checklist vazio', { checklist: [{ texto: ' ', feito: false }] }, 'checklist'],
      [
        'item de checklist com mais de 200',
        { checklist: [{ texto: 'i'.repeat(201), feito: false }] },
        'checklist',
      ],
      [
        'mais de 100 itens',
        { checklist: Array.from({ length: 101 }, () => ({ texto: 'i', feito: false })) },
        'checklist',
      ],
      ['procedimento inexistente', { procedimento_ref: 'PROC-X' }, 'procedimento_ref'],
    ])('%s gera erro só no campo', (_caso, extra, campo) => {
      const erros = validarDemanda(dadosCartao(extra));
      expect(Object.keys(erros)).toEqual([campo]);
      expect(erros[campo]).toBeTruthy();
    });

    it('aceita os limites exatos', () => {
      expect(
        validarDemanda(
          dadosCartao({
            titulo: 't'.repeat(LIMITES_DEMANDA.titulo),
            descricao: 'd'.repeat(LIMITES_DEMANDA.descricao),
            prazo: '2028-02-29',
            responsaveis: Array.from({ length: 20 }, (_, i) => `M${i}`),
            checklist: [{ texto: 'i'.repeat(200), feito: true }],
            procedimento_ref: 'PROC-SOMA-USUARIO-LOJA',
          }),
        ),
      ).toEqual({});
      expect(validarNomeQuadro('q'.repeat(80))).toEqual({});
      expect(validarNomeLista('l'.repeat(80))).toEqual({});
      expect(validarEtiqueta('e'.repeat(30), 'cinza')).toEqual({});
    });

    it('nomes de quadro e lista inválidos geram erro em "nome"', () => {
      expect(validarNomeQuadro('a').nome).toBeTruthy();
      expect(validarNomeQuadro('q'.repeat(81)).nome).toBeTruthy();
      expect(validarNomeLista('').nome).toBeTruthy();
      expect(validarNomeLista('l'.repeat(81)).nome).toBeTruthy();
    });
  });

  describe('armazenamento indisponível', () => {
    it('rejeita com mensagem clara se o navegador recusar a gravação', async () => {
      const espiao = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('cheio');
      });
      await expect(criarQuadro('Quadro novo')).rejects.toThrow(
        'Não foi possível salvar no navegador.',
      );
      espiao.mockRestore();
    });
  });
});
