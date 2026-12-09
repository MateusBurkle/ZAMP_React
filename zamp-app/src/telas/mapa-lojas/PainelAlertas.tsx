/**
 * Painel de alertas do estado escolhido: terceira coluna no desktop e tela cheia no celular
 * (botão voltar de 44px e totais do estado como filtro). Alertas agrupados por loja; estado sem
 * alerta mostra "Sem alertas neste estado" com o botão para o estado mais grave.
 */

import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import {
  comPreposicao,
  type FiltroNivel,
  type GrupoLoja,
  type NivelAlerta,
} from '../../utilitarios/alertas-regras.ts';
import { FaixaAlertas } from './FaixaAlertas.tsx';
import { ItemAlerta } from './ItemAlerta.tsx';

export const NOTA_ALERTAS =
  'Alertas: ações pendentes vencidas ou que vencem em até 2 dias, e pendências críticas abertas de Implantações (com ou sem prazo). Concluídos, "Não necessário" e lojas encerradas ou pausadas ficam fora.';

interface PainelAlertasProps {
  /** Sigla do estado ('' = Brasil todo) */
  uf: string;
  grupos: readonly GrupoLoja[];
  /** Totais do estado (sem filtro de nível) */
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
}

function resumo(vencidos: number, breves: number, nivel: FiltroNivel, telaCheia: boolean): string {
  const total = vencidos + breves;
  if (total === 0) return 'Nenhum alerta neste estado';
  if (nivel) {
    const n = nivel === 'vencido' ? vencidos : breves;
    return telaCheia
      ? `Mostrando ${n} ${nivel === 'vencido' ? (n === 1 ? 'vencido' : 'vencidos') : n === 1 ? 'que vence em breve' : 'que vencem em breve'} de ${plural(total, 'alerta', 'alertas')} · filtro: ${nivel === 'vencido' ? 'Vencidos' : 'Vence em breve'}`
      : `${plural(n, 'alerta', 'alertas')} · ${n} ${nivel === 'vencido' ? (n === 1 ? 'vencido' : 'vencidos') : n === 1 ? 'vence em breve' : 'vencem em breve'}`;
  }
  return `${plural(total, 'alerta', 'alertas')} · ${vencidos} ${vencidos === 1 ? 'vencido' : 'vencidos'} · ${breves} ${breves === 1 ? 'vence em breve' : 'vencem em breve'}`;
}

export function PainelAlertas({
  uf,
  grupos,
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
}: PainelAlertasProps) {
  const nome = uf ? nomeDoEstado(uf) : 'o Brasil todo';
  const total = vencidos + breves;
  const semAlertas = total === 0;
  const textoResumo = resumo(vencidos, breves, nivel, telaCheia);

  const lista = semAlertas ? (
    <div className="am-sem-alerta">
      <span className="am-icone-sucesso" aria-hidden="true">
        <Icone name="check-circle" tamanho={20} />
      </span>
      <h3>Sem alertas neste estado</h3>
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
    <div className="am-grupos">
      {grupos.map((g) => (
        <section key={g.lojaId} className="am-grupo" aria-label={`Alertas da ${g.lojaNome}`}>
          <header className="am-grupo__cab">
            <Icone name="store" tamanho={18} />
            <h3>{g.lojaNome}</h3>
            <small>
              {[g.lojaCodigo, uf ? g.cidade : `${g.cidade}/${g.uf}`].filter(Boolean).join(' · ')}
            </small>
            <span
              className={`am-contador am-contador--${g.nivel}`}
              role="img"
              aria-label={plural(g.total, 'alerta', 'alertas')}
            >
              {g.total}
            </span>
          </header>
          <ul className="am-alertas-lista" aria-label={`Alertas da ${g.lojaNome}`}>
            {g.alertas.map((a) => (
              <ItemAlerta key={a.id} alerta={a} voltarAoMapa={voltarAoMapa} />
            ))}
          </ul>
        </section>
      ))}
      {grupos.length === 0 && (
        <p className="am-vazio-lista">Nenhum alerta encontrado nesta busca.</p>
      )}
      <p className="am-nota">{NOTA_ALERTAS}</p>
    </div>
  );

  if (telaCheia) {
    return (
      <section className="am-painel am-painel--tela" aria-labelledby="am-painel-titulo">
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
            {uf && (
              <p className="am-painel__eyebrow">
                {uf} · {nome}
              </p>
            )}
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
        />
        {lista}
      </section>
    );
  }

  return (
    <section className="am-cartao am-cartao--alertas" aria-labelledby="am-painel-titulo">
      <header className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="alert-circle" tamanho={20} />
        </span>
        <div className="am-cartao__cab-texto">
          <h2 id="am-painel-titulo" className="am-cartao__titulo">
            Alertas {uf ? comPreposicao(uf, nome) : 'no Brasil todo'}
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
              aria-label="Limpar estado selecionado"
              onClick={onLimparEstado}
            >
              <Icone name="x" tamanho={16} />
            </button>
          </span>
        )}
      </header>
      {lista}
    </section>
  );
}
