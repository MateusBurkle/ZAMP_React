/**
 * Evidências da entrega: só links (título, tipo, URL e data), com adicionar, editar e remover.
 * O aviso "Não cole links com senha ou token" fica sempre visível. Sem links, estado vazio.
 */

import Icone, { type NomeIcone } from '../../componentes/Icone.tsx';
import { TIPOS_EVIDENCIA, type Evidencia, type TipoEvidencia } from '../../tipos/entrega.ts';
import { isoParaTexto } from '../../utilitarios/checklist-regras.ts';
import { AVISO_LINKS } from '../../utilitarios/entrega-regras.ts';
import CartaoFicha from '../ficha-loja/CartaoFicha.tsx';

const ROTULO_TIPO = Object.fromEntries(TIPOS_EVIDENCIA) as Record<TipoEvidencia, string>;
const ICONE_TIPO: Record<TipoEvidencia, NomeIcone> = {
  foto: 'image',
  termo: 'file',
  relatorio_testes: 'flask',
  outro: 'link',
};

interface CartaoEvidenciasProps {
  evidencias: readonly Evidencia[];
  onAdicionar: () => void;
  onEditar: (evidencia: Evidencia) => void;
  onRemover: (evidencia: Evidencia) => void;
}

export function CartaoEvidencias({
  evidencias,
  onAdicionar,
  onEditar,
  onRemover,
}: CartaoEvidenciasProps) {
  return (
    <CartaoFicha
      id="entrega-evidencias"
      icone="link"
      tom="azul"
      titulo="Evidências"
      acao={
        <button type="button" className="ficha-botao ficha-botao--secundario" onClick={onAdicionar}>
          <Icone name="plus" tamanho={18} />
          Adicionar link
        </button>
      }
    >
      <p className="ent-aviso">
        <Icone name="alert" tamanho={16} />
        <span>{AVISO_LINKS}</span>
      </p>
      {evidencias.length === 0 ? (
        <div className="ent-vazio">
          <span className="ficha-icone ficha-tom--azul" aria-hidden="true">
            <Icone name="link" tamanho={20} />
          </span>
          <p className="ficha-vazio__titulo">Nenhuma evidência registrada</p>
          <p className="ficha-vazio__texto">
            Adicione links de fotos, termos ou relatórios de testes da entrega.
          </p>
          <button type="button" className="ficha-botao ficha-botao--primario" onClick={onAdicionar}>
            <Icone name="plus" tamanho={18} />
            Adicionar link
          </button>
        </div>
      ) : (
        <table className="ent-tabela ent-tabela--evidencias">
          <caption className="somente-leitor">Links de evidência da entrega</caption>
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Tipo</th>
              <th scope="col">Data</th>
              <th scope="col" className="ent-col-acoes">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {evidencias.map((e) => (
              <tr key={e.id}>
                <th scope="row" className="ent-col-titulo">
                  <span className="ent-evidencia__titulo">{e.titulo}</span>
                  <a
                    className="ent-evidencia__link"
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir link de ${e.titulo} em nova aba`}
                  >
                    {e.url}
                  </a>
                </th>
                <td>
                  <span className="ent-tipo">
                    <Icone name={ICONE_TIPO[e.tipo]} tamanho={16} />
                    {ROTULO_TIPO[e.tipo]}
                  </span>
                </td>
                <td className="ent-col-data">{isoParaTexto(e.data)}</td>
                <td className="ent-col-acoes">
                  <span className="ent-acoes">
                    <button
                      type="button"
                      className="ficha-botao-icone ent-botao-acao"
                      aria-label={`Editar link ${e.titulo}`}
                      onClick={() => onEditar(e)}
                    >
                      <Icone name="pencil" tamanho={18} />
                    </button>
                    <button
                      type="button"
                      className="ficha-botao-icone ficha-botao-icone--perigo ent-botao-acao"
                      aria-label={`Remover link ${e.titulo}`}
                      onClick={() => onRemover(e)}
                    >
                      <Icone name="trash" tamanho={18} />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </CartaoFicha>
  );
}

export default CartaoEvidencias;
