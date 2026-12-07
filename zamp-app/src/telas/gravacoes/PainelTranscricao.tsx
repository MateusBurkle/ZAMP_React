/**
 * Painel de transcrição com pesquisa do detalhe da gravação.
 * Referência: gvTrPainel e gvTrLinhas (referencia/compartilhado.js), com J para a normalização.
 *
 * Só aparece se a gravação tiver transcript. A pesquisa ignora acentos e maiúsculas e só
 * filtra a partir de 2 caracteres; o termo vale só na tela (não vai para a URL).
 * Classes (.gv-trp, .gv-trq, .gv-trl, .gv-trf, .ia-in, .cap3, .mono3, .lnk4) vêm de css/style.css.
 *
 * Diferenças do protótipo, só de acessibilidade e robustez:
 * - a região role=status fica sempre no DOM (vazia sem pesquisa), para o leitor de tela anunciar
 *   a contagem quando ela aparece;
 * - a lista completa (.gv-trf) tem rolagem própria, então recebe foco por teclado e um rótulo;
 * - o destaque mapeia a posição no texto normalizado de volta ao texto original caractere a
 *   caractere, em vez de reaproveitar o índice do texto normalizado.
 */

import { useId, useState, type ReactNode } from 'react';
import type { Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo, linhasTranscricao } from '../../servicos/gravacoes-servico.ts';
import { normalize } from '../../utilitarios/busca-global.ts';

/** Máximo de trechos mostrados com pesquisa (como no protótipo). */
export const LIMITE_TRECHOS = 60;
/** Máximo de falas mostradas sem pesquisa (como no protótipo). */
export const LIMITE_FALAS = 400;
/** Tamanho mínimo do termo para filtrar. */
const MINIMO_TERMO = 2;

/** Normaliza um caractere como J (sem acento, minúsculo), sem o trim. */
function normalizarCaractere(c: string): string {
  return c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Destaca a primeira ocorrência do termo normalizado em `texto` com <mark>.
 * Monta o texto normalizado caractere a caractere guardando a posição original de cada pedaço.
 */
function destacar(texto: string, termo: string): ReactNode {
  if (!termo) return texto;
  let normalizado = '';
  // Para cada caractere do texto normalizado: início e fim do caractere original de onde veio.
  const inicios: number[] = [];
  const fins: number[] = [];
  let i = 0;
  for (const c of texto) {
    const n = normalizarCaractere(c);
    for (let k = 0; k < n.length; k++) {
      inicios.push(i);
      fins.push(i + c.length);
    }
    normalizado += n;
    i += c.length;
  }
  const pos = normalizado.indexOf(termo);
  if (pos < 0) return texto;
  const inicio = inicios[pos] ?? 0;
  const fim = fins[pos + termo.length - 1] ?? texto.length;
  return (
    <>
      {texto.slice(0, inicio)}
      <mark>{texto.slice(inicio, fim)}</mark>
      {texto.slice(fim)}
    </>
  );
}

interface Props {
  gravacao: Pick<Gravacao, 'transcript' | 'url'>;
}

function PainelTranscricao({ gravacao }: Props) {
  const [termo, setTermo] = useState('');
  const [aberto, setAberto] = useState(false);
  const idCampo = useId();

  if (!gravacao.transcript) return null;

  const linhas = linhasTranscricao(gravacao);
  const q = normalize(termo);
  const pesquisando = q.length >= MINIMO_TERMO;
  const trechos = pesquisando ? linhas.filter((l) => normalize(l.texto).includes(q)) : [];
  const visiveis = trechos.slice(0, LIMITE_TRECHOS);

  return (
    <details className="gv-trp" open={aberto} onToggle={(e) => setAberto(e.currentTarget.open)}>
      <summary>Transcrição · {linhas.length} falas</summary>
      <div className="gv-trq">
        <input
          id={idCampo}
          className="ia-in"
          type="search"
          placeholder="Pesquisar na transcrição (ex.: ID CTF)"
          aria-label="Pesquisar na transcrição"
          value={termo}
          onChange={(e) => {
            setTermo(e.target.value);
            setAberto(true);
          }}
        />
      </div>
      <div role="status">
        {pesquisando && (
          <p className="cap3">
            {trechos.length} {trechos.length === 1 ? 'trecho' : 'trechos'}
            {trechos.length > LIMITE_TRECHOS ? ` (mostrando ${LIMITE_TRECHOS})` : ''}
          </p>
        )}
      </div>
      {pesquisando ? (
        visiveis.length > 0 && (
          <ul className="gv-trl" aria-label="Trechos encontrados na transcrição">
            {visiveis.map((l, i) => {
              const tempo = formatarTempo(l.segundos ?? 0);
              return (
                <li key={i}>
                  <span className="mono3">{tempo}</span>
                  <span>{destacar(l.texto, q)}</span>
                  {gravacao.url && (
                    <a
                      className="lnk4"
                      href={gravacao.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Abrir o vídeo (vá até {tempo})
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )
      ) : (
        // Rolagem própria (max-height em .gv-trf): focável para rolar pelo teclado.
        <div className="gv-trf" role="region" aria-label="Falas da transcrição" tabIndex={0}>
          {linhas.slice(0, LIMITE_FALAS).map((l, i) => (
            <p key={i}>
              <span className="mono3">{formatarTempo(l.segundos ?? 0)}</span> {l.texto}
            </p>
          ))}
          {linhas.length > LIMITE_FALAS && (
            <p className="cap3">
              Mostrando as primeiras {LIMITE_FALAS} falas. Use a pesquisa para achar o resto.
            </p>
          )}
        </div>
      )}
    </details>
  );
}

export default PainelTranscricao;
