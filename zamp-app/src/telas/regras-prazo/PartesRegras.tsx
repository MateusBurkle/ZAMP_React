/** Peças visuais da tela Regras de prazo: aviso, banners, KPIs e cartões de e-Deploy e Validade. */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import type { RegraResolvida } from '../../tipos/regras-prazo.ts';
import { textoRegra } from '../../utilitarios/prazo-regras.ts';

export interface ContextoLoja {
  titulo: string;
  inauguracao?: string;
}

/** Insígnia de situação (pílula com ícone opcional). */
export function Selo({
  tom,
  icone,
  ponto,
  children,
}: {
  tom: 'cinza' | 'roxo' | 'ambar' | 'perigo' | 'ok' | 'azul';
  icone?: NomeIcone;
  /** Ponto colorido no lugar do ícone; texto na cor do tema */
  ponto?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={`ck-selo rp-selo rp-selo--${tom}${ponto ? ' rp-selo--ponto' : ''}`}>
      {icone && !ponto && <Icone name={icone} tamanho={16} />}
      {children}
    </span>
  );
}

/** Caixa informativa azul "Como funcionam as regras". */
export function CaixaComoFunciona() {
  return (
    <section className="rp-info" aria-label="Como funcionam as regras">
      <Icone name="info" tamanho={20} />
      <div>
        <h2 className="rp-info__titulo">Como funcionam as regras</h2>
        <p>
          Cada regra é um item ou fornecedor mais um número de dias úteis antes da inauguração.
          Contamos só dias úteis, pelo calendário brasileiro (apenas feriados nacionais). As regras
          são padrão para todas as lojas; ajuste por loja só quando for necessário.
        </p>
      </div>
    </section>
  );
}

/** Banner âmbar com ação primária e "Agora não" (dispensa). */
export function BannerAviso({
  titulo,
  texto,
  rotuloAcao,
  onAcao,
  onDispensar,
}: {
  titulo: string;
  texto: string;
  rotuloAcao: string;
  onAcao: () => void;
  onDispensar: () => void;
}) {
  return (
    <div role="status" className="ck-aviso-cronograma rp-banner">
      <span className="rp-caixa-icone rp-caixa-icone--ambar" aria-hidden="true">
        <Icone name="alert" tamanho={20} />
      </span>
      <div className="rp-banner__texto">
        <b>{titulo}</b>
        <p>{texto}</p>
      </div>
      <div className="rp-banner__acoes">
        <button type="button" className="ficha-botao ficha-botao--primario" onClick={onAcao}>
          <Icone name="refresh" tamanho={18} />
          {rotuloAcao}
        </button>
        <button type="button" className="ficha-botao ficha-botao--secundario" onClick={onDispensar}>
          Agora não
        </button>
      </div>
    </div>
  );
}

interface KpiRegra {
  icone: NomeIcone;
  tom: string;
  rotulo: string;
  valor: number;
  detalhe: string;
  alerta?: boolean;
}

/** Faixa de 4 indicadores: Regras, Padrão, Ajustadas e Sem prazo. */
export function KpisRegras({ kpis }: { kpis: readonly KpiRegra[] }) {
  return (
    <section className="ficha-kpis ck-kpis" aria-label="Resumo das regras">
      {kpis.map((k) => (
        <div key={k.rotulo} className="rd-kpi ficha-kpi">
          <div className="ficha-kpi__topo">
            <span className={`ficha-icone ficha-tom--${k.tom}`} aria-hidden="true">
              <Icone name={k.icone} tamanho={18} />
            </span>
            <small>{k.rotulo}</small>
          </div>
          <div className="rd-kt">
            <b className={k.alerta ? 'rp-kpi__alerta' : undefined}>{k.valor}</b>
            <em>{k.detalhe}</em>
          </div>
        </div>
      ))}
    </section>
  );
}

