/**
 * Coluna "Lojas no <estado>": busca por loja ou cidade e a lista de lojas do estado, cada uma com
 * o número de alertas (na cor do nível mais grave). A busca também filtra os alertas ao lado.
 * No celular termina com o botão "Ver N alertas de <estado>", que abre o painel em tela cheia.
 */

import Icone from '../../componentes/Icone.tsx';
import { plural } from '../../componentes/mapa-brasil-contornos.ts';
import type { FiltroNivel, GrupoLoja } from '../../utilitarios/alertas-regras.ts';

export interface LinhaLoja {
  id: string;
  nome: string;
  codigo?: string;
  cidade: string;
  uf: string;
  /** Alertas da loja já filtrados pelo nível; ausente = loja sem alerta */
  grupo?: GrupoLoja;
}

interface LojasAlertasProps {
  titulo: string;
  linhas: readonly LinhaLoja[];
  /** Quantas lojas existem antes da busca (para distinguir "nada encontrado" de "sem lojas") */
  totalLojas: number;
  busca: string;
  onBuscar: (texto: string) => void;
  nivel: FiltroNivel;
  /** Estado escolhido ('' = Brasil todo): mostra a UF ao lado da cidade quando for Brasil todo */
  mostrarUf: boolean;
  /** Subtítulo pronto (ex.: "1 loja com vencidos") */
  subtitulo: string;
  /** Botão do celular que abre o painel de alertas */
  botaoPainel?: { rotulo: string; onAbrir: () => void };
}

export function LojasAlertas({
  titulo,
  linhas,
  totalLojas,
  busca,
  onBuscar,
  mostrarUf,
  subtitulo,
  botaoPainel,
}: LojasAlertasProps) {
  return (
    <section className="am-cartao am-cartao--lojas" aria-labelledby="am-lojas-titulo">
      <header className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="store" tamanho={20} />
        </span>
        <div>
          <h2 id="am-lojas-titulo" className="am-cartao__titulo">
            {titulo}
          </h2>
          <p className="am-cartao__sub">{subtitulo}</p>
        </div>
      </header>

      <form className="am-busca" role="search" onSubmit={(e) => e.preventDefault()}>
        <Icone name="search" tamanho={18} />
        <input
          type="search"
          placeholder="Buscar loja ou cidade"
          aria-label="Buscar loja ou cidade nos alertas"
          value={busca}
          onChange={(e) => onBuscar(e.target.value)}
        />
      </form>

      {linhas.length > 0 ? (
        <ul className="am-lojas" aria-label="Lojas">
          {linhas.map((l) => (
            <li key={l.id} className="am-loja">
              <span className="am-loja__texto">
                <b>{l.nome}</b>
                <small>
                  {[l.codigo, mostrarUf ? `${l.cidade}/${l.uf}` : l.cidade]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </span>
              {l.grupo && (
                <span
                  className={`am-contador am-contador--${l.grupo.nivel}`}
                  role="img"
                  aria-label={plural(l.grupo.total, 'alerta', 'alertas')}
                >
                  {l.grupo.total}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="am-vazio-lista">
          {busca.trim() && totalLojas > 0
            ? 'Nada encontrado. Tente outra palavra.'
            : 'Nenhuma loja aqui.'}
        </p>
      )}

      {botaoPainel && (
        <button type="button" className="am-botao-painel" onClick={botaoPainel.onAbrir}>
          {botaoPainel.rotulo}
          <Icone name="arrow-right" tamanho={18} />
        </button>
      )}
    </section>
  );
}
