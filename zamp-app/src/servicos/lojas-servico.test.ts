import { adicionarEvidencia, obterEntregaDaLoja } from './entrega-servico.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_LOJAS,
  CHAVE_PENDENCIAS,
  ErroValidacaoLoja,
  atualizarLoja,
  contarLojasPorUf,
  criarLoja,
  excluirLoja,
  listarLojas,
  listarPendencias,
  listarPendenciasDaLoja,
  obterLoja,
  obterLojasEmImplantacao,
  obterLojasPorUf,
  validarLoja,
  type DadosLoja,
} from './lojas-servico.ts';
import {
  CATEGORIAS_PENDENCIA,
  ETAPAS_IMPLANTACAO,
  RISCOS_IMPLANTACAO,
  SITUACOES_IMPLANTACAO,
  SITUACOES_LOJA,
  TIPOS_PROJETO,
  UFS_BRASIL,
  type Loja,
} from '../tipos/loja.ts';
import lojasJson from '../dados/lojas.json';
import pendenciasJson from '../dados/implantacao_pendencias.json';

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const valores = (lista: ReadonlyArray<readonly [string, string]>) => lista.map(([v]) => v);

const novaLoja = (extra: Partial<DadosLoja> = {}): DadosLoja => ({
  nome: 'Loja Teste',
  uf: 'PR',
  cidade: 'Curitiba',
  situacao: 'ativa',
  ...extra,
});

/** Simula dados vindos de formulário, com valores fora dos tipos. */
const comoDados = (v: Record<string, unknown>) => v as unknown as DadosLoja;

// Os testes leem os dados gravados direto do localStorage só para conferir a persistência.
const gravado = (chave: string): unknown =>
  JSON.parse(window.localStorage.getItem(chave) ?? 'null');

beforeEach(() => {
  window.localStorage.clear();
});

