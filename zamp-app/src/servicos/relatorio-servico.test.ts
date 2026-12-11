import { beforeEach, describe, expect, it } from 'vitest';
import { contarPainelHorse } from '../utilitarios/horse-painel-regras.ts';
import { adicionarEvidencia } from './entrega-servico.ts';
import { carregarPainelHorse } from './horse-painel-servico.ts';
import { carregarDadosRelatorio, gerarRelatorio } from './relatorio-servico.ts';

const HOJE = '2026-12-10';

beforeEach(() => window.localStorage.clear());

describe('relatorio-servico', () => {
  it('reúne os serviços sem gravar nada', async () => {
    const d = await carregarDadosRelatorio(HOJE);
    expect(d.lojas.length).toBeGreaterThan(0);
    expect(Object.keys(d.entregas)).toHaveLength(d.lojas.length);
    expect(window.localStorage.length).toBe(0);
  });

  it('gera o relatório geral e conta evidências do período', async () => {
    await adicionarEvidencia('loja-003', {
      titulo: 'Termo',
      tipo: 'termo',
      url: 'https://exemplo.com.br/termo',
      data: '2026-12-08',
    });
    const r = await gerarRelatorio({ de: '2026-11-10', ate: HOJE, escopo: 'geral' }, HOJE);
    expect(r.entrega.evidencias).toBe(1);
    expect(r.resumo.cartoes[0]?.valor).toBe(
      String((await carregarDadosRelatorio(HOJE)).lojas.length),
    );
  });

  it('não expõe dados sensíveis', async () => {
    const r = await gerarRelatorio({ de: '2020-01-01', ate: '2030-12-31', escopo: 'geral' }, HOJE);
    const texto = JSON.stringify(r).toLowerCase();
    for (const proibido of [
      'gerente_',
      'coordenador_',
      'cnpj_',
      'centro_custo',
      'pep',
      'senha',
      'password',
      'e-mail:',
      'http',
    ])
      expect(texto).not.toContain(proibido);
  });

  it('HORSE do relatório geral é igual à do Painel HORSE', async () => {
    const painel = await carregarPainelHorse(HOJE);
    const c = contarPainelHorse(painel);
    const r = await gerarRelatorio({ de: '2026-11-10', ate: HOJE, escopo: 'geral' }, HOJE);
    expect(r.resumo.horse.contagens).toEqual({
      aguardando: c.aguardando,
      pronta: c.pronta,
      enviada: c.enviada,
    });
    expect(c.aguardando + c.pronta + c.enviada).toBe(painel.length);
    // Starbucks (Netlogic) nunca passa de Aguardando dados
    for (const l of painel.filter((x) => x.marca === 'Starbucks'))
      expect(l.situacao).toBe('aguardando');
  });

  it('HORSE por loja segue a linha da loja no painel', async () => {
    const painel = await carregarPainelHorse(HOJE);
    for (const linha of painel.slice(0, 3)) {
      const r = await gerarRelatorio(
        { de: '2026-11-10', ate: HOJE, escopo: 'loja', lojaId: linha.id },
        HOJE,
      );
      const c = r.resumo.horse.contagens;
      expect(c?.[linha.situacao]).toBe(1);
      expect((c?.aguardando ?? 0) + (c?.pronta ?? 0) + (c?.enviada ?? 0)).toBe(1);
    }
  });
});
