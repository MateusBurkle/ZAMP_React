/**
 * Tela: Gravações (lista)
 * Rota: /gravacoes. Cada cartão leva a /gravacoes/:id (detalhe, próxima etapa).
 * Referência: referencia/telas/gravacoes.js (gravView) e tabGravacoes4 (ramo sem gravação
 * selecionada), hd4, rdKpisGrav, rdKpis, chapterRuler, gvAssistir, Fe e Z.
 *
 * Sem "Adicionar gravação" (gvAcoes) nesta etapa: o cadastro fica para depois.
 * Dados lidos só por src/servicos/gravacoes-servico.ts.
 * Classes (.h4x, .rd-kpi, .gv4, .gv-*, .ru4) vêm de css/style.css via estilos/global.css,
 * com cores por variáveis, o que já cobre o tema escuro e a grade responsiva.
 */

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { Gravacao } from '../../tipos/gravacao.ts';
import {
  contarProcedimentosDaGravacao,
  indicadoresGravacoes,
  listarGravacoes,
} from '../../servicos/gravacoes-servico.ts';
import CartaoGravacao from './CartaoGravacao.tsx';
import KpisGravacoes from './KpisGravacoes.tsx';
import {
  PARAM_FILTRO_GRAVACOES,
  gravacaoCombinaComFiltro,
  lerFiltroGravacoes,
} from './gravacoes-utilitarios.ts';
import type { FiltroGravacoes } from './gravacoes-utilitarios.ts';
import './gravacoes.css';

const NOMES_FILTRO: Record<Exclude<FiltroGravacoes, ''>, string> = {
  legenda: 'com legenda',
  capitulos: 'com capítulos mapeados',
  procedimentos: 'que geram procedimentos',
};

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

function Gravacoes() {
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [gravacoes, setGravacoes] = useState<Gravacao[]>([]);

  // O filtro vive na URL (?filtro=legenda|capitulos|procedimentos); valor desconhecido é ignorado.
  const [searchParams, setSearchParams] = useSearchParams();
  const filtro = lerFiltroGravacoes(searchParams.get(PARAM_FILTRO_GRAVACOES));
  const definirFiltro = (valor: FiltroGravacoes) => {
    setSearchParams(
      (atuais) => {
        const proximos = new URLSearchParams(atuais);
        if (valor) proximos.set(PARAM_FILTRO_GRAVACOES, valor);
        else proximos.delete(PARAM_FILTRO_GRAVACOES);
        return proximos;
      },
      { replace: true },
    );
  };

  const itens = useMemo(
    () =>
      gravacoes.map((g) => ({
        g,
        procedimentos: contarProcedimentosDaGravacao(g.id, undefined, gravacoes),
      })),
    [gravacoes],
  );
  const visiveis = itens.filter((i) => gravacaoCombinaComFiltro(i.g, i.procedimentos, filtro));
  const gravacoesPorFiltro = {
    legenda: itens.filter((i) => gravacaoCombinaComFiltro(i.g, i.procedimentos, 'legenda')).length,
    capitulos: itens.filter((i) => gravacaoCombinaComFiltro(i.g, i.procedimentos, 'capitulos'))
      .length,
    procedimentos: itens.filter((i) =>
      gravacaoCombinaComFiltro(i.g, i.procedimentos, 'procedimentos'),
    ).length,
  };

  useEffect(() => {
    let ativo = true;
    listarGravacoes()
      .then((lista) => {
        if (!ativo) return;
        setGravacoes(lista);
        setEstado('sucesso');
      })
      .catch((e: unknown) => {
        if (!ativo) return;
        setErro(e instanceof Error ? e.message : String(e));
        setEstado('erro');
      });
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section className="pg3 pg-gravacoes">
      <header className="h4x" role="region" aria-label="Cabeçalho de Gravações">
        <div>
          <div className="lbl3">Fontes</div>
          <h1>Gravações</h1>
          <p>
            As reuniões que originaram o Caderno. Cada capítulo leva ao minuto exato e ao
            procedimento correspondente.
          </p>
        </div>
      </header>

      {estado === 'carregando' && (
        <p className="cap3" role="status">
          Carregando gravações…
        </p>
      )}

      {estado === 'erro' && (
        <p className="empty4" role="alert">
          Não foi possível carregar as gravações. {erro}
        </p>
      )}

      {estado === 'sucesso' && (
        <>
          <KpisGravacoes
            indicadores={indicadoresGravacoes(gravacoes)}
            filtro={filtro}
            gravacoesPorFiltro={gravacoesPorFiltro}
            aoAlternar={(f) => definirFiltro(filtro === f ? '' : f)}
            aoLimpar={() => definirFiltro('')}
          />
          {filtro && (
            <div className="list-bar">
              <p role="status">
                {visiveis.length} de {gravacoes.length} gravações {NOMES_FILTRO[filtro]}
              </p>
              <button type="button" className="btn3" onClick={() => definirFiltro('')}>
                Limpar filtro
              </button>
            </div>
          )}
          {gravacoes.length === 0 ? (
            <p className="empty4">Nenhuma gravação cadastrada ainda.</p>
          ) : visiveis.length > 0 ? (
            <ul className="gv4" aria-label="Lista de gravações">
              {visiveis.map(({ g, procedimentos }) => (
                <CartaoGravacao key={g.id} gravacao={g} procedimentos={procedimentos} />
              ))}
            </ul>
          ) : (
            <p className="empty4">
              Nenhuma gravação {NOMES_FILTRO[filtro as Exclude<FiltroGravacoes, ''>]}.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default Gravacoes;
