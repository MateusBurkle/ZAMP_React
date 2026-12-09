/**
 * Painel de alertas (5.7c): cartão "Alertas em <estado>" ou "Alertas do Brasil todo" (sem estado
 * selecionado) na linha de baixo do desktop, e tela cheia no celular (botão voltar de 44px, totais
 * do escopo como filtro). Mostra a contagem, a legenda dos ícones por fonte, o select "Ordenar"
 * (data do alerta, mais antigos ou mais novos primeiro), a lista plana de alertas com rolagem
 * interna (já filtrada pelo tipo do filtro ativo) e o rodapé com as regras. Escopo sem alerta
 * mostra "Sem alertas neste estado"; carregando mostra esqueletos.
 */

import { useId } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import {
  ROTULO_FONTE,
  comPreposicao,
  type Alerta,
  type FiltroNivel,
  type NivelAlerta,
  type OrdemAlertas,
} from '../../utilitarios/alertas-regras.ts';
import { EsqueletoListaAlertas } from './EsqueletoAlertas.tsx';
import { FaixaAlertas } from './FaixaAlertas.tsx';
import { FONTES_LEGENDA, ICONE_FONTE } from './icones-alerta.ts';
import { ItemAlerta } from './ItemAlerta.tsx';

export const NOTA_ALERTAS =
  'Alertas: ações pendentes vencidas ou que vencem em até 2 dias, e pendências críticas abertas de Implantações (com ou sem prazo). Concluídos, "Não necessário" e lojas encerradas ou pausadas ficam fora.';

interface PainelAlertasProps {
  /** Sigla do estado ('' = Brasil todo) */
  uf: string;
  /** Alertas do escopo, já filtrados pelo nível ativo e ordenados */
  alertas: readonly Alerta[];
  ordem: OrdemAlertas;
  onMudarOrdem: (ordem: OrdemAlertas) => void;
  /** Totais do escopo (sem filtro de nível) */
  vencidos: number;
  breves: number;
  nivel: FiltroNivel;
  onAlternarNivel: (nivel: NivelAlerta) => void;
  /** URL do Mapa de agora, para o "Voltar ao Mapa" dos destinos */
  voltarAoMapa: string;
  /** Estado mais grave (para o botão do estado sem alerta); ausente = nenhum */
  estadoMaisGrave?: string;
  onVerMaisGrave: () => void;
  onLimparEstado: () => void;
  /** Tela cheia (celular) */
  telaCheia?: boolean;
  onFechar?: () => void;
  carregando?: boolean;
  /** Falha ao carregar: mensagem no lugar da lista */
  erro?: boolean;
}

function resumo(vencidos: number, breves: number, nivel: FiltroNivel, uf: string): string {
  const total = vencidos + breves;
  if (total === 0) return uf ? 'Nenhum alerta neste estado' : 'Nenhum alerta';
  if (nivel) {
    const n = nivel === 'vencido' ? vencidos : breves;
    const tipo =
      nivel === 'vencido'
        ? n === 1
          ? 'vencido'
          : 'vencidos'
        : n === 1
          ? 'vence em breve'
          : 'vencem em breve';
    return `${plural(n, 'alerta', 'alertas')} ${tipo}`;
  }
  return `${plural(total, 'alerta', 'alertas')} · ${vencidos} ${vencidos === 1 ? 'vencido' : 'vencidos'} · ${breves} ${breves === 1 ? 'vence em breve' : 'vencem em breve'}`;
}

/** Select de ordenação dos alertas (mesmo padrão dos campos do projeto: .am-campo-select). */
function SelectOrdem({
  ordem,
  onMudar,
  rotulo,
}: {
  ordem: OrdemAlertas;
  onMudar: (ordem: OrdemAlertas) => void;
  rotulo: string;
}) {
  const id = useId();
  return (
    <div className="am-ordenar">
      <label className="am-ordenar__rotulo" htmlFor={id}>
        {rotulo}
      </label>
      <span className="am-campo-select">
        <select
          id={id}
          value={ordem}
          onChange={(e) => onMudar(e.target.value === 'novos' ? 'novos' : 'antigos')}
        >
          <option value="antigos">Chamados mais antigos primeiro</option>
          <option value="novos">Chamados mais novos primeiro</option>
        </select>
        <Icone name="chevron-down" tamanho={18} />
      </span>
    </div>
  );
}

/** Legenda dos quatro ícones por fonte (o tooltip dos itens usa os mesmos nomes). */
export function LegendaFontes() {
  return (
    <ul className="am-legenda-fontes" aria-label="Legenda dos ícones">
      <li className="am-legenda-fontes__titulo" aria-hidden="true">
        Legenda:
      </li>
      {FONTES_LEGENDA.map((fonte) => (
        <li key={fonte} className="am-legenda-fontes__item">
          <Icone name={ICONE_FONTE[fonte]} tamanho={16} />
          {ROTULO_FONTE[fonte]}
        </li>
      ))}
    </ul>
  );
}

