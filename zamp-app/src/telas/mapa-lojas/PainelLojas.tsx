/**
 * Painel lateral do Mapa de lojas: busca, filtro de situação e lista de lojas.
 * Referência: painelLojas (referencia/compartilhado.js).
 *
 * - Com estado escolhido e sem busca: lojas desse estado.
 * - Com busca: resultados no Brasil todo.
 * - Sem estado e sem busca: lojas por estado e a lista completa.
 */

import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import { SITUACOES_LOJA, type Loja } from '../../tipos/loja.ts';
import { IconeMais } from './IconesLoja.tsx';
import { ItemLoja } from './ItemLoja.tsx';
import {
  ehSituacaoLoja,
  nomeDaSituacao,
  ordenarPorNome,
  rankingDeEstados,
  type FiltroLojas,
} from './filtro-lojas.ts';

interface PainelLojasProps {
  lojasVisiveis: readonly Loja[];
  contagem: Readonly<Record<string, number>>;
  ufSelecionada: string;
  filtro: FiltroLojas;
  onMudarFiltro: (filtro: FiltroLojas) => void;
  onEscolherUf: (uf: string) => void;
  onVerTodos: () => void;
  onEditar: (loja: Loja) => void;
  onExcluir: (loja: Loja) => void;
  /** Abre o cadastro já com o estado escolhido. */
  onCadastrarNoEstado: (uf: string) => void;
}

export function PainelLojas({
  lojasVisiveis,
  contagem,
  ufSelecionada,
  filtro,
  onMudarFiltro,
  onEscolherUf,
  onVerTodos,
  onEditar,
  onExcluir,
  onCadastrarNoEstado,
}: PainelLojasProps) {
  const procurando = filtro.termo.trim() !== '';

  const filtros = (
    <form
      className="mapa-lojas__filtros"
      role="search"
      aria-label="Filtrar lojas"
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        className="mapa-lojas__campo"
        type="search"
        placeholder="Buscar por nome, cidade, código ou estado"
        aria-label="Buscar lojas"
        value={filtro.termo}
        onChange={(e) => onMudarFiltro({ ...filtro, termo: e.target.value })}
      />
      <select
        className="mapa-lojas__campo"
        aria-label="Filtrar por situação"
        value={filtro.situacao}
        onChange={(e) => {
          const valor = e.target.value;
          onMudarFiltro({ ...filtro, situacao: ehSituacaoLoja(valor) ? valor : '' });
        }}
      >
        <option value="">Todas as situações</option>
        {SITUACOES_LOJA.map(([valor, rotulo]) => (
          <option key={valor} value={valor}>
            {rotulo}
          </option>
        ))}
      </select>
    </form>
  );

  const lista = (lojas: readonly Loja[]) => (
    <ul className="mapa-lojas__lojas" aria-label="Lojas">
      {ordenarPorNome(lojas).map((l) => (
        <ItemLoja key={l.id} loja={l} onEditar={onEditar} onExcluir={onExcluir} />
      ))}
    </ul>
  );

  if (ufSelecionada && !procurando) {
    const doEstado = lojasVisiveis.filter((l) => l.uf === ufSelecionada);
    const nome = nomeDoEstado(ufSelecionada);
    return (
      <>
        {filtros}
        <div className="mapa-lojas__cabecalho-painel">
          <div>
            <h2 className="mapa-lojas__subtitulo">{nome}</h2>
            <span className="mapa-lojas__detalhe" role="status">
              {plural(doEstado.length, 'loja', 'lojas')}
              {filtro.situacao ? ` · ${nomeDaSituacao(filtro.situacao).toLowerCase()}` : ''}
            </span>
          </div>
          <button type="button" className="mapa-lojas__botao" onClick={onVerTodos}>
            Ver o Brasil todo
          </button>
        </div>
        <button
          type="button"
          className="mapa-lojas__botao-principal mapa-lojas__botao-principal--inicio"
          onClick={() => onCadastrarNoEstado(ufSelecionada)}
        >
          <IconeMais />
          Cadastrar loja em {ufSelecionada}
        </button>
        {doEstado.length > 0 ? (
          lista(doEstado)
        ) : (
          <p className="mapa-lojas__vazio">
            Nenhuma loja em {nome}
            {filtro.situacao ? ' com esta situação' : ' ainda'}.
          </p>
        )}
      </>
    );
  }

  if (procurando) {
    return (
      <>
        {filtros}
        <p className="mapa-lojas__detalhe" role="status">
          {plural(lojasVisiveis.length, 'resultado', 'resultados')} no Brasil todo
        </p>
        {lojasVisiveis.length > 0 ? (
          lista(lojasVisiveis)
        ) : (
          <p className="mapa-lojas__vazio">Nada encontrado. Tente outra palavra.</p>
        )}
      </>
    );
  }

  const ranking = rankingDeEstados(contagem);
  return (
    <>
      {filtros}
      <h2 className="mapa-lojas__subtitulo">Lojas por estado</h2>
      {ranking.length > 0 ? (
        <ul className="mapa-lojas__ranking" aria-label="Lojas por estado">
          {ranking.map((uf) => (
            <li key={uf}>
              <button
                type="button"
                className="mapa-lojas__botao-estado"
                onClick={() => onEscolherUf(uf)}
              >
                <span>{nomeDoEstado(uf)}</span>
                <b className="mapa-lojas__numero">{contagem[uf]}</b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mapa-lojas__vazio">Nenhuma loja neste filtro.</p>
      )}
      <p className="mapa-lojas__detalhe">Clique em um estado no mapa para ver as lojas dele.</p>
      {lojasVisiveis.length > 0 && (
        <>
          <h2 className="mapa-lojas__subtitulo">
            Todas as lojas{' '}
            <span className="mapa-lojas__detalhe">
              ({plural(lojasVisiveis.length, 'loja', 'lojas')})
            </span>
          </h2>
          {lista(lojasVisiveis)}
        </>
      )}
    </>
  );
}
