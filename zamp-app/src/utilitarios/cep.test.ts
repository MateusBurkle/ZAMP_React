import { describe, expect, it } from 'vitest';
import { digitosDoCep, formatarCep, mascararCep } from './cep.ts';

describe('cep', () => {
  it('mascara enquanto digita (00000-000) e ignora o que não é número', () => {
    expect(mascararCep('')).toBe('');
    expect(mascararCep('0131')).toBe('0131');
    expect(mascararCep('013101')).toBe('01310-1');
    expect(mascararCep('01310100')).toBe('01310-100');
    expect(mascararCep('01.310-100 99')).toBe('01310-100');
    expect(digitosDoCep('abc 12-3')).toBe('123');
  });

  it('formata só o CEP de 8 dígitos; os demais retornam null', () => {
    expect(formatarCep('01310100')).toBe('01310-100');
    expect(formatarCep(' 01310-100 ')).toBe('01310-100');
    expect(formatarCep('1310100')).toBeNull();
    expect(formatarCep('013101000')).toBeNull();
    expect(formatarCep('')).toBeNull();
  });
});
