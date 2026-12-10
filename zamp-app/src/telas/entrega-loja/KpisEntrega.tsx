/** Quatro indicadores da entrega (padrão .rd-kpi da ficha): evidências, parceiros, pendências e validação. */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { EntregaDaLoja } from '../../tipos/entrega.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import {
  calcularSituacao,
  contarPendentes,
  contarResolvidos,
} from '../../utilitarios/entrega-regras.ts';
import { textoEvidencias } from './entrega-utilitarios.ts';

interface Kpi {
  icone: NomeIcone;
  tom: string;
  rotulo: string;
  valor: string;
  detalhe: string;
}

export function KpisEntrega({ entrega }: { entrega: EntregaDaLoja }) {
  const situacao = calcularSituacao(entrega);
  const total = entrega.parceiros.length;
  const pendentes = contarPendentes(entrega.parceiros);
  const validacao =
    situacao === 'validada'
      ? { valor: 'Registrada', detalhe: `em ${isoParaTexto(entrega.validacao?.data)}` }
      : situacao === 'pronta'
        ? { valor: 'Pode validar', detalhe: 'situação geral pronta' }
        : { valor: 'Aguardando', detalhe: 'libera quando pronta para validar' };

  const kpis: Kpi[] = [
    {
      icone: 'link',
      tom: 'azul',
      rotulo: 'Evidências',
      valor: String(entrega.evidencias.length),
      detalhe: textoEvidencias(entrega.evidencias.length),
    },
    {
      icone: 'users',
      tom: 'roxo',
      rotulo: 'Parceiros',
      valor: `${contarResolvidos(entrega.parceiros)} de ${total}`,
      detalhe: 'entregues ou não se aplica',
    },
    {
      icone: 'clock',
      tom: 'ambar',
      rotulo: 'Pendências',
      valor: String(pendentes),
      detalhe: pendentes === 1 ? 'parceiro pendente' : 'parceiros pendentes',
    },
    { icone: 'shield-check', tom: 'verde', rotulo: 'Validação', ...validacao },
  ];

  return (
    <section className="ficha-kpis ent-kpis" aria-label="Resumo da entrega">
      {kpis.map((k) => (
        <div key={k.rotulo} className="rd-kpi ficha-kpi">
          <div className="ficha-kpi__topo">
            <span className={`ficha-icone ficha-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={18} />
            </span>
            <small>{k.rotulo}</small>
          </div>
          <div className="rd-kt">
            <b>{k.valor}</b>
            <em>{k.detalhe}</em>
          </div>
        </div>
      ))}
    </section>
  );
}

export default KpisEntrega;
