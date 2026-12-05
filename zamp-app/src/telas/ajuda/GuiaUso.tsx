/**
 * Tela: Guia de uso
 * Rota: /ajuda
 * Referência: telas_zamp/13-guia-de-uso (ajudaView).
 *
 * Cabeçalho, busca em tempo real, índice de assuntos (rolagem suave), seções numeradas
 * com passos, dicas e botão "Ir para …", e estado vazio. O botão "Fazer o passeio rápido"
 * abre o passeio, hospedado no LayoutPrincipal (ele troca de rota a cada passo).
 *
 * As classes (.gd-*, .h4x, .tb4, .se4, .chip3, .btn3, .empty4) vêm de css/style.css,
 * importado por src/estilos/global.css.
 */

import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { usePasseio } from '../../app/passeio-contexto.ts';
import Icone from '../../componentes/Icone.tsx';
import TextoComNegrito from '../../componentes/TextoComNegrito.tsx';
import { filtrarSecoesGuia, listarSecoesGuia } from '../../servicos/guia-servico.ts';
import type { SecaoGuia } from '../../tipos/guia.ts';
import './GuiaUso.css';

type EstadoCarga = 'carregando' | 'sucesso' | 'erro';

/** Rola até a seção (suave, salvo se o usuário pediu menos movimento) e leva o foco para ela. */
function irParaSecao(id: string) {
  const alvo = document.getElementById(`gd-${id}`);
  if (!alvo) return;
  const reduzir =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  alvo.scrollIntoView?.({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
  alvo.focus({ preventScroll: true });
}

function GuiaUso() {
  const [estado, setEstado] = useState<EstadoCarga>('carregando');
  const [erro, setErro] = useState('');
  const [secoes, setSecoes] = useState<SecaoGuia[]>([]);
  const [termo, setTermo] = useState('');
  const { abrirPasseio } = usePasseio();

  useEffect(() => {
    let ativo = true;
    listarSecoesGuia()
      .then((lista) => {
        if (!ativo) return;
        setSecoes(lista);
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

  if (estado === 'carregando') {
    return (
      <section className="pg3">
        <p className="cap3" role="status">
          Carregando o guia…
        </p>
      </section>
    );
  }

  if (estado === 'erro') {
    return (
      <section className="pg3">
        <p className="empty4" role="alert">
          Não foi possível carregar o guia. {erro}
        </p>
      </section>
    );
  }

  const lista = filtrarSecoesGuia(secoes, termo);

  const aoClicarNoAssunto = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    irParaSecao(id);
  };

  return (
    <section className="pg3">
      <header className="h4x" role="region" aria-label="Cabeçalho do Guia de uso">
        <div>
          <div className="lbl3">Guia de uso</div>
          <h1>Como usar a ferramenta</h1>
          <p>Cada área explicada passo a passo. Escolha um assunto ou pesquise.</p>
        </div>
        <div className="h4x-r">
          <button type="button" className="btn3 pri sm" onClick={abrirPasseio}>
            <Icone name="play" className="i3" />
            Fazer o passeio rápido
          </button>
        </div>
      </header>

      <div className="gd-wrap">
        <div className="tb4">
          <div className="se4">
            <Icone name="search" className="i3" />
            <input
              id="gd-q"
              type="search"
              placeholder="Pesquisar no guia (ex.: cartão, loja, rascunho)"
              aria-label="Pesquisar no guia"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
            />
          </div>
        </div>

        <nav className="gd-idx" aria-label="Assuntos do guia">
          {secoes.map((s) => (
            <a
              key={s.id}
              className="chip3"
              href={`#gd-${s.id}`}
              onClick={(e) => aoClicarNoAssunto(e, s.id)}
            >
              <Icone name={s.icone} className="i3" />
              {s.titulo}
            </a>
          ))}
        </nav>

        {lista.length > 0 ? (
          lista.map((s) => (
            <section
              key={s.id}
              className="gd-sec"
              id={`gd-${s.id}`}
              aria-labelledby={`gd-h-${s.id}`}
              tabIndex={-1}
            >
              <header role="presentation">
                <span className="gd-n">{secoes.indexOf(s) + 1}</span>
                <div>
                  <h2 id={`gd-h-${s.id}`}>{s.titulo}</h2>
                  <p className="cap3">{s.resumo}</p>
                </div>
              </header>
              <ol className="gd-ol">
                {s.passos.map((p, i) => (
                  <li key={i}>
                    <TextoComNegrito trechos={p} />
                  </li>
                ))}
              </ol>
              {s.dicas.length > 0 && (
                <div className="gd-dica">
                  <b>Dicas</b>
                  <ul>
                    {s.dicas.map((d, i) => (
                      <li key={i}>
                        <TextoComNegrito trechos={d} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {s.destino && (
                <Link className="btn3 sm gd-go" to={s.destino.rota}>
                  <Icone name="arrow-right" className="i3" />
                  {s.destino.rotulo}
                </Link>
              )}
            </section>
          ))
        ) : (
          <p className="empty4" role="status">
            Nada encontrado para “{termo}”. Tente outra palavra.
          </p>
        )}
      </div>
    </section>
  );
}

export default GuiaUso;
