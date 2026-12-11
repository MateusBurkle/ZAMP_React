import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_REGRAS_PRAZO,
  ErroValidacaoRegras,
  definirRegra,
  excluirRegrasDaLoja,
  obterEstadoRegras,
  obterPrazosDaLoja,
  prazoDaChave,
  prazoEDeploy,
  recalcularCronograma,
  restaurarPadrao,
} from './regras-prazo-servico.ts';

beforeEach(() => window.localStorage.clear());

describe('regras de prazo (serviço)', () => {
  it('a carga inicial vem vazia: nada tem valor padrão', async () => {
    const estado = await obterEstadoRegras();
    expect(estado).toEqual({ globais: {}, porLoja: {}, cronogramas: {} });
  });

  it('define regra global e por loja; restaurar padrão remove só o ajuste', async () => {
    await definirRegra('ip', '5');
    await definirRegra('ip', '2', 'loja-1');
    let p = await obterPrazosDaLoja('loja-1', '2027-05-14', '2026-12-08');
    expect(prazoDaChave(p, 'ip')).toMatchObject({ dias: 2, origem: 'loja', data: '2027-05-12' });
    await restaurarPadrao('loja-1', 'ip');
    p = await obterPrazosDaLoja('loja-1', '2027-05-14', '2026-12-08');
    expect(prazoDaChave(p, 'ip')).toMatchObject({ dias: 5, origem: 'padrao', data: '2027-05-07' });
    expect((await obterEstadoRegras()).porLoja).toEqual({});
  });

  it('valida: inteiro, mínimo 0; validade, mínimo 1', async () => {
    await expect(definirRegra('ip', '-1')).rejects.toBeInstanceOf(ErroValidacaoRegras);
    await expect(definirRegra('ip', 'abc')).rejects.toBeInstanceOf(ErroValidacaoRegras);
    await expect(definirRegra('ip', '1,5')).rejects.toBeInstanceOf(ErroValidacaoRegras);
    await expect(definirRegra('validade-cronograma', '0')).rejects.toBeInstanceOf(
      ErroValidacaoRegras,
    );
    await definirRegra('ip', '0');
    await definirRegra('validade-cronograma', '1');
    expect((await obterEstadoRegras()).globais).toEqual({ ip: 0, 'validade-cronograma': 1 });
  });

  it('texto vazio remove a regra padrão e o ajuste da loja (volta a Não definido / ao padrão)', async () => {
    await definirRegra('ip', '5');
    await definirRegra('validade-cronograma', '7');
    await definirRegra('ip', '2', 'loja-1');
    await definirRegra('ip', '  ', 'loja-1');
    let e = await obterEstadoRegras();
    expect(e.porLoja).toEqual({});
    expect(e.globais.ip).toBe(5);
    await definirRegra('ip', '');
    await definirRegra('validade-cronograma', '');
    e = await obterEstadoRegras();
    expect(e.globais).toEqual({});
    const p = await obterPrazosDaLoja('loja-1', '2027-05-14', '2026-12-08');
    expect(prazoDaChave(p, 'ip')).toMatchObject({ origem: 'indefinida', data: null });
    expect(p.validade).toBeUndefined();
    await expect(definirRegra('ip', '')).resolves.toBeDefined();
  });

  it('sem regra ou sem inauguração, nada é calculado', async () => {
    await definirRegra('ip', '3');
    const semInauguracao = await obterPrazosDaLoja('loja-1', undefined, '2026-12-08');
    expect(prazoDaChave(semInauguracao, 'ip').data).toBeNull();
    const com = await obterPrazosDaLoja('loja-2', '2027-05-14', '2026-12-08');
    expect(prazoDaChave(com, 'links')).toEqual({ origem: 'indefinida', data: null });
  });

  it('mudar a inauguração não muda os prazos até recalcular; validade vencida desatualiza', async () => {
    await definirRegra('ip', '3');
    await definirRegra('validade-cronograma', '7');
    await obterPrazosDaLoja('loja-1', '2027-05-14', '2026-12-01');
    let p = await obterPrazosDaLoja('loja-1', '2027-06-14', '2026-12-09');
    expect(p.inauguracaoMudou).toBe(true);
    expect(p.desatualizado).toBe(true);
    expect(prazoDaChave(p, 'ip').data).toBe('2027-05-11');
    await recalcularCronograma('loja-1', '2027-06-14', '2026-12-09');
    p = await obterPrazosDaLoja('loja-1', '2027-06-14', '2026-12-09');
    expect(p.inauguracaoMudou).toBe(false);
    expect(p.desatualizado).toBe(false);
    expect(prazoDaChave(p, 'ip').data).toBe('2027-06-09');
  });

  it('dados corrompidos voltam à carga vazia; excluir a loja limpa ajustes e cronograma', async () => {
    window.localStorage.setItem(CHAVE_REGRAS_PRAZO, '{"globais":"x"}');
    expect((await obterEstadoRegras()).globais).toEqual({});
    await definirRegra('ip', '2', 'loja-1');
    await obterPrazosDaLoja('loja-1', '2027-05-14', '2026-12-08');
    excluirRegrasDaLoja('loja-1');
    const e = await obterEstadoRegras();
    expect(e.porLoja).toEqual({});
    expect(e.cronogramas).toEqual({});
  });

  it('prazo de envio da HORSE (e-deploy): padrão D-9, ajuste local D-7 e global editado prevalece', async () => {
    // 22/01/2027: 11/01/2027 em D-9 e 13/01/2027 em D-7 (exemplo aprovado)
    let p = await obterPrazosDaLoja('loja-1', '2027-01-22', '2026-12-08');
    expect(prazoEDeploy(p)).toEqual({ dias: 9, origem: 'padrao', data: '2027-01-11' });
    expect((await obterEstadoRegras()).globais).toEqual({});

    await definirRegra('e-deploy', '7', 'loja-1');
    p = await obterPrazosDaLoja('loja-1', '2027-01-22', '2026-12-08');
    expect(prazoEDeploy(p)).toEqual({ dias: 7, origem: 'loja', data: '2027-01-13' });

    // Global editado: ao restaurar, o global vigente (não o 9) volta a valer
    await definirRegra('e-deploy', '12');
    await restaurarPadrao('loja-1', 'e-deploy');
    p = await obterPrazosDaLoja('loja-1', '2027-01-22', '2026-12-08');
    expect(prazoEDeploy(p)).toMatchObject({ dias: 12, origem: 'padrao' });
    expect((await obterEstadoRegras()).porLoja).toEqual({});

    // Esvaziar o global volta ao padrão D-9; o mínimo continua 0
    await definirRegra('e-deploy', '');
    p = await obterPrazosDaLoja('loja-1', '2027-01-22', '2026-12-08');
    expect(prazoEDeploy(p)).toMatchObject({ dias: 9, origem: 'padrao' });
    await definirRegra('e-deploy', '0');
    p = await obterPrazosDaLoja('loja-1', '2027-01-22', '2026-12-08');
    expect(prazoEDeploy(p)).toMatchObject({ dias: 0, data: '2027-01-22' });
    await expect(definirRegra('e-deploy', '-1')).rejects.toBeInstanceOf(ErroValidacaoRegras);
  });
});
