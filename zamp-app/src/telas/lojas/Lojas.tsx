/**
 * Tela: Lojas
 * Rota: /lojas (item "Lojas" do menu lateral). Referência: Figma aprovado 5.11
 * (handoff/5.11-menu/figma.md).
 *
 * Lista o cadastro de lojas com KPIs que filtram por situação, busca (ID, número, nome ou
 * número do chamado), filtros Situação e Estado combináveis e ações para a Ficha, o Checklist e
 * a Entrega de cada loja. Estados: carregando, erro, lista, busca sem resultado e cadastro vazio.
 */

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { nomeDoEstado } from '../../componentes/mapa-brasil-contornos.ts';
import { listarLojasDaLista, type LojaDaLista } from '../../servicos/lojas-lista-servico.ts';
import { SITUACOES_LOJA, type SituacaoLoja } from '../../tipos/loja.ts';
import {
  FILTRO_VAZIO,
  contarPorSituacao,
  filtrarListaLojas,
  ufsDoCadastro,
  type FiltroListaLojas,
} from './filtro-lista-lojas.ts';
import KpisLojas from './KpisLojas.tsx';
import TabelaLojas from './TabelaLojas.tsx';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import './lojas.css';

type Carga =
  { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; itens: LojaDaLista[] };

const SEM_ITENS: LojaDaLista[] = [];

function textoQuantidade(n: number): string {
  return `${n} ${n === 1 ? 'loja' : 'lojas'}`;
}

function Lojas() {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [filtro, setFiltro] = useState<FiltroListaLojas>(FILTRO_VAZIO);

  useEffect(() => {
    let ativo = true;
    listarLojasDaLista().then(
      (itens) => {
        if (ativo) setCarga({ estado: 'pronto', itens });
      },
      () => {
        if (ativo) setCarga({ estado: 'erro' });
      },
    );
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const itens = carga.estado === 'pronto' ? carga.itens : SEM_ITENS;
  const contagem = useMemo(() => contarPorSituacao(itens), [itens]);
  const ufs = useMemo(() => ufsDoCadastro(itens), [itens]);
  const visiveis = useMemo(() => filtrarListaLojas(itens, filtro), [itens, filtro]);
  const cadastroVazio = carga.estado === 'pronto' && itens.length === 0;

  const limparFiltros = () => setFiltro(FILTRO_VAZIO);
  const escolherSituacao = (situacao: SituacaoLoja | '') =>
    setFiltro((atual) => ({ ...atual, situacao }));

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
        <h3 className="lj-vazio__titulo">Não foi possível carregar as lojas</h3>
        <p className="ficha-vazio__texto">Confira a conexão e tente novamente.</p>
        <button type="button" className="lj-botao" onClick={() => setTentativa((n) => n + 1)}>
          Tentar novamente
        </button>
      </div>
    );
  } else if (cadastroVazio) {
    corpo = (
      <div className="ficha-vazio lj-vazio">
        <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
          <Icone name="store" tamanho={20} />
        </span>
        <h3 className="lj-vazio__titulo">Nenhuma loja cadastrada</h3>
        <p className="ficha-vazio__texto">As lojas cadastradas no Mapa aparecerão aqui.</p>
        <Link to="/mapa" className="lj-botao">
          Abrir Mapa
        </Link>
      </div>
    );
  } else if (visiveis.length === 0) {
    corpo = (
      <div className="ficha-vazio lj-vazio">
        <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
          <Icone name="search" tamanho={20} />
        </span>
        <h3 className="lj-vazio__titulo">Nenhuma loja encontrada</h3>
        <p className="ficha-vazio__texto">
          Nenhuma loja corresponde à busca ou aos filtros selecionados.
        </p>
        <button type="button" className="lj-botao" onClick={limparFiltros}>
          Limpar filtros
        </button>
      </div>
    );
  } else {
    corpo = <TabelaLojas itens={visiveis} />;
  }

  return (
    <div className="ficha-loja lj-tela" aria-busy={carga.estado === 'carregando'}>
      <header className="lj-cabecalho">
        <p className="lj-eyebrow">Operações de loja</p>
        <h1>Lojas</h1>
        <p className="lj-subtitulo">Consulte as lojas e acompanhe o progresso dos checklists.</p>
      </header>

      <KpisLojas contagem={contagem} situacao={filtro.situacao} onEscolher={escolherSituacao} />

      <section className="lj-filtros" aria-label="Busca e filtros">
        <div className="lj-campo lj-campo--busca">
          <label htmlFor="lj-busca">Buscar lojas</label>
          <div className="lj-entrada">
            <span className="lj-entrada__icone" aria-hidden="true">
              <Icone name="search" tamanho={18} />
            </span>
            <input
              id="lj-busca"
              type="search"
              className="ficha-controle lj-entrada__campo"
              placeholder="Buscar por ID, número, nome ou chamado"
              autoComplete="off"
              value={filtro.termo}
              onChange={(e) => setFiltro({ ...filtro, termo: e.target.value })}
            />
          </div>
        </div>
        <div className="lj-campo">
          <label htmlFor="lj-situacao">Situação</label>
          <div className="lj-entrada">
            <select
              id="lj-situacao"
              className="ficha-controle lj-select"
              value={filtro.situacao}
              onChange={(e) => escolherSituacao(e.target.value as SituacaoLoja | '')}
            >
              <option value="">Todas as situações</option>
              {SITUACOES_LOJA.map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </div>
        </div>
        <div className="lj-campo">
          <label htmlFor="lj-estado">Estado</label>
          <div className="lj-entrada">
            <select
              id="lj-estado"
              className="ficha-controle lj-select"
              value={filtro.uf}
              onChange={(e) => setFiltro({ ...filtro, uf: e.target.value })}
            >
              <option value="">Todos os estados</option>
              {ufs.map((uf) => (
                <option key={uf} value={uf}>
                  {nomeDoEstado(uf)}
                </option>
              ))}
            </select>
            <Icone name="chevron-down" tamanho={16} />
          </div>
        </div>
      </section>

      <section className="lj-lista" aria-labelledby="lj-lista-titulo">
        <div className="lj-lista__cab">
          <span className="ficha-icone ficha-tom--roxo" aria-hidden="true">
            <Icone name="store" tamanho={20} />
          </span>
          <h2 id="lj-lista-titulo" className="lj-lista__titulo">
            Lojas cadastradas
          </h2>
          {carga.estado === 'pronto' && (
            <span className="lj-lista__total" role="status">
              {textoQuantidade(visiveis.length)}
            </span>
          )}
        </div>
        {corpo}
      </section>
    </div>
  );
}

export default Lojas;
