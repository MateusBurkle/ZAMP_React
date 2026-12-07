/**
 * Visão Calendário (dmCalendario do protótipo, telas_zamp/08-demandas/calendario.html):
 * grade mensal com a contagem de prazos por dia (vermelha se algum está atrasado), destaque
 * de hoje e do dia selecionado, lista do dia, navegação por mês, "Hoje" e o aviso de cartões
 * em aberto sem prazo. Usa cartões de todos os quadros; os filtros do cabeçalho valem aqui.
 *
 * Teclado: cada dia é um botão; só o dia selecionado entra na ordem do Tab (roving tabindex).
 * Setas movem o dia (esquerda/direita 1, cima/baixo 7), PageUp/PageDown mudam o mês.
 * Mês e dia selecionado ficam só neste componente.
 */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Icone from '../../componentes/Icone.tsx';
import {
  cartoesPorDia,
  contarSemPrazoEmAberto,
  estaAtrasado,
  filtrarCartoes,
  somarDias,
} from '../../servicos/demandas-servico.ts';
import type { Demanda, FiltroDemandas, Lista, Quadro } from '../../tipos/demanda.ts';
import LinhaCartao from './LinhaCartao.tsx';
import { formatarData } from './demandas-utilitarios.ts';
import { useFocoAposAlternar } from './usar-foco-apos-alternar.ts';

interface CalendarioDemandasProps {
  /** Cartões de todos os quadros (não arquivados). */
  cartoes: readonly Demanda[];
  quadros: readonly Quadro[];
  listas: readonly Lista[];
  filtro: FiltroDemandas;
  /** Hoje (AAAA-MM-DD). */
  hoje: string;
  onAlternar: (cartao: Demanda) => Promise<boolean>;
  onAbrirCartao: (id: string) => void;
}

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const pad2 = (n: number) => String(n).padStart(2, '0');
const prefixoMes = (ano: number, mes: number) => `${ano}-${pad2(mes + 1)}`;
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function textoCartoes(n: number): string {
  return n === 0 ? 'nenhum cartão' : n === 1 ? '1 cartão' : `${n} cartões`;
}

