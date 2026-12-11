import { describe, expect, it } from 'vitest';
import {
  BLOCOS_HORSE,
  ITENS_HORSE,
  IDS_CONFERENCIA_PROPRIA,
  ID_LOJA_REFERENCIA,
  arredondaPorUf,
  avaliarHorse,
  buscarLojasDeReferencia,
  calcularPrazoEnvio,
  codigoDaLoja,
  destinoDaMarca,
  rotuloDaLoja,
  textoPendencias,
} from './horse-regras.ts';
import { PRAZO_PADRAO_HORSE_DIAS, subtrairDiasUteis } from './prazo-regras.ts';

const SEM_REGRAS = { globais: {}, porLoja: {}, cronogramas: {} };
const TODOS_PROPRIOS = IDS_CONFERENCIA_PROPRIA;
const TODO_CHECKLIST = new Set(['separacao-equipamentos', 'id-sitef', 'ip']);

const completa = {
  marca: 'Burger King',
  conferidos: TODOS_PROPRIOS,
  checklistConcluidos: TODO_CHECKLIST,
  temReferencia: true,
};

describe('catálogo de itens', () => {
  it('tem os 7 blocos e todos os itens do Figma', () => {
    expect(BLOCOS_HORSE.map((b) => b.titulo)).toEqual([
      'Dados cadastrais',
      'Funcionamento',
      'Equipamentos',
      'Rede',
      'Fiscal',
      'Loja de referência',
      'Acessos BK Office',
    ]);
    expect(ITENS_HORSE.map((i) => i.rotulo)).toEqual([
      'Identificação da loja',
      'Endereço da loja',
      'Operação 24h',
      'Horários de funcionamento',
      'Dias de funcionamento',
      'Tipo de funcionamento',
      'Separação de equipamentos',
      'POS',
      'KDS',
      'Bump bar',
      'Servidor',
      'Impressoras',
      'ID CTF/SiTef',
      'IP',
      'Concentradores TEF',
      'IPs das impressoras',
      'SID Token',
      'CSC',
      'Certificado fiscal',
      'Loja de referência',
      'Usuário BK Office',
      'Senha BK Office',
    ]);
  });

  it('itens do checklist e a loja de referência não têm caixa própria', () => {
    expect(IDS_CONFERENCIA_PROPRIA).not.toContain('id-sitef');
    expect(IDS_CONFERENCIA_PROPRIA).not.toContain('ip');
    expect(IDS_CONFERENCIA_PROPRIA).not.toContain('separacao-equipamentos');
    expect(IDS_CONFERENCIA_PROPRIA).not.toContain(ID_LOJA_REFERENCIA);
    expect(IDS_CONFERENCIA_PROPRIA).toContain('senha-bk-office');
  });
});

describe('destino por marca', () => {
  it('Burger King e Subway vão para e-Deploy; Starbucks, para Netlogic', () => {
    expect(destinoDaMarca('Burger King')).toBe('e-deploy');
    expect(destinoDaMarca('BurgerKing')).toBe('e-deploy');
    expect(destinoDaMarca('  subway ')).toBe('e-deploy');
    expect(destinoDaMarca('Starbucks')).toBe('netlogic');
    expect(destinoDaMarca('Marca Aurora')).toBe('a-definir');
    expect(destinoDaMarca(undefined)).toBe('a-definir');
  });

  it('código da loja: sigla da marca + número', () => {
    expect(codigoDaLoja({ marca: 'Burger King', numero: '0421' })).toBe('BK 0421');
    expect(codigoDaLoja({ marca: 'Subway', numero: '0148' })).toBe('SW 0148');
    expect(codigoDaLoja({ marca: 'Starbucks', numero: '0248' })).toBe('SB 0248');
    expect(codigoDaLoja({ marca: 'Marca Aurora', numero: '7' })).toBe('7');
    expect(codigoDaLoja({})).toBe('');
  });
});

describe('Arredondar por UF', () => {
  it('Sim em SP, RJ, MG, ES, RS, GO, PE e MA; Não nos demais', () => {
    for (const uf of ['SP', 'RJ', 'MG', 'ES', 'RS', 'GO', 'PE', 'MA']) {
      expect(arredondaPorUf(uf)).toBe(true);
    }
    for (const uf of ['BA', 'DF', 'PR', 'SC', 'AM', 'CE', 'MT', 'PA']) {
      expect(arredondaPorUf(uf)).toBe(false);
    }
    expect(arredondaPorUf(' sp ')).toBe(true);
  });
});

