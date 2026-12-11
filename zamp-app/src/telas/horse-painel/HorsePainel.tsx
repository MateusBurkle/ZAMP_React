/**
 * Tela: Painel HORSE
 * Rota: /horse (sem item no menu; acesso direto). Referência: Figma aprovado 5.3b
 * (handoff/5.3b-painel-horse/figma.md).
 *
 * Lista as lojas das marcas Burger King, Subway e Starbucks que estão em implantação ou já têm
 * dado de HORSE, com KPIs que filtram (Aguardando dados, Pronta para envio, Enviada e Atrasadas),
 * busca por número ou nome e filtros de Marca e Situação. Estados: carregando, erro, lista, busca
 * sem resultado e nenhuma loja para acompanhar.
 */

import { useEffect, useMemo, useState } from 'react';
import Icone from '../../componentes/Icone.tsx';
import { SITUACOES_HORSE, type SituacaoHorse } from '../../tipos/horse.ts';
import {
  FILTRO_PAINEL_VAZIO,
  MARCAS_PAINEL_HORSE,
  contarPainelHorse,
  filtrarLinhasPainel,
  temFiltroDeKpi,
  type FiltroPainelHorse,
  type LinhaPainelHorse,
  type MarcaPainelHorse,
} from '../../utilitarios/horse-painel-regras.ts';
import { carregarPainelHorse } from './horse-painel-dados.ts';
import KpisHorsePainel from './KpisHorsePainel.tsx';
import TabelaHorsePainel from './TabelaHorsePainel.tsx';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import '../lojas/lojas.css';
import './horse-painel.css';

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; linhas: LinhaPainelHorse[] };

const SEM_LINHAS: LinhaPainelHorse[] = [];

const textoQuantidade = (n: number) => `${n} ${n === 1 ? 'loja' : 'lojas'}`;

