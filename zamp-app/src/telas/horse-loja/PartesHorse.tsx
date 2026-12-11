/**
 * Partes do topo da tela HORSE da loja: cabeçalho, resumo, "O que falta", "Padrões aplicados",
 * cartão da Starbucks (fluxo Netlogic) e esqueleto de carregamento.
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { ROTULO_DESTINO_HORSE, SITUACOES_HORSE, type SituacaoHorse } from '../../tipos/horse.ts';
import type { Loja } from '../../tipos/loja.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import {
  BLOCOS_HORSE,
  PADROES_APLICADOS,
  arredondaPorUf,
  codigoDaLoja,
  textoPendencias,
  type AvaliacaoHorse,
  type ItemAvaliado,
  type PrazoEnvioHorse,
} from '../../utilitarios/horse-regras.ts';
import { nomeDoEstado } from '../../componentes/mapa-brasil-contornos.ts';
import type { OrigemFicha } from '../ficha-loja/ficha-loja-utilitarios.ts';
import { idBloco, idControleItem } from './horse-loja-utilitarios.ts';

const ROTULO_SITUACAO = Object.fromEntries(SITUACOES_HORSE) as Record<SituacaoHorse, string>;

export const ID_ACAO_PRINCIPAL = 'hs-acao-principal';

/* ---------- cabeçalho ---------- */

interface CabecalhoHorseProps {
  lojaId: string;
  origem: OrigemFicha;
  /** Ação do canto: marcar como enviada (pronta) ou reabrir (enviada) */
  acao?: 'enviar' | 'reabrir';
  onEnviar?: () => void;
  onReabrir?: () => void;
  carregando?: boolean;
}

export function CabecalhoHorse({
  lojaId,
  origem,
  acao,
  onEnviar,
  onReabrir,
  carregando,
}: CabecalhoHorseProps) {
  return (
    <header className="ficha-cabecalho">
      <Link to={`/lojas/${encodeURIComponent(lojaId)}`} state={{ origem }} className="ficha-voltar">
        <Icone name="back" tamanho={16} />
        Voltar para a ficha da loja
      </Link>
      <div className="ficha-cabecalho__linha">
        <div className="ficha-cabecalho__texto">
          <p className="ficha-eyebrow">Conferência operacional</p>
          <h1 className="ficha-titulo" tabIndex={-1}>
            HORSE da loja
          </h1>
        </div>
        {carregando && <span className="ficha-esq ficha-esq--botao" aria-hidden="true" />}
        {acao === 'enviar' && (
          <button
            type="button"
            id={ID_ACAO_PRINCIPAL}
            className="ficha-botao ficha-botao--secundario"
            onClick={onEnviar}
          >
            Marcar como enviada
          </button>
        )}
        {acao === 'reabrir' && (
          <button
            type="button"
            id={ID_ACAO_PRINCIPAL}
            className="ficha-botao hs-botao-neutro"
            onClick={onReabrir}
          >
            Reabrir
          </button>
        )}
      </div>
    </header>
  );
}

/* ---------- resumo ---------- */

interface ResumoHorseProps {
  loja: Loja;
  origem: OrigemFicha;
  avaliacao: AvaliacaoHorse;
  prazo: PrazoEnvioHorse;
  dataEnvio?: string;
}

