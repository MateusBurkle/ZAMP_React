/**
 * Cartão "Próximas inaugurações" do Início (5.5): só lojas em situação "implantacao" com
 * inauguração a partir de depois de amanhã (as de hoje e amanhã aparecem em "Hoje e amanhã"),
 * da mais próxima para a mais distante. A fonte é a data da ficha (lojas.json).
 *
 * - Filtros Ano, Mês e Dia (Dia desabilitado enquanto Mês estiver em "Todos") e "Limpar".
 * - Item: loja, código, marca, cidade/UF, data, "em N dias", risco (ponto + texto) e "Abrir ficha".
 * - Até 700px mostra 3 itens e "Ver as N inaugurações".
 * - Estados: carregando (esqueleto), erro (Tentar novamente), vazio, sem resultado e preenchido.
 */

import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { listarLojasEmImplantacao } from '../../servicos/hoje-amanha-servico.ts';
import { somarDias } from '../../utilitarios/agenda-regras.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { nomeDoMes } from '../../utilitarios/hoje-amanha-regras.ts';
import { RISCOS_IMPLANTACAO, type Loja } from '../../tipos/loja.ts';
import {
  FILTRO_INAUGURACAO_VAZIO,
  diasAte,
  filtrarInauguracoes,
  formatarData,
  inauguracoesFuturas,
  opcoesInauguracao,
  pluralizar,
  type FiltroInauguracao,
} from '../implantacoes/implantacoes-utilitarios.ts';
import { useCelular } from '../implantacoes/useCelular.ts';
import './proximas-inauguracoes.css';

interface CartaoProximasInauguracoesProps {
  /** Retorna a data de hoje em AAAA-MM-DD (injetável para testes) */
  obterHoje?: () => string;
}

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; lojas: Loja[] };

const ITENS_NO_CELULAR = 3;

