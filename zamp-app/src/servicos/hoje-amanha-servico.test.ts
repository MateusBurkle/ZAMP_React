import { beforeEach, describe, expect, it } from 'vitest';
import { atualizarItemChecklist } from './checklist-servico.ts';
import { definirRegra } from './regras-prazo-servico.ts';
import { carregarItensHojeAmanha, listarLojasEmImplantacao } from './hoje-amanha-servico.ts';

const HOJE = '2026-12-08';

beforeEach(() => {
  window.localStorage.clear();
});

describe('hoje-amanha-servico (dados de exemplo)', () => {
  it('monta inaugurações só de lojas em implantação, agendamentos e prazos do checklist', async () => {
    const { itens } = await carregarItensHojeAmanha(HOJE);
    const inaug = itens.filter((i) => i.tipo === 'inauguracao');
    expect(inaug.some((i) => i.lojaId === 'loja-012' && i.data === HOJE)).toBe(true);
    // Setor Bueno (05/10) e Pituba (10/11) são lojas ativas: ficam fora
    expect(inaug.some((i) => i.lojaId === 'loja-027' || i.lojaId === 'loja-024')).toBe(false);
    // Agenda: 12 agendamentos em dezembro de 2026 (ag-015 é de 20/01/2027)
    const ag = itens.filter((i) => i.tipo === 'agendamento' && i.data.startsWith('2026-12'));
    expect(ag).toHaveLength(12);
    // Checklist da loja-003: o ID SiTef (04/12) está vencido
    expect(itens.find((i) => i.id === 'prazo:loja-003:id-sitef')).toMatchObject({
      vencido: true,
      selo: 'vencido',
    });
  });

  it('reflete alterações gravadas no checklist e na agenda (fonte única)', async () => {
    await atualizarItemChecklist('loja-003', 'ip', { prazo: '2026-12-09' }, HOJE);
    const { itens } = await carregarItensHojeAmanha(HOJE);
    expect(itens.find((i) => i.id === 'prazo:loja-003:ip')?.data).toBe('2026-12-09');
  });

  it('usa o prazo calculado pela regra quando o item não tem prazo digitado', async () => {
    await definirRegra('notebook', '5');
    const { itens } = await carregarItensHojeAmanha('2026-12-09');
    const notebook = itens.find((i) => i.id === 'prazo:loja-003:notebook');
    // loja-003 inaugura em 15/05/2027: o prazo calculado cai em maio de 2027
    expect(notebook?.data).toBe('2027-05-10');
  });

  it('lista só lojas em implantação', async () => {
    const lojas = await listarLojasEmImplantacao();
    expect(lojas.length).toBeGreaterThan(0);
    expect(lojas.every((l) => l.situacao === 'implantacao')).toBe(true);
  });
});