function HorsePainel() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [filtro, setFiltro] = useState<FiltroPainelHorse>(FILTRO_PAINEL_VAZIO);

  useEffect(() => {
    let ativo = true;
    carregarPainelHorse().then(
      (linhas) => {
        if (ativo) setCarga({ estado: 'pronto', linhas });
      },
      () => {
        if (ativo) setCarga({ estado: 'erro' });
      },
    );
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const linhas = carga.estado === 'pronto' ? carga.linhas : SEM_LINHAS;
  const contagem = useMemo(() => contarPainelHorse(linhas), [linhas]);
  const visiveis = useMemo(() => filtrarLinhasPainel(linhas, filtro), [linhas, filtro]);
  const painelVazio = carga.estado === 'pronto' && linhas.length === 0;

  const limparFiltros = () => setFiltro(FILTRO_PAINEL_VAZIO);
  const escolherSituacao = (situacao: SituacaoHorse | '') =>
    setFiltro((atual) => ({ ...atual, situacao }));
  const alternarAtrasadas = () => setFiltro((atual) => ({ ...atual, atrasadas: !atual.atrasadas }));

  const rotuloSituacao = SITUACOES_HORSE.find(([v]) => v === filtro.situacao)?.[1];

  let corpo;
  if (carga.estado === 'carregando') {
    corpo = (
      <p role="status" className="lj-mensagem">
        Carregando lojas…
      </p>
    );
  } else if (carga.estado === 'erro') {
    corpo = (
      <div className="ficha-vazio lj-vazio" role="alert">
        <span className="ficha-icone ficha-tom--ambar" aria-hidden="true">
          <Icone name="alert" tamanho={20} />
        </span>
        <h3 className="lj-vazio__titulo">Não foi possível carregar o painel</h3>
        <p className="ficha-vazio__texto">Confira a conexão e tente novamente.</p>
        <button type="button" className="lj-botao" onClick={() => setTentativa((n) => n + 1)}>
          Tentar novamente
        </button>
      </div>
    );
  } else if (painelVazio) {
    corpo = (
      <div className="ficha-vazio lj-vazio">
        <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
          <Icone name="store" tamanho={20} />
        </span>
        <h3 className="lj-vazio__titulo">Nenhuma loja para acompanhar</h3>
        <p className="ficha-vazio__texto">
          As lojas das marcas acompanhadas aparecem aqui após o cadastro.
        </p>
      </div>
    );
  } else if (visiveis.length === 0) {
    corpo = (
      <div className="ficha-vazio lj-vazio">
        <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
          <Icone name="search" tamanho={20} />
        </span>
        <h3 className="lj-vazio__titulo">Nenhuma loja encontrada</h3>
        <p className="ficha-vazio__texto">Ajuste a busca ou os filtros para ver as lojas.</p>
        <button type="button" className="lj-botao" onClick={limparFiltros}>
          Limpar filtros
        </button>
      </div>
    );
  } else {
    corpo = <TabelaHorsePainel linhas={visiveis} />;
  }

  return (
    <div className="ficha-loja lj-tela hp-tela" aria-busy={carga.estado === 'carregando'}>
      <header className="lj-cabecalho">
        <p className="lj-eyebrow">Operações de loja</p>
        <h1>Painel HORSE</h1>
        <p className="lj-subtitulo">
          Acompanhe a situação de cada loja e os prazos de envio da HORSE.
        </p>
      </header>

      <KpisHorsePainel
        contagem={contagem}
        situacao={filtro.situacao}
        atrasadas={filtro.atrasadas}
        onSituacao={escolherSituacao}
        onAtrasadas={alternarAtrasadas}
      />

      <section className="hp-filtros" aria-label="Busca e filtros">
        <div className="lj-campo">
          <label htmlFor="hp-busca">Buscar lojas</label>
          <div className="lj-entrada">
            <span className="lj-entrada__icone" aria-hidden="true">
              <Icone name="search" tamanho={18} />
            </span>
            <input
              id="hp-busca"
              type="search"
              className="ficha-controle lj-entrada__campo"
              placeholder="Buscar por número ou nome da loja"
              autoComplete="off"
              value={filtro.termo}
              onChange={(e) => setFiltro({ ...filtro, termo: e.target.value })}
            />
          </div>
        </div>
        <div className="lj-campo">
          <label htmlFor="hp-marca">Marca</label>
          <div className="lj-entrada">
            <select
              id="hp-marca"
              className="ficha-controle lj-select"
              value={filtro.marca}
              onChange={(e) =>
                setFiltro({ ...filtro, marca: e.target.value as MarcaPainelHorse | '' })
              }
            >
              <option value="">Todas as marcas</option>
              {MARCAS_PAINEL_HORSE.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </div>
        </div>
        <div className="lj-campo">
          <label htmlFor="hp-situacao">Situação</label>
          <div className="lj-entrada">
            <select
              id="hp-situacao"
              className="ficha-controle lj-select"
              value={filtro.situacao}
              onChange={(e) => escolherSituacao(e.target.value as SituacaoHorse | '')}
            >
              <option value="">Todas as situações</option>
              {SITUACOES_HORSE.map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </div>
        </div>
      </section>

      <section className="lj-lista" aria-labelledby="hp-lista-titulo">
        <div className="lj-lista__cab">
          <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
            <Icone name="store" tamanho={20} />
          </span>
          <h2 id="hp-lista-titulo" className="lj-lista__titulo">
            Lojas acompanhadas
          </h2>
          {carga.estado === 'pronto' && (
            <span className="lj-lista__total" role="status">
              {textoQuantidade(visiveis.length)}
            </span>
          )}
        </div>
        {carga.estado === 'pronto' && temFiltroDeKpi(filtro) && (
          <div className="hp-filtros-ativos">
            <span className="hp-chips" aria-label="Filtros aplicados">
              {filtro.atrasadas && <span className="hp-chip">Atrasadas</span>}
              {rotuloSituacao && <span className="hp-chip">{rotuloSituacao}</span>}
            </span>
            <button type="button" className="hp-limpar" onClick={limparFiltros}>
              Limpar filtros
            </button>
          </div>
        )}
        {corpo}
      </section>
    </div>
  );
}

export default HorsePainel;