describe('prazo de envio', () => {
  it('padrão D-9 quando a regra e-Deploy não está definida', () => {
    expect(PRAZO_PADRAO_HORSE_DIAS).toBe(9);
    const p = calcularPrazoEnvio(SEM_REGRAS, 'l1', '2026-12-18', 'e-deploy');
    expect(p).toEqual({
      data: subtrairDiasUteis('2026-12-18', 9),
      dias: 9,
      regraDefinida: false,
    });
    // 18/12/2026 menos 9 dias úteis = 07/12/2026
    expect(p.data).toBe('2026-12-07');
  });

  it('usa a regra e-Deploy das Regras de prazo quando definida (e o ajuste da loja)', () => {
    const global = { ...SEM_REGRAS, globais: { 'e-deploy': 5 } };
    expect(calcularPrazoEnvio(global, 'l1', '2026-12-18', 'e-deploy')).toMatchObject({
      data: '2026-12-11',
      dias: 5,
      regraDefinida: true,
    });
    const loja = { ...global, porLoja: { l1: { 'e-deploy': 2 } } };
    expect(calcularPrazoEnvio(loja, 'l1', '2026-12-18', 'e-deploy').dias).toBe(2);
    expect(calcularPrazoEnvio(loja, 'l2', '2026-12-18', 'e-deploy').dias).toBe(5);
  });

  it('pula fins de semana e feriados nacionais', () => {
    // 22/12/2026 (terça) menos 9 dias úteis = 09/12/2026 (o exemplo do Figma)
    expect(calcularPrazoEnvio(SEM_REGRAS, 'l1', '2026-12-22', 'e-deploy').data).toBe('2026-12-09');
    // menos 3 dias úteis: 21 (seg), 18 (sex), 17 (qui)
    const tres = { ...SEM_REGRAS, globais: { 'e-deploy': 3 } };
    expect(calcularPrazoEnvio(tres, 'l1', '2026-12-22', 'e-deploy').data).toBe('2026-12-17');
    // Natal (25/12) não conta: 28/12 (seg) menos 1 dia útil = 24/12
    const um = { ...SEM_REGRAS, globais: { 'e-deploy': 1 } };
    expect(calcularPrazoEnvio(um, 'l1', '2026-12-28', 'e-deploy').data).toBe('2026-12-24');
  });

  it('sem inauguração, ou fora do e-Deploy, não há prazo', () => {
    expect(calcularPrazoEnvio(SEM_REGRAS, 'l1', undefined, 'e-deploy').data).toBeNull();
    expect(calcularPrazoEnvio(SEM_REGRAS, 'l1', '2026-12-18', 'netlogic').data).toBeNull();
    expect(calcularPrazoEnvio(SEM_REGRAS, 'l1', '2026-12-18', 'a-definir').data).toBeNull();
  });

  it('usa a inauguração do cronograma gravado, como nas Regras de prazo', () => {
    const estado = {
      ...SEM_REGRAS,
      cronogramas: { l1: { inauguracao: '2026-12-22', calculadoEm: '2026-12-01' } },
    };
    expect(calcularPrazoEnvio(estado, 'l1', '2026-12-30', 'e-deploy').data).toBe('2026-12-09');
  });
});