describe('lojas-servico', () => {
  describe('dados iniciais', () => {
    it('no primeiro uso lista as lojas e pendências fictícias', async () => {
      expect(window.localStorage.getItem(CHAVE_LOJAS)).toBeNull();
      expect(await listarLojas()).toHaveLength(lojasJson.length);
      expect(await listarPendencias()).toHaveLength(pendenciasJson.length);
      expect(lojasJson).toHaveLength(27);
      expect(pendenciasJson).toHaveLength(16);
    });

    it('lista ordenada pelo nome (pt-BR)', async () => {
      const nomes = (await listarLojas()).map((l) => l.nome);
      expect(nomes).toEqual([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    });

    it.each([
      ['JSON inválido', '{não é json'],
      ['não é lista', '{"l":[]}'],
      ['itens sem os campos', '[{"id":1}]'],
    ])('armazenamento corrompido (%s) cai nos dados fictícios', async (_caso, conteudo) => {
      window.localStorage.setItem(CHAVE_LOJAS, conteudo);
      window.localStorage.setItem(CHAVE_PENDENCIAS, conteudo);
      expect(await listarLojas()).toHaveLength(lojasJson.length);
      expect(await listarPendencias()).toHaveLength(pendenciasJson.length);
    });

    it('lista vazia gravada é respeitada (todas as lojas excluídas)', async () => {
      window.localStorage.setItem(CHAVE_LOJAS, '[]');
      expect(await listarLojas()).toEqual([]);
    });

    it('lojas fictícias têm ids únicos e campos válidos', async () => {
      const lojas = await listarLojas();
      expect(new Set(lojas.map((l) => l.id)).size).toBe(lojas.length);
      for (const l of lojas) {
        expect(UFS_BRASIL).toContain(l.uf);
        expect(l.nome).toBeTruthy();
        expect(l.cidade).toBeTruthy();
        expect(valores(SITUACOES_LOJA)).toContain(l.situacao);
        if (l.etapa !== undefined) expect(valores(ETAPAS_IMPLANTACAO)).toContain(l.etapa);
        if (l.risco !== undefined) expect(valores(RISCOS_IMPLANTACAO)).toContain(l.risco);
        if (l.situacao_impl !== undefined) {
          expect(valores(SITUACOES_IMPLANTACAO)).toContain(l.situacao_impl);
        }
        if (l.inauguracao !== undefined) expect(l.inauguracao).toMatch(DATA);
        // Os dados fictícios passam na mesma validação do cadastro.
        expect(validarLoja({ ...l, id: undefined } as DadosLoja)).toEqual({});
      }
      expect(new Set(lojas.map((l) => l.situacao)).size).toBe(SITUACOES_LOJA.length);
    });

    it('pendências fictícias cobrem categorias, críticas, concluídas e vencidas', async () => {
      const pend = await listarPendencias();
      const ids = new Set((await listarLojas()).map((l) => l.id));
      expect(new Set(pend.map((p) => p.id)).size).toBe(pend.length);
      for (const p of pend) {
        expect(ids).toContain(p.loja_id);
        expect(valores(CATEGORIAS_PENDENCIA)).toContain(p.categoria);
        expect(p.titulo).toBeTruthy();
        if (p.prazo) expect(p.prazo).toMatch(DATA);
      }
      expect(new Set(pend.map((p) => p.categoria)).size).toBe(CATEGORIAS_PENDENCIA.length);
      expect(pend.some((p) => p.critica)).toBe(true);
      expect(pend.some((p) => p.concluida)).toBe(true);
      // vencida = não concluída com prazo anterior à data de referência
      expect(pend.some((p) => !p.concluida && p.prazo && p.prazo < '2026-12-01')).toBe(true);
    });

    it('pendências vêm por prazo, sem prazo no fim', async () => {
      const prazos = (await listarPendencias()).map((p) => p.prazo ?? '9999');
      expect(prazos).toEqual([...prazos].sort());
    });
  });

  describe('obterLoja e listarPendenciasDaLoja', () => {
    it('obtém uma loja pelo id e undefined para id inexistente', async () => {
      expect((await obterLoja('loja-001'))?.id).toBe('loja-001');
      expect(await obterLoja('inexistente')).toBeUndefined();
    });

    it('retorna somente pendências da loja pedida', async () => {
      const pend = await listarPendenciasDaLoja('loja-012');
      expect(pend.length).toBeGreaterThan(0);
      expect(pend.every((p) => p.loja_id === 'loja-012')).toBe(true);
      expect(await listarPendenciasDaLoja('loja-001')).toEqual([]);
      expect(await listarPendenciasDaLoja('inexistente')).toEqual([]);
    });

    it('alterar o objeto devolvido não altera os dados', async () => {
      const [primeira] = await listarLojas();
      if (!primeira) throw new Error('sem lojas');
      primeira.nome = 'Alterada fora do serviço';
      expect((await obterLoja(primeira.id))?.nome).not.toBe('Alterada fora do serviço');
    });
  });

  describe('criarLoja', () => {
    it('cria com id único, persiste e aparece nas próximas leituras', async () => {
      const a = await criarLoja(novaLoja({ nome: 'Loja Nova A' }));
      const b = await criarLoja(novaLoja({ nome: 'Loja Nova B' }));
      expect(a.id).toBeTruthy();
      expect(a.id).not.toBe(b.id);

      const lojas = await listarLojas();
      expect(lojas).toHaveLength(lojasJson.length + 2);
      expect(lojas.map((l) => l.id)).toContain(a.id);
      expect(await obterLoja(b.id)).toEqual(b);
      expect(gravado(CHAVE_LOJAS)).toHaveLength(lojasJson.length + 2);
    });

    it('apara os textos, põe a UF em maiúsculas e remove opcionais vazios', async () => {
      const loja = await criarLoja(
        novaLoja({
          nome: '  Loja Aparada  ',
          uf: ' sc ',
          cidade: ' Joinville ',
          codigo: '   ',
          observacao: ' Nota ',
          etapa: '' as DadosLoja['etapa'],
          inauguracao: '',
        }),
      );
      expect(loja).toEqual({
        id: loja.id,
        nome: 'Loja Aparada',
        uf: 'SC',
        cidade: 'Joinville',
        situacao: 'ativa',
        observacao: 'Nota',
      });
      expect('codigo' in loja).toBe(false);
      expect('etapa' in loja).toBe(false);
    });

    it('guarda os campos de implantação', async () => {
      const dados = novaLoja({
        situacao: 'implantacao',
        etapa: 'obras',
        risco: 'alto',
        inauguracao: '2027-03-10',
        situacao_impl: 'ativa',
        cliente: 'Cliente Fictício',
        marca: 'Marca Fictícia',
        montadora: 'Montadora Fictícia',
        escalada: true,
      });
      const loja = await criarLoja(dados);
      expect(loja).toEqual({ id: loja.id, ...dados });
    });

    it('rejeita dados inválidos com ErroValidacaoLoja e não grava nada', async () => {
      const promessa = criarLoja(novaLoja({ nome: ' ', uf: 'XX' }));
      await expect(promessa).rejects.toBeInstanceOf(ErroValidacaoLoja);
      await expect(promessa).rejects.toMatchObject({
        campos: { nome: expect.any(String), uf: expect.any(String) },
      });
      expect(window.localStorage.getItem(CHAVE_LOJAS)).toBeNull();
    });
  });

  describe('atualizarLoja', () => {
    it('substitui os dados mantendo o id e persiste', async () => {
      const atual = await obterLoja('loja-001');
      if (!atual) throw new Error('loja-001 ausente');
      const atualizada = await atualizarLoja(
        'loja-001',
        novaLoja({ nome: 'Loja Centro Renovada', uf: 'SP', cidade: atual.cidade }),
      );
      expect(atualizada.id).toBe('loja-001');
      expect(await obterLoja('loja-001')).toEqual(atualizada);
      expect(await listarLojas()).toHaveLength(lojasJson.length);
    });

    it('remove opcionais que deixaram de ser informados', async () => {
      const criada = await criarLoja(novaLoja({ codigo: 'LJ-1', observacao: 'Antes' }));
      const atualizada = await atualizarLoja(criada.id, novaLoja({ codigo: '' }));
      expect(atualizada.codigo).toBeUndefined();
      expect(atualizada.observacao).toBeUndefined();
    });

    it('rejeita se a loja não existir', async () => {
      await expect(atualizarLoja('inexistente', novaLoja())).rejects.toThrow(
        'Loja não encontrada.',
      );
    });

    it('rejeita dados inválidos com ErroValidacaoLoja', async () => {
      await expect(
        atualizarLoja('loja-001', novaLoja({ situacao: 'fechada' as Loja['situacao'] })),
      ).rejects.toBeInstanceOf(ErroValidacaoLoja);
      expect((await obterLoja('loja-001'))?.situacao).toBe('ativa');
    });
  });

  describe('excluirLoja', () => {
    it('exclui a loja e, em cascata, as pendências dela', async () => {
      const antes = await listarPendenciasDaLoja('loja-012');
      expect(antes.length).toBeGreaterThan(0);
      const totalPendencias = (await listarPendencias()).length;

      await excluirLoja('loja-012');

      expect(await obterLoja('loja-012')).toBeUndefined();
      expect(await listarLojas()).toHaveLength(lojasJson.length - 1);
      expect(await listarPendenciasDaLoja('loja-012')).toEqual([]);
      expect(await listarPendencias()).toHaveLength(totalPendencias - antes.length);
      expect(gravado(CHAVE_PENDENCIAS)).toHaveLength(totalPendencias - antes.length);
    });

    it('exclui também a entrega da loja e preserva a das outras', async () => {
      await adicionarEvidencia('loja-012', {
        titulo: 'Fotos',
        tipo: 'foto',
        url: 'https://exemplo.com.br/a',
        data: '2026-12-05',
      });
      await adicionarEvidencia('loja-001', {
        titulo: 'Fotos',
        tipo: 'foto',
        url: 'https://exemplo.com.br/b',
        data: '2026-12-05',
      });
      await excluirLoja('loja-012');
      expect((await obterEntregaDaLoja('loja-012')).evidencias).toEqual([]);
      expect((await obterEntregaDaLoja('loja-001')).evidencias).toHaveLength(1);
    });

    it('não mexe em nada se o id não existir', async () => {
      await excluirLoja('inexistente');
      expect(await listarLojas()).toHaveLength(lojasJson.length);
      expect(window.localStorage.getItem(CHAVE_LOJAS)).toBeNull();
    });

    it('loja criada e excluída some das leituras', async () => {
      const loja = await criarLoja(novaLoja());
      await excluirLoja(loja.id);
      expect(await obterLoja(loja.id)).toBeUndefined();
      expect(await listarLojas()).toHaveLength(lojasJson.length);
    });
  });

  describe('validarLoja', () => {
    it('dados mínimos válidos retornam objeto vazio', () => {
      expect(validarLoja(novaLoja())).toEqual({});
      expect(validarLoja(novaLoja({ cidade: '' }))).toEqual({});
    });

    it.each<[string, Record<string, unknown>, keyof DadosLoja]>([
      ['nome vazio', { nome: '' }, 'nome'],
      ['nome só com espaços', { nome: '   ' }, 'nome'],
      ['nome com mais de 120', { nome: 'a'.repeat(121) }, 'nome'],
      ['uf vazia', { uf: '' }, 'uf'],
      ['uf fora das 27', { uf: 'XX' }, 'uf'],
      ['cidade com mais de 80', { cidade: 'c'.repeat(81) }, 'cidade'],
      ['código com mais de 40', { codigo: 'x'.repeat(41) }, 'codigo'],
      ['observação com mais de 500', { observacao: 'o'.repeat(501) }, 'observacao'],
      ['situação vazia', { situacao: '' }, 'situacao'],
      ['situação inválida', { situacao: 'fechada' }, 'situacao'],
      ['etapa inválida', { etapa: 'mudanca' }, 'etapa'],
      ['risco inválido', { risco: 'altissimo' }, 'risco'],
      ['situação de implantação inválida', { situacao_impl: 'parada' }, 'situacao_impl'],
      ['inauguração em outro formato', { inauguracao: '10/03/2027' }, 'inauguracao'],
      ['inauguração com data inexistente', { inauguracao: '2027-02-30' }, 'inauguracao'],
      ['cliente com mais de 80', { cliente: 'c'.repeat(81) }, 'cliente'],
      ['marca com mais de 60', { marca: 'm'.repeat(61) }, 'marca'],
      ['montadora com mais de 80', { montadora: 'm'.repeat(81) }, 'montadora'],
      ['escalada não booleana', { escalada: 'sim' }, 'escalada'],
    ])('%s gera erro só no campo', (_caso, extra, campo) => {
      const erros = validarLoja(comoDados({ ...novaLoja(), ...extra }));
      expect(Object.keys(erros)).toEqual([campo]);
      expect(erros[campo]).toBeTruthy();
    });

    it('aceita os limites exatos e UF em minúsculas', () => {
      expect(
        validarLoja(
          novaLoja({
            nome: 'a'.repeat(120),
            uf: 'df',
            cidade: 'c'.repeat(80),
            codigo: 'x'.repeat(40),
            observacao: 'o'.repeat(500),
            inauguracao: '2028-02-29',
          }),
        ),
      ).toEqual({});
    });
  });

  describe('funções puras sobre a lista', () => {
    const lista: Loja[] = [
      { id: 'a', nome: 'A', uf: 'SP', cidade: 'X', situacao: 'ativa' },
      { id: 'b', nome: 'B', uf: 'SP', cidade: 'Y', situacao: 'implantacao', etapa: 'obras' },
      { id: 'c', nome: 'C', uf: 'RJ', cidade: 'Z', situacao: 'pausada' },
    ];

    it('obterLojasPorUf filtra pela sigla (aceita minúsculas)', () => {
      expect(obterLojasPorUf(lista, 'sp').map((l) => l.id)).toEqual(['a', 'b']);
      expect(obterLojasPorUf(lista, 'AC')).toEqual([]);
    });

    it('contarLojasPorUf conta por UF e filtra pela situação', () => {
      expect(contarLojasPorUf(lista)).toEqual({ SP: 2, RJ: 1 });
      expect(contarLojasPorUf(lista, 'pausada')).toEqual({ RJ: 1 });
      expect(contarLojasPorUf([])).toEqual({});
    });

    it('obterLojasEmImplantacao retorna as que têm etapa', () => {
      expect(obterLojasEmImplantacao(lista).map((l) => l.id)).toEqual(['b']);
    });

    it('dados fictícios cobrem as faixas da legenda do mapa (1, 2-3, 4-9, 10+)', async () => {
      const n = Object.values(contarLojasPorUf(await listarLojas()));
      expect(n.some((x) => x === 1)).toBe(true);
      expect(n.some((x) => x >= 2 && x <= 3)).toBe(true);
      expect(n.some((x) => x >= 4 && x <= 9)).toBe(true);
      expect(n.some((x) => x >= 10)).toBe(true);
    });

    it('dados fictícios cobrem etapas, riscos e situações de implantação em 2026-2027', async () => {
      const imp = obterLojasEmImplantacao(await listarLojas());
      expect(imp.length).toBeGreaterThanOrEqual(8);
      expect(new Set(imp.map((l) => l.etapa)).size).toBe(ETAPAS_IMPLANTACAO.length);
      expect(new Set(imp.map((l) => l.risco)).size).toBe(RISCOS_IMPLANTACAO.length);
      expect(new Set(imp.map((l) => l.situacao_impl)).size).toBe(SITUACOES_IMPLANTACAO.length);
      expect(imp.some((l) => l.escalada)).toBe(true);
      const datas = imp.map((l) => l.inauguracao).filter((d): d is string => Boolean(d));
      expect(datas.every((d) => d.startsWith('2026') || d.startsWith('2027'))).toBe(true);
      expect(datas.some((d) => d < '2026-12-01')).toBe(true);
      expect(datas.some((d) => d > '2026-12-31')).toBe(true);
    });
  });

  describe('rótulos', () => {
    it('exporta rótulos em português como no protótipo', () => {
      expect(new Map(SITUACOES_LOJA).get('implantacao')).toBe('Em implantação');
      expect(new Map(ETAPAS_IMPLANTACAO).get('pre_inauguracao')).toBe('Pré-inauguração');
      expect(new Map(SITUACOES_IMPLANTACAO).get('analise')).toBe('Em análise');
      expect(new Map(CATEGORIAS_PENDENCIA).get('licencas')).toBe('Licenças');
      expect(new Map(RISCOS_IMPLANTACAO).get('medio')).toBe('Médio');
    });
  });

  describe('campos da ficha da loja (numero e tipo_projeto)', () => {
    it('são opcionais: lojas existentes seguem válidas sem eles', () => {
      expect(validarLoja(novaLoja())).toEqual({});
    });

    it('gravam número e tipo de projeto e apara o número', async () => {
      const loja = await criarLoja(novaLoja({ numero: ' 0123 ', tipo_projeto: 'realocacao' }));
      expect(loja.numero).toBe('0123');
      expect(loja.tipo_projeto).toBe('realocacao');
      expect((await obterLoja(loja.id))?.tipo_projeto).toBe('realocacao');
    });

    it('rejeita tipo de projeto desconhecido e número longo demais', () => {
      const erros = validarLoja(
        comoDados({ ...novaLoja(), tipo_projeto: 'outro', numero: '1'.repeat(21) }),
      );
      expect(erros.tipo_projeto).toBeDefined();
      expect(erros.numero).toMatch(/no máximo 20/);
    });

    it('TIPOS_PROJETO tem os 5 tipos na ordem do Figma', () => {
      expect(TIPOS_PROJETO.map(([v]) => v)).toEqual([
        'abertura',
        'reimagem',
        'reforma',
        'realocacao',
        'desmobilizacao',
      ]);
      expect(TIPOS_PROJETO.map(([, r]) => r)).toContain('Realocação');
    });
  });

  describe('endereço e CEP (opcionais)', () => {
    it('lojas sem os campos seguem válidas', () => {
      expect(validarLoja(novaLoja())).toEqual({});
      expect(validarLoja(novaLoja({ endereco: '', cep: '' }))).toEqual({});
    });

    it('aceita endereço de até 120 caracteres e rejeita 121', () => {
      expect(validarLoja(novaLoja({ endereco: 'e'.repeat(120) }))).toEqual({});
      const erros = validarLoja(novaLoja({ endereco: 'e'.repeat(121) }));
      expect(Object.keys(erros)).toEqual(['endereco']);
      expect(erros.endereco).toMatch(/no máximo 120/);
    });

    it.each(['1234567', '123456789', '12345-67', 'abcde-fgh'])(
      'rejeita CEP fora do formato de 8 dígitos: %s',
      (cep) => {
        const erros = validarLoja(novaLoja({ cep }));
        expect(Object.keys(erros)).toEqual(['cep']);
      },
    );

    it('aceita CEP com hífen ou só números e grava com hífen', async () => {
      expect(validarLoja(novaLoja({ cep: '01310-100' }))).toEqual({});
      expect(validarLoja(novaLoja({ cep: '01310100' }))).toEqual({});
      const loja = await criarLoja(
        novaLoja({ cep: ' 01310100 ', endereco: '  Rua Ficticia, 1  ' }),
      );
      expect(loja).toMatchObject({ cep: '01310-100', endereco: 'Rua Ficticia, 1' });
      expect((await obterLoja(loja.id))?.cep).toBe('01310-100');
      const atual = await atualizarLoja(loja.id, novaLoja({ cep: '20000-000' }));
      expect(atual.cep).toBe('20000-000');
      expect(atual.endereco).toBeUndefined();
    });

    it('criarLoja rejeita CEP inválido com ErroValidacaoLoja', async () => {
      await expect(criarLoja(novaLoja({ cep: '123' }))).rejects.toBeInstanceOf(ErroValidacaoLoja);
    });
  });
});
