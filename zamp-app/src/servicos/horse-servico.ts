/**
 * Serviço da HORSE da loja (5.3a; leitura e escrita, assíncrono)
 *
 * Fase atual: gravação no navegador (chave versionada zamp.horse.v1, um objeto
 * { [lojaId]: registro }). Guarda SÓ: quais itens foram conferidos (ids do catálogo), a loja de
 * referência e a data do envio. Nunca guarda valor de senha, SID Token, CSC ou certificado: o
 * registro é sempre reconstruído campo a campo, então qualquer outro dado é descartado.
 * Itens ligados ao checklist (separação, ID SiTef, IP) não são gravados aqui: vêm do checklist.
 * A situação (aguardando, pronta, enviada) é calculada em utilitarios/horse-regras.ts.
 * Fase de back-end: só a implementação deste módulo muda; as telas usam as funções exportadas.
 */

import type { RegistroHorse } from '../tipos/horse.ts';
import { ehDataIsoValida, hojeISOLocal } from '../utilitarios/data-iso.ts';
import { IDS_CONFERENCIA_PROPRIA } from '../utilitarios/horse-regras.ts';
import { gravarJson, lerJson } from './armazenamento-local.ts';

/** Chave versionada no navegador. Trocar a versão se o formato mudar. */
export const CHAVE_HORSE = 'zamp.horse.v1';

export const MENSAGEM_DATA_ENVIO_INVALIDA = 'Informe uma data válida, no formato DD/MM/AAAA.';
export const MENSAGEM_DATA_ENVIO_FUTURA = 'A data de envio não pode ser futura.';
export const MENSAGEM_HORSE_ENVIADA = 'A HORSE está enviada. Reabra para alterar as conferências.';

/** Erro lançado quando a data de envio não passa na validação. */
export class ErroValidacaoHorse extends Error {
  readonly mensagem: string;

  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroValidacaoHorse';
    this.mensagem = mensagem;
  }
}

type Mapa = Record<string, RegistroHorse>;

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reconstrói o registro só com os campos permitidos (descarta qualquer outro dado). */
function limparRegistro(v: unknown): RegistroHorse {
  const r = ehObjeto(v) ? v : {};
  const conferidos = Array.isArray(r.conferidos)
    ? IDS_CONFERENCIA_PROPRIA.filter((id) => (r.conferidos as unknown[]).includes(id))
    : [];
  const registro: RegistroHorse = { conferidos };
  if (typeof r.lojaReferenciaId === 'string' && r.lojaReferenciaId) {
    registro.lojaReferenciaId = r.lojaReferenciaId;
  }
  if (typeof r.dataEnvio === 'string' && ehDataIsoValida(r.dataEnvio)) {
    registro.dataEnvio = r.dataEnvio;
  }
  return registro;
}

function ler(): Mapa {
  const gravado = lerJson(CHAVE_HORSE);
  if (!ehObjeto(gravado)) return {};
  return Object.fromEntries(Object.entries(gravado).map(([id, r]) => [id, limparRegistro(r)]));
}

function gravar(mapa: Mapa): void {
  if (!gravarJson(CHAVE_HORSE, mapa)) {
    throw new Error('Não foi possível salvar no navegador.');
  }
}

function alterar(lojaId: string, mudar: (r: RegistroHorse) => RegistroHorse): RegistroHorse {
  const mapa = ler();
  const novo = limparRegistro(mudar(mapa[lojaId] ?? { conferidos: [] }));
  mapa[lojaId] = novo;
  gravar(mapa);
  return novo;
}

/** Registro da loja; loja sem registro = nada conferido, sem referência, não enviada. */
export async function obterRegistroHorse(lojaId: string): Promise<RegistroHorse> {
  return limparRegistro(ler()[lojaId]);
}

/** Registros gravados (só lojas com algum dado de HORSE), por id da loja. Leitura do painel (5.3b). */
export async function listarRegistrosHorse(): Promise<Record<string, RegistroHorse>> {
  return ler();
}

/** Confere ou desconfere um item com caixa própria. Rejeita item desconhecido ou HORSE enviada. */
export async function definirConferencia(
  lojaId: string,
  itemId: string,
  conferido: boolean,
): Promise<RegistroHorse> {
  if (!IDS_CONFERENCIA_PROPRIA.includes(itemId)) throw new Error('Item de conferência inválido.');
  return alterar(lojaId, (r) => {
    if (r.dataEnvio) throw new Error(MENSAGEM_HORSE_ENVIADA);
    const sem = r.conferidos.filter((id) => id !== itemId);
    return { ...r, conferidos: conferido ? [...sem, itemId] : sem };
  });
}

/** Define (ou, com null, remove) a loja de referência. Não aceita a própria loja. */
export async function definirLojaReferencia(
  lojaId: string,
  referenciaId: string | null,
): Promise<RegistroHorse> {
  if (referenciaId === lojaId) throw new Error('A loja de referência não pode ser a própria loja.');
  return alterar(lojaId, (r) => {
    if (r.dataEnvio) throw new Error(MENSAGEM_HORSE_ENVIADA);
    const { lojaReferenciaId: _antiga, ...resto } = r;
    void _antiga;
    return referenciaId ? { ...resto, lojaReferenciaId: referenciaId } : resto;
  });
}

/** Marca como enviada com a data informada (AAAA-MM-DD; não pode ser futura). */
export async function marcarComoEnviada(
  lojaId: string,
  dataIso: string,
  hoje: string = hojeISOLocal(),
): Promise<RegistroHorse> {
  if (!ehDataIsoValida(dataIso)) throw new ErroValidacaoHorse(MENSAGEM_DATA_ENVIO_INVALIDA);
  if (dataIso > hoje) throw new ErroValidacaoHorse(MENSAGEM_DATA_ENVIO_FUTURA);
  return alterar(lojaId, (r) => ({ ...r, dataEnvio: dataIso }));
}

/** Reabrir: remove a marcação de envio; as conferências e a referência ficam. */
export async function reabrirHorse(lojaId: string): Promise<RegistroHorse> {
  return alterar(lojaId, (r) => {
    const { dataEnvio: _removida, ...resto } = r;
    void _removida;
    return resto;
  });
}

/**
 * Apaga o registro da loja e as referências a ela nas outras lojas (usado ao excluir a loja).
 * Síncrono, como nos demais serviços.
 */
export function excluirHorseDaLoja(lojaId: string): void {
  const atual = ler();
  let mudou = lojaId in atual;
  const mapa: Mapa = {};
  for (const [id, r] of Object.entries(atual)) {
    if (id === lojaId) continue;
    if (r.lojaReferenciaId === lojaId) {
      const { lojaReferenciaId: _ref, ...resto } = r;
      void _ref;
      mapa[id] = resto;
      mudou = true;
    } else {
      mapa[id] = r;
    }
  }
  if (mudou) gravar(mapa);
}
