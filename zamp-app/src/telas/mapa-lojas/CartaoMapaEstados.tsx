/**
 * Cartão "Lojas por estado" (5.7b): o mapa do Brasil real (componentes/MapaBrasil), colorido pela
 * gravidade dos alertas de cada estado (vencido, vence em breve, sem alerta), com legenda e o botão
 * "Ver a lista dos 27 estados". É o ÚNICO mapa da tela. Clicar num estado o escolhe; clicar de novo
 * volta ao Brasil todo (a tela decide).
 */

import Icone from '../../componentes/Icone.tsx';
import { MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import type { NivelAlerta } from '../../utilitarios/alertas-regras.ts';

interface CartaoMapaEstadosProps {
  /** Alertas por UF (número no estado) */
  totalPorUf: Readonly<Record<string, number>>;
  /** Nível mais grave por UF (cor); ausente = sem alerta */
  gravidadePorUf: Readonly<Record<string, NivelAlerta>>;
  ufAtual: string;
  onEscolherUf: (uf: string) => void;
  /** Lista dos 27 estados já aberta */
  listaCompleta: boolean;
  onAlternarLista: () => void;
  /** Não há alertas em lugar nenhum: a legenda só traz "Sem alerta" */
  vazioGeral?: boolean;
}

export function CartaoMapaEstados({
  totalPorUf,
  gravidadePorUf,
  ufAtual,
  onEscolherUf,
  listaCompleta,
  onAlternarLista,
  vazioGeral = false,
}: CartaoMapaEstadosProps) {
  return (
    <section className="am-cartao am-cartao--mapa" aria-labelledby="am-mapa-titulo">
      <div className="am-cartao__cab">
        <span className="am-icone-caixa" aria-hidden="true">
          <Icone name="map-pin" tamanho={20} />
        </span>
        <div>
          <h2 id="am-mapa-titulo" className="am-cartao__titulo">
            Lojas por estado
          </h2>
          <p className="am-cartao__sub">Clique em um estado para ver as lojas dele</p>
        </div>
      </div>

      <p className="am-legenda">
        {!vazioGeral && (
          <>
            <span>
              <i className="am-legenda__ponto am-legenda__ponto--vencido" aria-hidden="true" />
              Vencido
            </span>
            <span>
              <i className="am-legenda__ponto am-legenda__ponto--breve" aria-hidden="true" />
              Vence em breve
            </span>
          </>
        )}
        <span>
          <i className="am-legenda__ponto am-legenda__ponto--sem" aria-hidden="true" />
          Sem alerta
        </span>
      </p>

      <div className="am-mapa">
        <MapaBrasil
          contagem={totalPorUf}
          gravidade={gravidadePorUf}
          unidade={['alerta', 'alertas']}
          ufSelecionada={ufAtual}
          onEscolherUf={onEscolherUf}
          semLegenda
        />
      </div>

      <button
        type="button"
        className="am-botao-lista"
        aria-expanded={listaCompleta}
        onClick={onAlternarLista}
      >
        <Icone name="list" tamanho={18} />
        {listaCompleta ? 'Ver só os estados com alertas' : 'Ver a lista dos 27 estados'}
      </button>
    </section>
  );
}