interface CartaoEspecialProps {
  icone: NomeIcone;
  titulo: string;
  /** Subtítulo do cabeçalho ("Dias úteis antes da inauguração") */
  subtitulo: string;
  /** Observação logo abaixo do subtítulo (ex.: Starbucks segue o fluxo Netlogic) */
  nota?: string;
  regra: RegraResolvida;
  /** Mostra "dias úteis · D-N" ao lado do valor e o selo "Padrão" quando vale o global */
  formatoD?: boolean;
  /** Global vigente, mostrado ao lado quando a regra está ajustada nesta loja */
  padraoGlobal?: number;
  /** Sufixo do valor definido ("dias úteis", "dias corridos") */
  sufixo: string;
  /** Rótulo do botão quando não há valor ("Definir prazo" / "Definir validade") */
  rotuloDefinir: string;
  /** Rótulo do botão quando há valor ("Editar prazo" / "Editar validade") */
  rotuloEditar: string;
  /** Linha de aviso (ícone âmbar, texto neutro) */
  aviso?: string;
  /** Linha "Situação atual:" com insígnia em pílula */
  situacao?: { rotulo: string; texto: string; tom: 'ambar' | 'ok' };
  /** Linhas extras (ex.: validade calculada) */
  extra?: React.ReactNode;
  onEditar: () => void;
  /** Cronograma desatualizado: botão primário "Revisar cronograma" (ação de recalcular) */
  onRevisar?: () => void;
}

/** Cartão de regra especial (Prazo de envio da HORSE, com padrão D-9, e Validade do cronograma). */
export function CartaoEspecial({
  icone,
  titulo,
  subtitulo,
  nota,
  regra,
  formatoD,
  padraoGlobal,
  sufixo,
  rotuloDefinir,
  rotuloEditar,
  aviso,
  situacao,
  extra,
  onEditar,
  onRevisar,
}: CartaoEspecialProps) {
  const indefinida = regra.dias === undefined;
  const origemSelo =
    regra.origem === 'loja' ? (
      <span className="rp-especial__origem">
        <Selo tom="roxo" icone="pencil">
          Ajustada nesta loja
        </Selo>
        {formatoD && padraoGlobal !== undefined && (
          <span className="rp-especial__global">Padrão para as lojas: D-{padraoGlobal}</span>
        )}
      </span>
    ) : (
      formatoD && !indefinida && <Selo tom="roxo">Padrão</Selo>
    );
  const rotuloEdicao = indefinida ? rotuloDefinir : rotuloEditar;
  return (
    <section className="rp-especial" aria-label={titulo}>
      <div className="rp-especial__cab">
        <span className="rp-especial__icone" aria-hidden="true">
          <Icone name={icone} tamanho={20} />
        </span>
        <div className="rp-especial__titulos">
          <h2 className="rp-especial__titulo">{titulo}</h2>
          {!formatoD && <p className="rp-especial__subtitulo">{subtitulo}</p>}
          {!formatoD && origemSelo}
        </div>
      </div>
      <div className="rp-especial__corpo">
        {formatoD && (
          <>
            <p className="rp-especial__subtitulo">
              {subtitulo}
              {nota ? ` ${nota}` : ''}
            </p>
            {origemSelo}
          </>
        )}
        <p className="rp-valor-grande">
          <b
            className={
              indefinida
                ? 'rp-valor-grande__num rp-valor-grande__num--vazio'
                : 'rp-valor-grande__num'
            }
          >
            {indefinida ? 'Não definido' : regra.dias}
          </b>
          {!indefinida && <span>{formatoD ? `${sufixo} · D-${regra.dias}` : sufixo}</span>}
        </p>
        {aviso && (
          <p className="rp-faixa-aviso">
            <Icone name="alert" tamanho={16} />
            <span>{aviso}</span>
          </p>
        )}
        {situacao && (
          <p className="rp-situacao">
            <span>{situacao.rotulo}</span>
            <Selo tom={situacao.tom} ponto>
              {situacao.texto}
            </Selo>
          </p>
        )}
        {extra}
      </div>
      <div className="rp-acoes">
        {onRevisar && (
          <button
            type="button"
            className="ficha-botao ficha-botao--primario"
            aria-label={`Revisar cronograma (${titulo})`}
            onClick={onRevisar}
          >
            Revisar cronograma
          </button>
        )}
        <button
          type="button"
          className={`ficha-botao ${indefinida ? 'ficha-botao--primario' : 'ficha-botao--secundario'}`}
          aria-label={`${rotuloEdicao} (${titulo})`}
          onClick={onEditar}
        >
          {rotuloEdicao}
        </button>
      </div>
    </section>
  );
}

/** "N dias úteis" ou "Não definido" (insígnia âmbar) para a coluna de dias da tabela. */
export function DiasDaRegra({ regra }: { regra: RegraResolvida }) {
  if (regra.dias === undefined) {
    return (
      <Selo tom="ambar" icone="alert">
        Não definido
      </Selo>
    );
  }
  return <b className="rp-dias">{textoRegra(regra.dias).replace(' antes da inauguração', '')}</b>;
}