describe('situação calculada', () => {
  it('nada conferido: aguardando dados, conferência inicial, 22 pendências', () => {
    const a = avaliarHorse({
      marca: 'Burger King',
      conferidos: [],
      checklistConcluidos: new Set(),
      temReferencia: false,
    });
    expect(a.situacao).toBe('aguardando');
    expect(a.nenhumaConferencia).toBe(true);
    expect(a.pendentes).toHaveLength(ITENS_HORSE.length);
  });

  it('todos os obrigatórios conferidos E loja de referência: pronta para envio', () => {
    const a = avaliarHorse(completa);
    expect(a.situacao).toBe('pronta');
    expect(a.pendentes).toEqual([]);
    expect(a.destino).toBe('e-deploy');
  });

  it('sem loja de referência nunca fica pronta', () => {
    const a = avaliarHorse({ ...completa, temReferencia: false });
    expect(a.situacao).toBe('aguardando');
    expect(a.pendentes.map((i) => i.id)).toEqual([ID_LOJA_REFERENCIA]);
  });

  it('item do checklist não concluído barra; concluído = conferido', () => {
    const sem = avaliarHorse({ ...completa, checklistConcluidos: new Set(['ip', 'id-sitef']) });
    expect(sem.situacao).toBe('aguardando');
    expect(sem.pendentes.map((i) => i.id)).toEqual(['separacao-equipamentos']);
  });

  it('faltando um item próprio: aguardando, com a lista na ordem dos blocos', () => {
    const a = avaliarHorse({
      ...completa,
      conferidos: TODOS_PROPRIOS.filter((id) => !['bump-bar', 'certificado-fiscal'].includes(id)),
      temReferencia: false,
      checklistConcluidos: new Set(['ip', 'separacao-equipamentos']),
    });
    expect(a.pendentes.map((i) => i.rotulo)).toEqual([
      'Bump bar',
      'ID CTF/SiTef',
      'Certificado fiscal',
      'Loja de referência',
    ]);
    expect(a.nenhumaConferencia).toBe(false);
  });

  it('data de envio marcada: enviada; sem ela (Reabrir), volta a ser recalculada', () => {
    expect(avaliarHorse({ ...completa, dataEnvio: '2026-12-08' }).situacao).toBe('enviada');
    expect(avaliarHorse({ ...completa, dataEnvio: undefined }).situacao).toBe('pronta');
    expect(avaliarHorse({ ...completa, temReferencia: false, dataEnvio: undefined }).situacao).toBe(
      'aguardando',
    );
  });

  it('Starbucks: sempre aguardando dados, sem itens, mesmo com tudo e data de envio', () => {
    const a = avaliarHorse({ ...completa, marca: 'Starbucks', dataEnvio: '2026-12-08' });
    expect(a.destino).toBe('netlogic');
    expect(a.situacao).toBe('aguardando');
    expect(a.itens).toEqual([]);
    expect(a.pendentes).toEqual([]);
  });

  it('textoPendencias flexiona o singular', () => {
    expect(textoPendencias(0)).toBe('0 pendências');
    expect(textoPendencias(1)).toBe('1 pendência');
    expect(textoPendencias(5)).toBe('5 pendências');
  });
});

describe('busca da loja de referência', () => {
  const lojas = [
    { id: 'a', nome: 'Loja Estação das Palmeiras', marca: 'Burger King', numero: '0718' },
    { id: 'b', nome: 'Loja Estação do Cedro', marca: 'Burger King', numero: '0453' },
    { id: 'c', nome: 'Loja Vila das Palmeiras', marca: 'Burger King', numero: '0421' },
    { id: 'd', nome: 'Loja Centro', codigo: 'LJ-001' },
  ];

  it('por BK number (com ou sem espaço e sigla) e por nome, sem acento nem caixa', () => {
    expect(buscarLojasDeReferencia(lojas, 'x', 'BK 0718').map((l) => l.id)).toEqual(['a']);
    expect(buscarLojasDeReferencia(lojas, 'x', 'bk0453').map((l) => l.id)).toEqual(['b']);
    expect(buscarLojasDeReferencia(lojas, 'x', '0421').map((l) => l.id)).toEqual(['c']);
    expect(buscarLojasDeReferencia(lojas, 'x', 'estacao').map((l) => l.id)).toEqual(['a', 'b']);
    expect(buscarLojasDeReferencia(lojas, 'x', 'lj-001').map((l) => l.id)).toEqual(['d']);
    expect(buscarLojasDeReferencia(lojas, 'x', 'nada')).toEqual([]);
  });

  it('nunca inclui a própria loja e, sem busca, devolve todas em ordem alfabética', () => {
    expect(buscarLojasDeReferencia(lojas, 'a', '').map((l) => l.id)).toEqual(['d', 'b', 'c']);
    expect(buscarLojasDeReferencia(lojas, 'a', 'palmeiras').map((l) => l.id)).toEqual(['c']);
  });

  it('rótulo: BK number e nome', () => {
    expect(rotuloDaLoja(lojas[0] as (typeof lojas)[number])).toBe(
      'BK 0718 · Loja Estação das Palmeiras',
    );
    expect(rotuloDaLoja(lojas[3] as (typeof lojas)[number])).toBe('Loja Centro');
  });
});
