/**
 * Serviço dos registros das gravações (leitura apenas)
 * Fonte: src/dados/gravacao_eventos.json (et, fonte F-06) e src/dados/gravacao_segmentos.json
 * (I, fonte F-07), cópias de dados/.
 *
 * Reproduz só a parte do Dt do protótipo que a tela Sistemas usa: a fonte e o sistema de cada
 * registro. Regra do sistema:
 * - evento (F-06): o próprio `system` do evento;
 * - segmento (F-07): sistema do procedimento do catálogo ligado ao trecho (o `procedureId` do
 *   segmento ou, sem ele, o primeiro passo dos complementares com horário dentro do trecho);
 *   sem procedimento, o sistema da primeira captura dentro do trecho; senão, nenhum.
 */

import type { Procedimento } from '../tipos/procedimento.ts';
import type { Captura } from '../tipos/captura.ts';
import eventosData from '../dados/gravacao_eventos.json';
import segmentosData from '../dados/gravacao_segmentos.json';
import {
  obterTodosProcedimentos,
  obterProcedimentosComplementares,
} from './procedimentos-servico.ts';
import { obterTodasAsCapturas } from './capturas-servico.ts';

/** Registro mínimo da linha do tempo: de qual fonte veio e em qual sistema aparece. */
export interface RegistroGravacao {
  /** Código da fonte da gravação (ex.: F-06). */
  source: string;
  /** Id do sistema (sistemas.json), 'outro' ou `null` quando não dá para saber. */
  system: string | null;
}

interface EventoGravacao {
  system: string;
}

interface SegmentoGravacao {
  start: string;
  end: string;
  procedureId?: string;
}

/** "HH:MM:SS" em segundos; formato inválido vira 0 (z do protótipo). */
function segundosDe(t: string | undefined): number {
  const m = /^(\d{2}):([0-5]\d):([0-5]\d)$/.exec(t || '');
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0;
}

/** Sistema de um segmento F-07 (mesma regra do Dt no protótipo). */
function sistemaDoSegmento(
  seg: SegmentoGravacao,
  catalogo: Procedimento[],
  complementares: Procedimento[],
  capturas: Captura[],
): string | null {
  const a0 = segundosDe(seg.start);
  const b0 = segundosDe(seg.end);
  const dentro = (s: number) => s >= a0 && s < b0;
  const ligado =
    seg.procedureId ??
    complementares.find((p) => p.steps.some((s) => !!s.time && dentro(segundosDe(s.time))))?.id;
  const proc = ligado ? catalogo.find((p) => p.id === ligado) : undefined;
  return proc?.system ?? capturas.find((c) => dentro(c.absoluteSeconds))?.system ?? null;
}

/** Registros na ordem do protótipo: eventos F-06 e depois segmentos F-07. */
export function listarRegistrosGravacao(
  catalogo: Procedimento[] = obterTodosProcedimentos(),
  complementares: Procedimento[] = obterProcedimentosComplementares(),
  capturas: Captura[] = obterTodasAsCapturas(),
): RegistroGravacao[] {
  const eventos = (eventosData as EventoGravacao[]).map((e) => ({
    source: 'F-06',
    system: e.system,
  }));
  const segmentos = (segmentosData as SegmentoGravacao[]).map((s) => ({
    source: 'F-07',
    system: sistemaDoSegmento(s, catalogo, complementares, capturas),
  }));
  return [...eventos, ...segmentos];
}
