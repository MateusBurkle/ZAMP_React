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
  children,
}: {
  tom: 'cinza' | 'roxo' | 'ambar' | 'perigo' | 'ok' | 'azul';
  icone?: NomeIcone;
  children: React.ReactNode;
}) {
  return (
    <span className={`ck-selo rp-selo rp-selo--${tom}`}>
      {icone && <Icone name={icone} tamanho={16} />}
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
  descricao: string;
  regra: RegraResolvida;
  /** Sufixo do valor ("dias antes da inauguração" etc.) */
  sufixo: string;
  /** Faixa âmbar de aviso (valor indefinido ou cronograma vencido) */
  aviso?: string;
  /** Linha de situação (insígnia com rótulo) abaixo do aviso */
  situacao?: { rotulo: string; texto: string };
  /** Linhas extras (ex.: validade calculada) */
  extra?: React.ReactNode;
  onEditar: () => void;
}

/** Cartão de uma regra sem valor padrão (Prazo e-Deploy e Validade do cronograma). */
export function CartaoEspecial({
  icone,
  titulo,
  descricao,
  regra,
  sufixo,
  aviso,
  situacao,
  extra,
  onEditar,
}: CartaoEspecialProps) {
  const indefinida = regra.dias === undefined;
  return (
    <section
      className={`ficha-cartao rp-especial${indefinida ? ' rp-especial--indefinido' : ''}`}
      aria-label={titulo}
    >
      <div className="ficha-cartao__cab">
        <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
          <Icone name={icone} tamanho={20} />
        </span>
        <h2 className="ficha-h2">{titulo}</h2>
        {indefinida && <Selo tom="ambar">Sem valor padrão</Selo>}
        {regra.origem === 'loja' && (
          <Selo tom="roxo" icone="pencil">
            Ajustada nesta loja
          </Selo>
        )}
      </div>
      <p className="rp-descricao">{descricao}</p>
      <p className="rp-valor-grande">
        <b
          className={
            indefinida ? 'rp-valor-grande__num rp-valor-grande__num--vazio' : 'rp-valor-grande__num'
          }
        >
          {indefinida ? 'Não definido' : regra.dias}
        </b>
        <span>{sufixo}</span>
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
          <Selo tom="perigo" icone="alert">
            {situacao.texto}
          </Selo>
        </p>
      )}
      {extra}
      <div className="rp-acoes">
        <button
          type="button"
          className="ficha-botao ficha-botao--secundario"
          aria-label={`${indefinida ? 'Definir prazo' : 'Editar prazo'} (${titulo})`}
          onClick={onEditar}
        >
          <Icone name="pencil" tamanho={18} />
          {indefinida ? 'Definir prazo' : 'Editar prazo'}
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
