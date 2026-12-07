/**
 * Painel de lojas do Mapa de lojas: busca, filtro de situação, linha do estado escolhido,
 * chips de situação com contagem, lista de lojas (rola dentro do painel) e rodapé com
 * "Cadastrar loja em UF".
 * Referência: painelLojas (referencia/compartilhado.js).
 *
 * - Com estado escolhido e sem busca: lojas desse estado.
 * - Com busca: resultados no Brasil todo.
 * - Sem estado e sem busca: todas as lojas.
 * No celular a lista mostra só as primeiras lojas e um botão "Ver mais N lojas".
 */

import { useState } from 'react';
import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import { SITUACOES_LOJA, type Loja, type SituacaoLoja } from '../../tipos/loja.ts';
import { IconeMais } from './IconesLoja.tsx';
import { ItemLoja } from './ItemLoja.tsx';
import {
  ehSituacaoLoja,
  filtrarLojas,
  nomeDaSituacao,
  ordenarPorNome,
  type FiltroLojas,
} from './filtro-lojas.ts';

/** Quantas lojas aparecem no celular antes do "Ver mais". */
const LOJAS_NO_CELULAR = 5;

interface PainelLojasProps {
  /** Todas as lojas (base das contagens dos chips de situação). */
  lojas: readonly Loja[];
  lojasVisiveis: readonly Loja[];
  ufSelecionada: string;
  filtro: FiltroLojas;
  onMudarFiltro: (filtro: FiltroLojas) => void;
  onVerTodos: () => void;
  onEditar: (loja: Loja) => void;
  onExcluir: (loja: Loja) => void;
  /** Abre o cadastro já com o estado escolhido. */
  onCadastrarNoEstado: (uf: string) => void;
}

export function PainelLojas({
  lojas,
  lojasVisiveis,
  ufSelecionada,
  filtro,
  onMudarFiltro,
  onVerTodos,
  onEditar,
  onExcluir,
  onCadastrarNoEstado,
}: PainelLojasProps) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const procurando = filtro.termo.trim() !== '';
  const porEstado = Boolean(ufSelecionada) && !procurando;

  const lista = porEstado ? lojasVisiveis.filter((l) => l.uf === ufSelecionada) : lojasVisiveis;
  const nome = nomeDoEstado(ufSelecionada);
  const ordenadas = ordenarPorNome(lista);

  // Contagem dos chips: mesmo recorte (estado ou busca), sem o filtro de situação.
  const base = filtrarLojas(lojas, { termo: filtro.termo, situacao: '' }).filter(
    (l) => !porEstado || l.uf === ufSelecionada,
  );
  const contar = (situacao: SituacaoLoja) => base.filter((l) => l.situacao === situacao).length;

  const mudarSituacao = (valor: string) =>
    onMudarFiltro({ ...filtro, situacao: ehSituacaoLoja(valor) ? valor : '' });

  const restantes = ordenadas.length - LOJAS_NO_CELULAR;

  return (
    <div className="mapa-lojas__painel-interno">
      <div className="mapa-lojas__painel-topo">
        <form
          className="mapa-lojas__filtros"
          role="search"
          aria-label="Filtrar lojas"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            className="mapa-lojas__campo"
            type="search"
            placeholder="Buscar loja ou cidade"
            aria-label="Buscar lojas"
            value={filtro.termo}
            onChange={(e) => onMudarFiltro({ ...filtro, termo: e.target.value })}
          />
          <select
            className="mapa-lojas__campo"
            aria-label="Filtrar por situação"
            value={filtro.situacao}
            onChange={(e) => mudarSituacao(e.target.value)}
          >
            <option value="">Todas</option>
            {SITUACOES_LOJA.map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </form>

        {porEstado ? (
          <div className="mapa-lojas__linha-estado">
            <span className="mapa-lojas__chip-estado">
              <h2 className="mapa-lojas__chip-titulo">
                <span aria-hidden="true">{ufSelecionada} · </span>
                {nome}
              </h2>
              <button
                type="button"
                className="mapa-lojas__chip-fechar"
                aria-label="Limpar estado selecionado"
                onClick={onVerTodos}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </span>
            <span className="mapa-lojas__detalhe" role="status">
              {plural(lista.length, 'loja', 'lojas')}
              {filtro.situacao ? ` · ${nomeDaSituacao(filtro.situacao).toLowerCase()}` : ''}
            </span>
            <button type="button" className="mapa-lojas__link" onClick={onVerTodos}>
              Ver o Brasil todo
            </button>
          </div>
        ) : procurando ? (
          <p className="mapa-lojas__detalhe" role="status">
            {plural(lista.length, 'resultado', 'resultados')} no Brasil todo
          </p>
        ) : (
          <p className="mapa-lojas__detalhe" role="status">
            {plural(lista.length, 'loja', 'lojas')} no Brasil todo
          </p>
        )}

        <div className="mapa-lojas__chips" role="group" aria-label="Situação das lojas">
          <button
            type="button"
            className="mapa-lojas__chip"
            aria-pressed={filtro.situacao === ''}
            onClick={() => mudarSituacao('')}
          >
            Todas <b>{base.length}</b>
          </button>
          {SITUACOES_LOJA.map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              className="mapa-lojas__chip"
              aria-pressed={filtro.situacao === valor}
              onClick={() => mudarSituacao(valor)}
            >
              {rotulo} <b>{contar(valor)}</b>
            </button>
          ))}
        </div>
      </div>

      <div className="mapa-lojas__painel-lista">
        {ordenadas.length > 0 ? (
          <ul
            className="mapa-lojas__lojas"
            aria-label="Lojas"
            data-expandida={mostrarTodas ? 'true' : undefined}
          >
            {ordenadas.map((l, i) => (
              <ItemLoja
                key={l.id}
                loja={l}
                extra={i >= LOJAS_NO_CELULAR}
                onEditar={onEditar}
                onExcluir={onExcluir}
              />
            ))}
          </ul>
        ) : procurando ? (
          <p className="mapa-lojas__vazio">Nada encontrado. Tente outra palavra.</p>
        ) : porEstado ? (
          <p className="mapa-lojas__vazio">
            Nenhuma loja em {nome}
            {filtro.situacao ? ' com esta situação' : ' ainda'}.
          </p>
        ) : (
          <p className="mapa-lojas__vazio">Nenhuma loja neste filtro.</p>
        )}
        {restantes > 0 && (
          <button
            type="button"
            className="mapa-lojas__ver-mais"
            aria-expanded={mostrarTodas}
            onClick={() => setMostrarTodas((v) => !v)}
          >
            {mostrarTodas ? 'Ver menos lojas' : `Ver mais ${restantes} lojas`}
          </button>
        )}
      </div>

      {porEstado && (
        <div className="mapa-lojas__painel-rodape">
          <button
            type="button"
            className="mapa-lojas__botao-secundario"
            onClick={() => onCadastrarNoEstado(ufSelecionada)}
          >
            <IconeMais />
            Cadastrar loja em {ufSelecionada}
          </button>
        </div>
      )}
    </div>
  );
}