/** Mesmo dia do mês seguinte/anterior (limitado ao último dia do mês de destino). */
function mudarMes(iso: string, passo: number): string {
  const [a = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  const ultimo = new Date(a, m - 1 + passo + 1, 0);
  return `${ultimo.getFullYear()}-${pad2(ultimo.getMonth() + 1)}-${pad2(Math.min(d, ultimo.getDate()))}`;
}

function CalendarioDemandas({
  cartoes,
  quadros,
  listas,
  filtro,
  hoje,
  onAlternar,
  onAbrirCartao,
}: CalendarioDemandasProps) {
  const [mesVisivel, setMesVisivel] = useState(() => ({
    ano: Number(hoje.slice(0, 4)),
    mes: Number(hoje.slice(5, 7)) - 1,
  }));
  const [diaEscolhido, setDiaEscolhido] = useState<string | null>(null);
  const focoPendente = useRef<string | null>(null);
  const alternar = useFocoAposAlternar(cartoes, onAlternar);

  const { ano, mes } = mesVisivel;
  const prefixo = prefixoMes(ano, mes);
  // Fora do mês mostrado, o dia vale hoje (se for deste mês) ou o dia 1 (regra do protótipo).
  const dia =
    diaEscolhido?.startsWith(prefixo) === true
      ? diaEscolhido
      : hoje.startsWith(prefixo)
        ? hoje
        : `${prefixo}-01`;

  useEffect(() => {
    if (!focoPendente.current) return;
    document.querySelector<HTMLElement>(`[data-dia="${focoPendente.current}"]`)?.focus();
    focoPendente.current = null;
  });

  const porDia = cartoesPorDia(filtrarCartoes(cartoes, filtro));
  const semPrazo = contarSemPrazoEmAberto(cartoes);
  const doDia = porDia[dia] ?? [];

  const primeiro = new Date(ano, mes, 1);
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const nomeMes = primeiro.toLocaleDateString('pt-BR', { month: 'long' });
  const titulo = maiuscula(
    primeiro.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
  );

  const irParaMes = (passo: number) => {
    const novo = new Date(ano, mes + passo, 1);
    setMesVisivel({ ano: novo.getFullYear(), mes: novo.getMonth() });
    setDiaEscolhido(null);
  };

  const irParaHoje = () => {
    setMesVisivel({ ano: Number(hoje.slice(0, 4)), mes: Number(hoje.slice(5, 7)) - 1 });
    setDiaEscolhido(hoje);
  };

  const escolherDia = (iso: string, comFoco = false) => {
    setMesVisivel({ ano: Number(iso.slice(0, 4)), mes: Number(iso.slice(5, 7)) - 1 });
    setDiaEscolhido(iso);
    if (comFoco) focoPendente.current = iso;
  };

  const aoTeclar = (ev: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const passos: Record<string, () => string> = {
      ArrowLeft: () => somarDias(iso, -1),
      ArrowRight: () => somarDias(iso, 1),
      ArrowUp: () => somarDias(iso, -7),
      ArrowDown: () => somarDias(iso, 7),
      PageUp: () => mudarMes(iso, -1),
      PageDown: () => mudarMes(iso, 1),
    };
    const destino = passos[ev.key];
    if (!destino) return;
    ev.preventDefault();
    escolherDia(destino(), true);
  };

  const celulas = [];
  for (let i = 0; i < primeiro.getDay(); i++) {
    celulas.push(<span key={`v${i}`} className="dm-cel vazia" />);
  }
  for (let d = 1; d <= totalDias; d++) {
    const iso = `${prefixo}-${pad2(d)}`;
    const itens = porDia[iso] ?? [];
    const atrasado = itens.some((c) => estaAtrasado(c, hoje));
    celulas.push(
      <button
        key={iso}
        type="button"
        className={`dm-cel ${iso === hoje ? 'hoje' : ''} ${iso === dia ? 'sel' : ''}`}
        data-dia={iso}
        tabIndex={iso === dia ? 0 : -1}
        aria-label={`dia ${d} de ${nomeMes}, ${textoCartoes(itens.length)}`}
        aria-pressed={iso === dia}
        aria-current={iso === hoje ? 'date' : undefined}
        onClick={() => escolherDia(iso)}
        onKeyDown={(ev) => aoTeclar(ev, iso)}
      >
        <span className="dm-dn">{d}</span>
        {itens.length > 0 && (
          <span className={`dm-ct ${atrasado ? 'late' : ''}`} aria-hidden="true">
            {itens.length}
          </span>
        )}
      </button>,
    );
  }

  return (
    <div className="dm-cal">
      <div className="dm-cal-h">
        <button
          type="button"
          className="fx-tool"
          aria-label="Mês anterior"
          title="Mês anterior"
          onClick={() => irParaMes(-1)}
        >
          <Icone name="chevron-left" tamanho={18} />
        </button>
        <h2 aria-live="polite">{titulo}</h2>
        <button
          type="button"
          className="fx-tool"
          aria-label="Próximo mês"
          title="Próximo mês"
          onClick={() => irParaMes(1)}
        >
          <Icone name="chevron-right" tamanho={18} />
        </button>
        <button type="button" className="btn3 sm" onClick={irParaHoje}>
          Hoje
        </button>
      </div>
      <div className="dm-grid" role="group" aria-label="Calendário de prazos">
        {SEMANA.map((s, i) => (
          <span key={i} className="dm-sem" aria-hidden="true">
            {s}
          </span>
        ))}
        {celulas}
      </div>
      <section className="dm-dia" aria-label={`Cartões do dia ${formatarData(dia)}`}>
        <h2>
          {formatarData(dia)} <b className="mono3">{doDia.length}</b>
        </h2>
        {doDia.length > 0 ? (
          <ul>
            {doDia.map((c) => (
              <LinhaCartao
                key={c.id}
                cartao={c}
                quadros={quadros}
                listas={listas}
                hoje={hoje}
                onAlternar={alternar}
                onAbrir={onAbrirCartao}
              />
            ))}
          </ul>
        ) : (
          <p className="cap3 dm-vazio-linha">
            <Icone name="calendar-days" tamanho={18} />
            Nenhum prazo neste dia.
          </p>
        )}
        {semPrazo > 0 && (
          <p className="cap3">
            {semPrazo} cartão(ões) em aberto sem prazo não aparecem no calendário.
          </p>
        )}
      </section>
    </div>
  );
}

export default CalendarioDemandas;
