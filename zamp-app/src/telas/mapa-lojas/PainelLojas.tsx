/**
 * Cartão "Lojas em <estado>" (5.7b e 5.7c): ícone e título, subtítulo com as contagens, chip do estado
 * (só com estado; limpa a seleção), busca, abas de situação com contagem, lista de lojas com rolagem interna e o
 * botão "Cadastrar loja em UF". Referência: painelLojas (referencia/compartilhado.js).
 *
 * - Com estado escolhido e sem busca: lojas desse estado.
 * - Com busca: resultados no Brasil todo.
 * - Sem estado e sem busca: "Lojas do Brasil todo" (todas as lojas, sem chip de estado nem botão
 *   de cadastro por estado).
 */

import { nomeDoEstado, plural } from '../../componentes/mapa-brasil-contornos.ts';
import Icone from '../../componentes/Icone.tsx';
import { comPreposicao } from '../../utilitarios/alertas-regras.ts';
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

interface PainelLojasProps {
  /** Todas as lojas (base das contagens das abas de situação). */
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
  const procurando = filtro.termo.trim() !== '';
  const porEstado = Boolean(ufSelecionada) && !procurando;

  const lista = porEstado ? lojasVisiveis.filter((l) => l.uf === ufSelecionada) : lojasVisiveis;
  const nome = nomeDoEstado(ufSelecionada);
  const ordenadas = ordenarPorNome(lista);

  // Contagem das abas: mesmo recorte (estado ou busca), sem o filtro de situação.
  const base = filtrarLojas(lojas, { termo: filtro.termo, situacao: '' }).filter(
    (l) => !porEstado || l.uf === ufSelecionada,
  );
  const contar = (situacao: SituacaoLoja) => base.filter((l) => l.situacao === situacao).length;
  const emImplantacao = contar('implantacao');

  const mudarSituacao = (valor: string) =>
    onMudarFiltro({ ...filtro, situacao: ehSituacaoLoja(valor) ? valor : '' });

  const titulo =
    ufSelecionada && !procurando
      ? `Lojas ${comPreposicao(ufSelecionada, nome)}`
      : 'Lojas do Brasil todo';
  const subtitulo = procurando
    ? `${plural(lista.length, 'resultado', 'resultados')} no Brasil todo`
    : porEstado
      ? `${plural(lista.length, 'loja', 'lojas')} · ${
          filtro.situacao
            ? nomeDaSituacao(filtro.situacao).toLowerCase()
            : `${emImplantacao} em implantação`
        }`
      : `${plural(lista.length, 'loja', 'lojas')} · ${
          filtro.situacao
            ? nomeDaSituacao(filtro.situacao).toLowerCase()
            : `${emImplantacao} em implantação`
        }`;

  return (
    <div className="mapa-lojas__painel-interno">
      <div className="am-cartao__cab mapa-lojas__painel-cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="store" tamanho={20} />
        </span>
        <div className="am-cartao__cab-texto">
          <h2 className="am-cartao__titulo">{titulo}</h2>
          <p className="am-cartao__sub" role="status">
            {subtitulo}
          </p>
        </div>
        {porEstado && (
          <span className="am-chip-estado mapa-lojas__chip-estado">
            <span aria-hidden="true">
              {ufSelecionada} · {nome}
            </span>
            <button
              type="button"
              className="am-chip-estado__fechar mapa-lojas__chip-fechar"
              aria-label="Limpar estado selecionado"
              onClick={onVerTodos}
            >
              <Icone name="x" tamanho={16} />
            </button>
          </span>
        )}
      </div>

      <form
        className="am-busca"
        role="search"
        aria-label="Filtrar lojas"
        onSubmit={(e) => e.preventDefault()}
      >
        <Icone name="search" tamanho={18} />
        <input
          type="search"
          placeholder="Buscar loja ou cidade"
          aria-label="Buscar lojas"
          value={filtro.termo}
          onChange={(e) => onMudarFiltro({ ...filtro, termo: e.target.value })}
        />
      </form>

      <div className="mapa-lojas__chips" role="group" aria-label="Situação das lojas">
        <button
          type="button"
          className="mapa-lojas__chip"
          aria-pressed={filtro.situacao === ''}
          onClick={() => mudarSituacao('')}
        >
          Todas <b>{base.length}</b>
        </button>
        {SITUACOES_LOJA.filter(
          ([valor]) =>
            valor === 'ativa' ||
            valor === 'implantacao' ||
            contar(valor) > 0 ||
            filtro.situacao === valor,
        ).map(([valor, rotulo]) => (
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

      <div className="mapa-lojas__painel-lista">
        {ordenadas.length > 0 ? (
          <ul className="mapa-lojas__lojas" aria-label="Lojas">
            {ordenadas.map((l) => (
              <ItemLoja key={l.id} loja={l} onEditar={onEditar} onExcluir={onExcluir} />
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
      </div>

      {porEstado && (
        <button
          type="button"
          className="mapa-lojas__botao-secundario"
          onClick={() => onCadastrarNoEstado(ufSelecionada)}
        >
          <IconeMais />
          Cadastrar loja em {ufSelecionada}
        </button>
      )}
    </div>
  );
}