export function PainelAlertas({
  uf,
  alertas,
  ordem,
  onMudarOrdem,
  vencidos,
  breves,
  nivel,
  onAlternarNivel,
  voltarAoMapa,
  estadoMaisGrave,
  onVerMaisGrave,
  onLimparEstado,
  telaCheia = false,
  onFechar,
  carregando = false,
  erro = false,
}: PainelAlertasProps) {
  const nome = uf ? nomeDoEstado(uf) : 'o Brasil todo';
  const total = vencidos + breves;
  const semAlertas = total === 0;
  const textoResumo = carregando ? 'Carregando alertas…' : resumo(vencidos, breves, nivel, uf);

  const corpo = carregando ? (
    <EsqueletoListaAlertas />
  ) : erro ? (
    <p className="mapa-lojas__vazio">
      Não foi possível carregar os alertas. Recarregue a página para tentar de novo.
    </p>
  ) : semAlertas ? (
    <div className="am-sem-alerta">
      <span className="am-icone-sucesso" aria-hidden="true">
        <Icone name="check-circle" tamanho={20} />
      </span>
      <h3>{uf ? 'Sem alertas neste estado' : 'Sem alertas no Brasil todo'}</h3>
      <p>
        As ações das lojas {uf ? comPreposicao(uf, nome, 'de') : 'selecionadas'} estão em dia:
        nenhuma venceu, nenhuma vence em até 2 dias e não há pendência crítica aberta.
      </p>
      {estadoMaisGrave && (
        <button
          type="button"
          aria-label={`Ver o estado mais grave: ${nomeDoEstado(estadoMaisGrave)}`}
          className="am-botao-suave"
          onClick={onVerMaisGrave}
        >
          <span className="am-so-largo">Ver o estado mais grave: </span>
          <span className="am-so-estreito" aria-hidden="true">
            Ver o mais grave:{' '}
          </span>
          {nomeDoEstado(estadoMaisGrave)}
          <Icone name="arrow-right" tamanho={18} />
        </button>
      )}
    </div>
  ) : (
    <div className="am-rolagem am-rolagem--alertas">
      {alertas.length > 0 ? (
        <ul className="am-alertas-lista" aria-label="Alertas">
          {alertas.map((a) => (
            <ItemAlerta key={a.id} alerta={a} voltarAoMapa={voltarAoMapa} mostrarUf={!uf} />
          ))}
        </ul>
      ) : (
        <p className="am-vazio-lista">Nenhum alerta neste filtro.</p>
      )}
    </div>
  );

  const nota = !carregando && !erro && !semAlertas && <p className="am-nota">{NOTA_ALERTAS}</p>;

  if (telaCheia) {
    return (
      <section
        className="am-painel am-painel--tela"
        aria-labelledby="am-painel-titulo"
        aria-busy={carregando || undefined}
      >
        <header className="am-painel__topo">
          <button
            type="button"
            className="am-voltar"
            aria-label="Voltar para estados e lojas"
            onClick={onFechar}
          >
            <Icone name="back" tamanho={20} />
          </button>
          <div>
            <p className="am-painel__eyebrow">{uf ? `${uf} · ${nome}` : 'Brasil todo'}</p>
            <h2 id="am-painel-titulo" className="am-painel__titulo">
              Alertas
            </h2>
          </div>
        </header>
        <p className="am-painel__resumo" role="status">
          {textoResumo}
        </p>
        <FaixaAlertas
          variante="painel"
          vencidos={vencidos}
          breves={breves}
          nivel={nivel}
          onAlternar={onAlternarNivel}
          carregando={carregando}
        />
        <LegendaFontes />
        <SelectOrdem ordem={ordem} onMudar={onMudarOrdem} rotulo="Ordenar por:" />
        <div className="am-painel__lista">{corpo}</div>
        {nota}
        <button type="button" className="am-botao-voltar-mapa" onClick={onFechar}>
          <Icone name="chevron-left" tamanho={18} />
          Voltar ao Mapa
        </button>
      </section>
    );
  }

  return (
    <section
      className="am-cartao am-cartao--alertas"
      aria-labelledby="am-painel-titulo"
      aria-busy={carregando || undefined}
    >
      <div className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="alert-circle" tamanho={20} />
        </span>
        <div className="am-cartao__cab-texto">
          <h2 id="am-painel-titulo" className="am-cartao__titulo">
            Alertas {uf ? comPreposicao(uf, nome) : 'do Brasil todo'}
          </h2>
          <p className="am-cartao__sub" role="status">
            {textoResumo}
          </p>
        </div>
        {uf && (
          <span className="am-chip-estado">
            <span aria-hidden="true">
              {uf} · {nome}
            </span>
            <button
              type="button"
              className="am-chip-estado__fechar"
              aria-label="Ver os alertas do Brasil todo"
              onClick={onLimparEstado}
            >
              <Icone name="x" tamanho={16} />
            </button>
          </span>
        )}
      </div>
      <LegendaFontes />
      <SelectOrdem ordem={ordem} onMudar={onMudarOrdem} rotulo="Ordenar:" />
      {corpo}
      {nota}
    </section>
  );
}
