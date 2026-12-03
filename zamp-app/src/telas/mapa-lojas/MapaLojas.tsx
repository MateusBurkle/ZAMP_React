/**
 * Tela: Mapa de lojas
 * Rota: /mapa
 * Onde estão as lojas atendidas, estado por estado (somente leitura nesta fase).
 * Referência: referencia/telas/mapa.js (mapaView, lojasView, mapaSvg),
 * backup/prototipo_v1_funcionando.html
 */

import { useMemo, useState } from 'react';
import { MapaBrasil } from '../../componentes/MapaBrasil.tsx';
import { contarLojasPorUf, obterTodasAsLojas } from '../../servicos/lojas-servico.ts';
import { ListaEstados } from './ListaEstados.tsx';
import { PainelLojas } from './PainelLojas.tsx';
import { filtrarLojas, resumirLojas, type FiltroLojas } from './filtro-lojas.ts';
import './mapa-lojas.css';

function MapaLojas() {
  const [ufSelecionada, setUfSelecionada] = useState('');
  const [filtro, setFiltro] = useState<FiltroLojas>({ termo: '', situacao: '' });

  const lojas = obterTodasAsLojas();
  const resumo = resumirLojas(lojas);
  // O filtro de situação muda as cores do mapa; a busca por texto não.
  const contagem = useMemo(() => contarLojasPorUf(filtro.situacao || undefined), [filtro.situacao]);
  const lojasVisiveis = useMemo(() => filtrarLojas(lojas, filtro), [lojas, filtro]);

  // Clicar de novo no estado selecionado volta ao Brasil todo.
  const escolherUf = (uf: string) => setUfSelecionada((atual) => (atual === uf ? '' : uf));

  return (
    <div className="mapa-lojas">
      <div className="mapa-lojas__header">
        <div className="mapa-lojas__rotulo">Operação</div>
        <h1 className="mapa-lojas__titulo">Mapa de lojas</h1>
        <p className="mapa-lojas__descricao">
          Onde estão as lojas atendidas, estado por estado. Clique em um estado para ver as lojas
          dele.
        </p>
      </div>

      {lojas.length === 0 ? (
        <div className="mapa-lojas__sem-lojas" role="status">
          <b>Nenhuma loja cadastrada ainda</b>
          <p className="mapa-lojas__detalhe">
            Quando as lojas forem cadastradas, cada estado do mapa ganha cor conforme a quantidade,
            e você pode clicar nele para ver a lista.
          </p>
        </div>
      ) : (
        <>
          <section className="mapa-lojas__numeros" aria-label="Resumo das lojas">
            <span>
              <b>{resumo.total}</b> {resumo.total === 1 ? 'loja' : 'lojas'}
            </span>
            <span>
              <b>{resumo.estados}</b> de 27 estados
            </span>
            <span>
              <b>{resumo.ativas}</b> ativas
            </span>
            <span>
              <b>{resumo.emImplantacao}</b> em implantação
            </span>
          </section>

          <div className="mapa-lojas__conteudo">
            <div className="mapa-lojas__coluna-mapa">
              <MapaBrasil
                contagem={contagem}
                ufSelecionada={ufSelecionada}
                onEscolherUf={escolherUf}
              />
              <ListaEstados
                contagem={contagem}
                ufSelecionada={ufSelecionada}
                onEscolherUf={escolherUf}
              />
            </div>
            <aside className="mapa-lojas__painel" aria-label="Lojas">
              <PainelLojas
                lojasVisiveis={lojasVisiveis}
                contagem={contagem}
                ufSelecionada={ufSelecionada}
                filtro={filtro}
                onMudarFiltro={setFiltro}
                onEscolherUf={escolherUf}
                onVerTodos={() => setUfSelecionada('')}
              />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default MapaLojas;
