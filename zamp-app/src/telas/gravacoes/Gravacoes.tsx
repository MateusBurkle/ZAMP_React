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

import { useEffect, useState } from 'react';
import type { Gravacao } from '../../tipos/gravacao.ts';
import {
  contarProcedimentosDaGravacao,
  indicadoresGravacoes,
  listarGravacoes,
} from '../../servicos/gravacoes-servico.ts';
import CartaoGravacao from './CartaoGravacao.tsx';
import KpisGravacoes from './KpisGravacoes.tsx';
import './gravacoes.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

function Gravacoes() {
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [gravacoes, setGravacoes] = useState<Gravacao[]>([]);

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
          <KpisGravacoes indicadores={indicadoresGravacoes(gravacoes)} />
          {gravacoes.length > 0 ? (
            <ul className="gv4" aria-label="Lista de gravações">
              {gravacoes.map((g) => (
                <CartaoGravacao
                  key={g.id}
                  gravacao={g}
                  procedimentos={contarProcedimentosDaGravacao(g.id, undefined, gravacoes)}
                />
              ))}
            </ul>
          ) : (
            <p className="empty4">Nenhuma gravação cadastrada ainda.</p>
          )}
        </>
      )}
    </section>
  );
}

export default Gravacoes;