export function ResumoHorse({ loja, origem, avaliacao, prazo, dataEnvio }: ResumoHorseProps) {
  const { destino, situacao } = avaliacao;
  const codigo = codigoDaLoja(loja);
  const subLoja = [codigo, loja.uf].filter(Boolean).join(' · ');
  const semInauguracao = destino === 'e-deploy' && !prazo.data;

  let prazoValor = prazo.data ? isoParaTexto(prazo.data) : 'Defina a inauguração';
  let prazoApoio = prazo.data
    ? `D-${prazo.dias} · dias úteis antes da inauguração`
    : 'Sem data cadastrada';
  if (destino === 'netlogic') {
    prazoValor = 'Sem prazo e-Deploy';
    prazoApoio = 'Fluxo Netlogic';
  } else if (destino === 'a-definir') {
    prazoValor = 'Sem prazo de envio';
    prazoApoio = 'Destino da marca a definir';
  }

  return (
    <section className="ficha-cartao hs-resumo" aria-label="Resumo da HORSE">
      <dl className="hs-resumo__grade">
        <div className="hs-resumo__dado">
          <dt>Marca</dt>
          <dd>{loja.marca ?? 'Não informada'}</dd>
        </div>
        <div className="hs-resumo__dado">
          <dt>Loja</dt>
          <dd>{loja.nome}</dd>
          {subLoja && <dd className="hs-resumo__apoio">{subLoja}</dd>}
        </div>
        <div className="hs-resumo__dado">
          <dt>Prazo de envio</dt>
          <dd>{prazoValor}</dd>
          <dd className="hs-resumo__apoio">{prazoApoio}</dd>
        </div>
        <div className="hs-resumo__dado">
          <dt>Destino</dt>
          <dd>{ROTULO_DESTINO_HORSE[destino]}</dd>
        </div>
        <div className="hs-resumo__dado hs-resumo__dado--situacao">
          <dt>Situação</dt>
          <dd aria-live="polite">
            <span className={`hs-selo hs-selo--${situacao}`}>{ROTULO_SITUACAO[situacao]}</span>
          </dd>
        </div>
      </dl>
      {situacao === 'enviada' && dataEnvio && (
        <p className="hs-resumo__rodape">Envio registrado em {isoParaTexto(dataEnvio)}.</p>
      )}
      {semInauguracao && (
        <p className="hs-resumo__rodape">
          <Link
            to={`/lojas/${encodeURIComponent(loja.id)}`}
            state={{ origem }}
            className="ficha-link"
          >
            Definir a inauguração na ficha
            <Icone name="arrow" tamanho={16} />
          </Link>
        </p>
      )}
    </section>
  );
}

/* ---------- O que falta ---------- */

function irPara(...ids: string[]) {
  for (const id of ids) {
    const alvo = document.getElementById(id);
    if (alvo) {
      alvo.focus();
      alvo.scrollIntoView?.({ block: 'center' });
      return;
    }
  }
}

interface CartaoFaltaProps {
  avaliacao: AvaliacaoHorse;
}

export function CartaoFalta({ avaliacao }: CartaoFaltaProps) {
  const { destino, pendentes, nenhumaConferencia, situacao } = avaliacao;
  if (destino === 'netlogic') {
    return (
      <section className="ficha-cartao" aria-labelledby="hs-falta-titulo">
        <CabecalhoCartao id="hs-falta" icone="clipboard-check" titulo="O que falta" />
        <p className="hs-texto">
          Definir os campos de conferência e identificar o responsável pelo fluxo Netlogic.
        </p>
      </section>
    );
  }
  const completo = pendentes.length === 0;
  return (
    <section
      className={`ficha-cartao hs-falta${completo ? ' hs-falta--completo' : ''}`}
      aria-labelledby="hs-falta-titulo"
    >
      <CabecalhoCartao
        id="hs-falta"
        icone="clipboard-check"
        titulo="O que falta"
        extra={
          <span className={`hs-selo ${completo ? 'hs-selo--pronta' : 'hs-selo--aguardando'}`}>
            {nenhumaConferencia ? 'Conferência inicial' : textoPendencias(pendentes.length)}
          </span>
        }
      />
      {completo ? (
        <p className="hs-texto">
          Itens obrigatórios conferidos e loja de referência definida.
          {situacao === 'pronta' && ' Registre o envio após encaminhar a HORSE.'}
        </p>
      ) : nenhumaConferencia ? (
        <>
          <p className="hs-texto">
            Nenhum item foi conferido. Comece pelos blocos abaixo e selecione a loja de referência.
          </p>
          <AtalhosFalta
            atalhos={BLOCOS_HORSE.map((b) => ({
              chave: b.id,
              rotulo: b.titulo,
              ids: [idBloco(b.id)],
            }))}
          />
        </>
      ) : (
        <AtalhosFalta atalhos={pendentes.map(atalhoDoItem)} />
      )}
    </section>
  );
}

