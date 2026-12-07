import { describe, it, expect } from 'vitest';
import {
  ACCEPT_ARQUIVO,
  MSG_ARQUIVO_GRANDE,
  MSG_FORMATO_INVALIDO,
  TAMANHO_MAXIMO_BYTES,
  analisarArquivoSimulado,
  foiInterrompido,
  validarArquivoUpload,
} from './upload-inteligente-servico.ts';
import { obterNomeSistema } from './sistemas-servico.ts';

describe('validarArquivoUpload', () => {
  it('aceita as 5 extensões, sem diferenciar maiúsculas', () => {
    for (const nome of ['a.docx', 'a.PDF', 'a.vtt', 'a.srt', 'a.Txt']) {
      expect(validarArquivoUpload({ name: nome, size: 100 })).toEqual({ ok: true });
    }
  });
  it('recusa formato não aceito e arquivo sem extensão, com a mensagem do protótipo', () => {
    for (const nome of ['a.doc', 'a.exe', 'semextensao', 'docx']) {
      expect(validarArquivoUpload({ name: nome, size: 1 })).toEqual({
        ok: false,
        mensagem: 'Formato não aceito. Envie Word (.docx), PDF, .vtt, .srt ou .txt.',
      });
    }
    expect(MSG_FORMATO_INVALIDO).toContain('Word (.docx)');
  });
  it('recusa acima de 10 MB e aceita exatamente 10 MB', () => {
    expect(validarArquivoUpload({ name: 'a.pdf', size: TAMANHO_MAXIMO_BYTES + 1 })).toEqual({
      ok: false,
      mensagem: 'Arquivo grande demais (máximo 10 MB).',
    });
    expect(validarArquivoUpload({ name: 'a.pdf', size: TAMANHO_MAXIMO_BYTES }).ok).toBe(true);
    expect(MSG_ARQUIVO_GRANDE).toBe('Arquivo grande demais (máximo 10 MB).');
  });
  it('o formato é conferido antes do tamanho', () => {
    const r = validarArquivoUpload({ name: 'a.zip', size: TAMANHO_MAXIMO_BYTES * 2 });
    expect(r).toEqual({ ok: false, mensagem: MSG_FORMATO_INVALIDO });
  });
  it('expõe o accept do campo', () => {
    expect(ACCEPT_ARQUIVO).toBe('.docx,.pdf,.vtt,.srt,.txt');
  });
});

describe('analisarArquivoSimulado', () => {
  it('devolve o exemplo fictício completo, com sistema existente', async () => {
    const r = await analisarArquivoSimulado({ name: 'treino.vtt', size: 10 }, { atrasoMs: 0 });
    expect(r.nome).not.toBe('');
    expect(r.passos.length).toBeGreaterThanOrEqual(3);
    expect(r.passos.some((p) => p.validacao === 'PENDENTE')).toBe(true);
    expect(r.passos.every((p) => p.validacao !== ('CONFIRMADO' as string))).toBe(true);
    expect(obterNomeSistema(r.sistema)).not.toBe(r.sistema);
    expect(r.lacunas.length).toBeGreaterThan(0);
  });
  it('devolve um objeto novo a cada chamada', async () => {
    const a = await analisarArquivoSimulado({ name: 'a.txt', size: 1 }, { atrasoMs: 0 });
    const b = await analisarArquivoSimulado({ name: 'a.txt', size: 1 }, { atrasoMs: 0 });
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
  it('rejeita com AbortError quando cancelada durante a espera', async () => {
    const c = new AbortController();
    const p = analisarArquivoSimulado(
      { name: 'a.txt', size: 1 },
      { atrasoMs: 5000, signal: c.signal },
    );
    c.abort();
    const erro = await p.catch((e: unknown) => e);
    expect(foiInterrompido(erro)).toBe(true);
  });
  it('rejeita já cancelada e arquivo inválido', async () => {
    const c = new AbortController();
    c.abort();
    const e1 = await analisarArquivoSimulado(
      { name: 'a.txt', size: 1 },
      { signal: c.signal },
    ).catch((e: unknown) => e);
    expect(foiInterrompido(e1)).toBe(true);
    await expect(
      analisarArquivoSimulado({ name: 'a.zip', size: 1 }, { atrasoMs: 0 }),
    ).rejects.toThrow(MSG_FORMATO_INVALIDO);
  });
});
