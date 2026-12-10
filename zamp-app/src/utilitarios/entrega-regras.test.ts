import { describe, expect, it } from 'vitest';
import type { EntregaDaLoja, ParceiroEntrega } from '../tipos/entrega.ts';
import {
  MENSAGEM_LINK_CREDENCIAL,
  MENSAGEM_LINK_HTTPS,
  calcularSituacao,
  contarPendentes,
  contarResolvidos,
  estaPronta,
  normalizarValidacao,
  resumirEntrega,
  validarEvidencia,
  validarLink,
  validarRegistroValidacao,
} from './entrega-regras.ts';

const evidencia = {
  id: 'ev-001',
  titulo: 'Fotos da fachada',
  tipo: 'foto' as const,
  url: 'https://exemplo.com.br/entrega/fotos',
  data: '2026-12-05',
};

function parceiros(...situacoes: ParceiroEntrega['situacao'][]): ParceiroEntrega[] {
  return situacoes.map((situacao, i) => ({ fornecedor: `Fornecedor ${i}`, situacao }));
}

function entrega(parcial: Partial<EntregaDaLoja> = {}): EntregaDaLoja {
  return {
    evidencias: [evidencia],
    parceiros: parceiros('entregue', 'nao_se_aplica'),
    ...parcial,
  };
}

describe('validarLink', () => {
  it('aceita https com caminho, porta e parâmetros', () => {
    expect(validarLink('https://exemplo.com.br/a/b?x=1#topo')).toBe('');
    expect(validarLink('  https://exemplo.com.br:8443/a  ')).toBe('');
  });

  it.each([
    '',
    'exemplo.com.br',
    'http://exemplo.com.br',
    'ftp://exemplo.com.br',
    'javascript:alert(1)',
  ])('rejeita "%s" com a mensagem do https', (texto) => {
    expect(validarLink(texto)).toBe(MENSAGEM_LINK_HTTPS);
    expect(MENSAGEM_LINK_HTTPS).toBe('Informe um link que comece com https://');
  });

  it('rejeita espaços, host vazio e texto que não é URL', () => {
    expect(validarLink('https://exemplo.com.br/a b')).toBe(MENSAGEM_LINK_HTTPS);
    expect(validarLink('https://')).toBe(MENSAGEM_LINK_HTTPS);
    expect(validarLink(`https://exemplo.com.br/${'a'.repeat(500)}`)).toBe(MENSAGEM_LINK_HTTPS);
  });

  it('rejeita usuário e senha embutidos', () => {
    expect(validarLink('https://usuario:segredo@exemplo.com.br/a')).toBe(MENSAGEM_LINK_CREDENCIAL);
    expect(validarLink('https://usuario@exemplo.com.br/a')).toBe(MENSAGEM_LINK_CREDENCIAL);
  });
});

describe('validarEvidencia', () => {
  it('dados completos não têm erro', () => {
    expect(validarEvidencia(evidencia)).toEqual({});
  });

  it('título, tipo, link e data são conferidos', () => {
    const erros = validarEvidencia({
      titulo: '  ',
      tipo: 'x' as never,
      url: 'http://a.com',
      data: '2026-02-31',
    });
    expect(Object.keys(erros).sort()).toEqual(['data', 'tipo', 'titulo', 'url']);
  });

  it('título acima de 80 caracteres é rejeitado', () => {
    expect(validarEvidencia({ ...evidencia, titulo: 'a'.repeat(81) }).titulo).toMatch(/80/);
  });
});

describe('situação calculada', () => {
  it('contadores: Entregue e Não se aplica resolvem; Pendente não', () => {
    const lista = parceiros('entregue', 'pendente', 'nao_se_aplica');
    expect(contarResolvidos(lista)).toBe(2);
    expect(contarPendentes(lista)).toBe(1);
  });

  it('sem evidência não fica pronta, mesmo com todos os parceiros resolvidos', () => {
    expect(estaPronta(entrega({ evidencias: [] }))).toBe(false);
    expect(calcularSituacao(entrega({ evidencias: [] }))).toBe('em_andamento');
  });

  it('parceiro pendente mantém em andamento', () => {
    expect(calcularSituacao(entrega({ parceiros: parceiros('entregue', 'pendente') }))).toBe(
      'em_andamento',
    );
  });

  it('todos resolvidos + 1 evidência = pronta; com validação = validada', () => {
    expect(calcularSituacao(entrega())).toBe('pronta');
    expect(
      calcularSituacao(entrega({ validacao: { papel: 'Gerente regional', data: '2026-12-10' } })),
    ).toBe('validada');
  });

  it('validação sem entrega pronta não conta como validada', () => {
    const e = entrega({
      parceiros: parceiros('pendente'),
      validacao: { papel: 'Gerente regional', data: '2026-12-10' },
    });
    expect(calcularSituacao(e)).toBe('em_andamento');
  });

  it('normalizarValidacao descarta a validação quando deixou de estar pronta', () => {
    const validada = entrega({ validacao: { papel: 'TI Faiston', data: '2026-12-10' } });
    expect(normalizarValidacao(validada)).toBe(validada);
    const caiu = normalizarValidacao({ ...validada, evidencias: [] });
    expect(caiu.validacao).toBeUndefined();
  });

  it('resumirEntrega devolve contagens e situação', () => {
    expect(resumirEntrega(entrega({ parceiros: parceiros('entregue', 'pendente') }))).toEqual({
      evidencias: 1,
      resolvidos: 1,
      total: 2,
      situacao: 'em_andamento',
    });
  });
});

describe('validarRegistroValidacao', () => {
  it('papel e data são obrigatórios e o papel precisa ser da lista', () => {
    expect(validarRegistroValidacao(entrega(), { papel: '', data: '' })).toEqual({
      papel: expect.any(String),
      data: expect.any(String),
    });
    expect(
      validarRegistroValidacao(entrega(), { papel: 'João da Silva', data: '2026-12-10' }).papel,
    ).toBeDefined();
    expect(
      validarRegistroValidacao(entrega(), { papel: 'Gerente regional', data: '2026-12-10' }),
    ).toEqual({});
  });

  it('exige entrega pronta', () => {
    const erros = validarRegistroValidacao(entrega({ evidencias: [] }), {
      papel: 'Gerente regional',
      data: '2026-12-10',
    });
    expect(erros.geral).toBeDefined();
  });
});