const atalhoDoItem = (item: ItemAvaliado) => ({
  chave: item.id,
  rotulo: item.rotulo,
  ids: [idControleItem(item.id), idBloco(item.bloco)],
});

function AtalhosFalta({
  atalhos,
}: {
  atalhos: ReadonlyArray<{ chave: string; rotulo: string; ids: string[] }>;
}) {
  return (
    <ul className="hs-atalhos">
      {atalhos.map((a) => (
        <li key={a.chave}>
          <button type="button" className="hs-atalho" onClick={() => irPara(...a.ids)}>
            {a.rotulo}
            <Icone name="arrow" tamanho={16} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- moldura dos cartões ---------- */

export function CabecalhoCartao({
  id,
  icone,
  titulo,
  extra,
  idHeading,
}: {
  id: string;
  icone: Parameters<typeof Icone>[0]['name'];
  titulo: string;
  extra?: React.ReactNode;
  idHeading?: string;
}) {
  return (
    <div className="ficha-cartao__cab">
      <span className="ficha-icone" aria-hidden="true">
        <Icone name={icone} tamanho={20} />
      </span>
      <h2 id={idHeading ?? `${id}-titulo`} className="ficha-h2" tabIndex={-1}>
        {titulo}
      </h2>
      {extra}
    </div>
  );
}

/* ---------- Padrões aplicados ---------- */

export function CartaoPadroes({ uf }: { uf: string }) {
  const arredonda = arredondaPorUf(uf);
  const sigla = uf.trim().toUpperCase();
  const estado = nomeDoEstado(sigla);
  return (
    <section className="ficha-cartao" aria-labelledby="hs-padroes-titulo">
      <CabecalhoCartao
        id="hs-padroes"
        icone="task"
        titulo="Padrões aplicados"
        extra={<span className="hs-selo hs-selo--neutro">Somente leitura</span>}
      />
      <dl className="hs-padroes">
        {PADROES_APLICADOS.map(([rotulo, valor]) => (
          <div key={rotulo} className="hs-padroes__dado">
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
        <div className="hs-padroes__dado">
          <dt>Arredondar</dt>
          <dd>{`${arredonda ? 'Sim' : 'Não'} · UF ${sigla || '—'}`}</dd>
        </div>
      </dl>
      <p className="hs-texto hs-texto--suave">
        {`Arredondar é definido pela UF da loja. ${estado} (${sigla}) ${arredonda ? 'está' : 'não está'} na lista de estados que arredondam.`}
      </p>
    </section>
  );
}

/* ---------- Starbucks ---------- */

export function CartaoStarbucks() {
  return (
    <section className="ficha-cartao" aria-labelledby="hs-starbucks-titulo">
      <CabecalhoCartao id="hs-starbucks" icone="clipboard-check" titulo="Conferência Starbucks" />
      <p className="hs-texto">A HORSE desta marca segue o fluxo da Netlogic.</p>
      <dl className="hs-starbucks">
        <div className="hs-padroes__dado">
          <dt>Campos de conferência</dt>
          <dd>Por definir</dd>
        </div>
        <div className="hs-padroes__dado">
          <dt>Responsável</dt>
          <dd>Por definir</dd>
        </div>
      </dl>
    </section>
  );
}

/* ---------- esqueleto ---------- */

export function EsqueletoHorse() {
  return (
    <div className="ficha-esqueleto" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <section key={n} className="ficha-cartao">
          <span className="ficha-esq ficha-esq--bloco" />
          <span className="ficha-esq ficha-esq--linha" />
        </section>
      ))}
    </div>
  );
}