export function CartaoProximasInauguracoes({
  obterHoje = hojeISOLocal,
}: CartaoProximasInauguracoesProps) {
  const idBase = useId();
  const celular = useCelular();
  const [hoje] = useState(obterHoje);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [filtro, setFiltro] = useState<FiltroInauguracao>(FILTRO_INAUGURACAO_VAZIO);
  const [expandida, setExpandida] = useState(false);

  useEffect(() => {
    let ativo = true;
    listarLojasEmImplantacao()
      .then((lojas) => {
        if (ativo) setCarga({ estado: 'pronto', lojas });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'erro' });
      });
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  // Só a partir de depois de amanhã: hoje e amanhã já aparecem em "Hoje e amanhã".
  const futuras = useMemo(
    () => (carga.estado === 'pronto' ? inauguracoesFuturas(carga.lojas, somarDias(hoje, 2)) : []),
    [carga, hoje],
  );
  const exibidas = useMemo(() => filtrarInauguracoes(futuras, filtro), [futuras, filtro]);
  const anos = useMemo(() => opcoesInauguracao(futuras, 'ano', filtro), [futuras, filtro]);
  const meses = useMemo(() => opcoesInauguracao(futuras, 'mes', filtro), [futuras, filtro]);
  const dias = useMemo(() => opcoesInauguracao(futuras, 'dia', filtro), [futuras, filtro]);

  const cabecalho = (
    <div className="prox-cab">
      <span className="prox-icone-caixa" aria-hidden="true">
        <Icone name="calendar" tamanho={20} />
      </span>
      <div className="prox-cab__titulos">
        <h2 className="prox-titulo" id={`${idBase}-titulo`}>
          Próximas inaugurações
        </h2>
        <p className="prox-sub">Só datas futuras · mais próxima primeiro</p>
      </div>
      {carga.estado === 'pronto' && futuras.length > 0 && (
        <span className="prox-selo" role="status">
          <i aria-hidden="true" />
          {exibidas.length} {exibidas.length === 1 ? 'inauguração' : 'inaugurações'}
        </span>
      )}
    </div>
  );

  if (carga.estado === 'carregando') {
    return (
      <section className="rd-box prox-inaug" aria-busy="true" aria-labelledby={`${idBase}-titulo`}>
        {cabecalho}
        <p role="status" className="somente-leitor">
          Carregando
        </p>
        <div className="prox-esqueleto" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className="prox-item prox-item--esq">
              <span className="prox-esq prox-esq--icone" />
              <span className="prox-esq__coluna">
                <span className="prox-esq prox-esq--titulo" />
                <span className="prox-esq prox-esq--linha" />
              </span>
              <span className="prox-esq prox-esq--link" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (carga.estado === 'erro') {
    return (
      <section className="rd-box prox-inaug" aria-busy="false" aria-labelledby={`${idBase}-erro`}>
        <div className="prox-cab">
          <span className="prox-icone-caixa prox-icone-caixa--perigo" aria-hidden="true">
            <Icone name="alert" tamanho={20} />
          </span>
          <div className="prox-cab__titulos">
            <h2 className="prox-titulo" id={`${idBase}-erro`}>
              Não foi possível carregar as próximas inaugurações
            </h2>
          </div>
        </div>
        <p role="alert" className="prox-texto">
          Ocorreu um erro ao buscar as lojas. Tente novamente.
        </p>
        <button
          type="button"
          className="prox-botao-primario"
          onClick={() => {
            setCarga({ estado: 'carregando' });
            setTentativa((n) => n + 1);
          }}
        >
          <Icone name="refresh" tamanho={18} />
          Tentar novamente
        </button>
      </section>
    );
  }

  if (futuras.length === 0) {
    return (
      <section className="rd-box prox-inaug" aria-busy="false" aria-labelledby={`${idBase}-titulo`}>
        {cabecalho}
        <div className="prox-vazio">
          <span className="prox-icone-caixa" aria-hidden="true">
            <Icone name="calendar-check" tamanho={20} />
          </span>
          <p className="prox-vazio__titulo">Nenhuma inauguração futura com data cadastrada.</p>
        </div>
      </section>
    );
  }

  const filtrando = !!(filtro.ano || filtro.mes || filtro.dia);
  const total = exibidas.length;
  const limitar = celular && !expandida && total > ITENS_NO_CELULAR;
  const visiveis = limitar ? exibidas.slice(0, ITENS_NO_CELULAR) : exibidas;

  return (
    <section className="rd-box prox-inaug" aria-busy="false" aria-labelledby={`${idBase}-titulo`}>
      {cabecalho}

      <div className="prox-filtros" role="group" aria-label="Filtrar inaugurações por data">
        <div className="prox-campo">
          <label htmlFor={`${idBase}-ano`}>Ano</label>
          <span className="prox-select">
            <select
              id={`${idBase}-ano`}
              value={filtro.ano}
              onChange={(e) => {
                setFiltro({ ano: e.target.value, mes: '', dia: '' });
                setExpandida(false);
              }}
            >
              <option value="">Todos</option>
              {anos.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </span>
        </div>

        <div className="prox-campo">
          <label htmlFor={`${idBase}-mes`}>Mês</label>
          <span className="prox-select">
            <select
              id={`${idBase}-mes`}
              value={filtro.mes}
              onChange={(e) => {
                setFiltro({ ...filtro, mes: e.target.value, dia: '' });
                setExpandida(false);
              }}
            >
              <option value="">Todos</option>
              {meses.map((m) => (
                <option key={m} value={m}>
                  {nomeDoMes(Number(m)) || m}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </span>
        </div>

        <div className="prox-campo">
          <label htmlFor={`${idBase}-dia`}>Dia</label>
          <span className="prox-select">
            <select
              id={`${idBase}-dia`}
              value={filtro.dia}
              disabled={!filtro.mes}
              title={filtro.mes ? undefined : 'Escolha o mês primeiro'}
              onChange={(e) => {
                setFiltro({ ...filtro, dia: e.target.value });
                setExpandida(false);
              }}
            >
              <option value="">Todos</option>
              {dias.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </span>
        </div>

        <button
          type="button"
          className="prox-limpar"
          onClick={() => {
            setFiltro(FILTRO_INAUGURACAO_VAZIO);
            setExpandida(false);
          }}
          disabled={!filtrando}
        >
          Limpar
        </button>
      </div>

      {total === 0 ? (
        <div className="prox-vazio">
          <span className="prox-icone-caixa" aria-hidden="true">
            <Icone name="calendar-check" tamanho={20} />
          </span>
          <p className="prox-vazio__titulo" role="status">
            Nenhuma inauguração futura para o período escolhido
          </p>
          <button
            type="button"
            className="prox-link"
            onClick={() => {
              setFiltro(FILTRO_INAUGURACAO_VAZIO);
            }}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <ul className="prox-lista">
          {visiveis.map((loja) => {
            const dd = loja.inauguracao ? diasAte(loja.inauguracao, hoje) : null;
            const rotuloRisco = RISCOS_IMPLANTACAO.find((r) => r[0] === loja.risco)?.[1];
            const local = [loja.cidade, loja.uf].filter(Boolean).join('/');
            return (
              <li key={loja.id} className="prox-item">
                <span className="prox-icone-caixa prox-icone-caixa--primaria" aria-hidden="true">
                  <Icone name="store" tamanho={20} />
                </span>
                <div className="prox-item__corpo">
                  <p className="prox-item__loja">
                    <b title={loja.nome}>{loja.nome}</b>
                    {loja.codigo && <span className="prox-item__codigo">{loja.codigo}</span>}
                  </p>
                  <p className="prox-item__local">
                    {[loja.marca, local].filter(Boolean).join(' · ')}
                  </p>
                  <p className="prox-item__quando">
                    <b>
                      {loja.inauguracao ? formatarData(loja.inauguracao) : '—'}
                      {dd !== null && ` · em ${dd} ${pluralizar(dd, 'dia', 'dias')}`}
                    </b>
                    {rotuloRisco && (
                      <span className="prox-risco">
                        <i className={`prox-ponto prox-ponto--${loja.risco}`} aria-hidden="true" />
                        Risco {rotuloRisco.toLowerCase()}
                      </span>
                    )}
                  </p>
                </div>
                <Link
                  to={`/lojas/${encodeURIComponent(loja.id)}`}
                  className="prox-link"
                  aria-label={`Abrir ficha: ${loja.nome}`}
                >
                  Abrir ficha
                  <Icone name="arrow-right" tamanho={16} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {celular && total > ITENS_NO_CELULAR && (
        <button
          type="button"
          className="prox-botao-largo"
          aria-expanded={expandida}
          onClick={() => setExpandida((v) => !v)}
        >
          {expandida ? 'Ver só as 3 primeiras' : `Ver as ${total} inaugurações`}
          <Icone name={expandida ? 'chevron-up' : 'chevron-down'} tamanho={16} />
        </button>
      )}

      <p className="prox-nota">
        Só lojas em implantação, a partir de depois de amanhã. Inaugurações de hoje e amanhã
        aparecem em &quot;Hoje e amanhã&quot;.
      </p>
    </section>
  );
}

export default CartaoProximasInauguracoes;
