/**
 * Componente FormularioPendencia: Diálogo para criar/editar uma pendência
 *
 * Funcionalidade:
 * - Campos: título, categoria, prazo, crítica (checkbox)
 * - Validação em tempo real (limpeza de erros)
 * - Contador de caracteres para título
 * - Modal com bloqueio de fundo
 * - Botões: Salvar, Cancelar
 */

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Icone from '../../componentes/Icone.tsx';
import type { CategoriaPendencia, PendenciaImplantacao } from '../../tipos/loja.ts';
import { CATEGORIAS_PENDENCIA } from '../../tipos/loja.ts';
import {
  criarPendencia,
  atualizarPendencia,
  validarPendencia,
  LIMITES_PENDENCIA,
  type ErrosValidacaoPendencia,
} from '../../servicos/lojas-servico.ts';
import { useBloqueioDeFundo } from '../../utilitarios/usar-bloqueio-de-fundo.ts';
import './formulario-pendencia.css';

interface FormularioPendenciaProps {
  lojaId: string;
  pendencia?: PendenciaImplantacao;
  categoriaDefault?: CategoriaPendencia;
  onSalvar?: () => void;
  onCancelar?: () => void;
}

export function FormularioPendencia({
  lojaId,
  pendencia,
  categoriaDefault,
  onSalvar,
  onCancelar,
}: FormularioPendenciaProps) {
  const modo = pendencia ? 'editar' : 'criar';
  const [titulo, setTitulo] = useState(pendencia?.titulo || '');
  const [categoria, setCategoria] = useState<CategoriaPendencia>(
    pendencia?.categoria || categoriaDefault || 'documentacao',
  );
  const [prazo, setPrazo] = useState(pendencia?.prazo || '');
  const [critica, setCritica] = useState(pendencia?.critica || false);
  const [erros, setErros] = useState<ErrosValidacaoPendencia>({});
  const [salvando, setSalvando] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useBloqueioDeFundo(dialogRef);

  // Foco no primeiro campo ao abrir; ao fechar, volta ao botão que abriu o diálogo.
  const origemRef = useRef<Element | null>(document.activeElement);
  useEffect(() => {
    const origem = origemRef.current;
    dialogRef.current?.querySelector<HTMLElement>('#fp-titulo')?.focus();
    return () => {
      if (origem instanceof HTMLElement && origem.isConnected) origem.focus();
    };
  }, []);

  // Valida ao digitar no título
  const aoAlterarTitulo = (valor: string) => {
    setTitulo(valor);
    if (erros.titulo) {
      setErros((prev) => ({ ...prev, titulo: undefined }));
    }
  };

  // Valida ao selecionar categoria
  const aoAlterarCategoria = (valor: string) => {
    setCategoria(valor as CategoriaPendencia);
    if (erros.categoria) {
      setErros((prev) => ({ ...prev, categoria: undefined }));
    }
  };

  // Valida ao selecionar prazo
  const aoAlterarPrazo = (valor: string) => {
    setPrazo(valor);
    if (erros.prazo) {
      setErros((prev) => ({ ...prev, prazo: undefined }));
    }
  };

  const aoSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);

    try {
      const dados = {
        titulo: titulo.trim(),
        categoria,
        prazo: prazo || null,
        critica,
        concluida: pendencia?.concluida ?? false,
      };

      const errosValidacao = validarPendencia({
        ...dados,
        loja_id: lojaId,
      });

      if (Object.keys(errosValidacao).length > 0) {
        setErros(errosValidacao);
        setSalvando(false);
        return;
      }

      if (modo === 'criar') {
        await criarPendencia(lojaId, dados);
      } else if (pendencia) {
        await atualizarPendencia(pendencia.id, dados);
      }

      onSalvar?.();
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao salvar pendência';
      setErros({ ...erros, titulo: mensagem });
      setSalvando(false);
    }
  };

  const aoFechar = () => {
    if (!salvando) {
      onCancelar?.();
    }
  };

  // Fecha ao pressionar Escape
  useEffect(() => {
    const aoTecla = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !salvando) {
        onCancelar?.();
      }
    };
    document.addEventListener('keydown', aoTecla);
    return () => document.removeEventListener('keydown', aoTecla);
  }, [salvando, onCancelar]);

  return createPortal(
    <div className="formulario-pendencia-backdrop" onClick={aoFechar}>
      <div
        ref={dialogRef}
        className="formulario-pendencia-dialogo"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fp-titulo-dialogo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="formulario-pendencia__header">
          <h2 id="fp-titulo-dialogo" className="formulario-pendencia__titulo">
            {modo === 'criar' ? 'Criar pendência' : 'Editar pendência'}
          </h2>
          <button
            type="button"
            className="formulario-pendencia__fechar"
            onClick={aoFechar}
            disabled={salvando}
            aria-label="Fechar diálogo"
          >
            ×
          </button>
        </div>

        <form onSubmit={aoSalvar} className="formulario-pendencia__form">
          {/* Título */}
          <div className="formulario-pendencia__campo">
            <label htmlFor="fp-titulo" className="formulario-pendencia__label">
              Título <span className="formulario-pendencia__obrigatorio">*</span>
            </label>
            <div className="formulario-pendencia__campo-input-wrapper">
              <input
                id="fp-titulo"
                type="text"
                className={`formulario-pendencia__input ${erros.titulo ? 'erro' : ''}`}
                value={titulo}
                onChange={(e) => aoAlterarTitulo(e.target.value)}
                placeholder="Digite o título da pendência"
                maxLength={LIMITES_PENDENCIA.titulo}
                disabled={salvando}
              />
              <span className="formulario-pendencia__contador">
                {titulo.length}/{LIMITES_PENDENCIA.titulo}
              </span>
            </div>
            {erros.titulo && (
              <p className="formulario-pendencia__erro">
                <Icone name="alert" /> {erros.titulo}
              </p>
            )}
          </div>

          {/* Categoria */}
          <div className="formulario-pendencia__campo">
            <label htmlFor="fp-categoria" className="formulario-pendencia__label">
              Categoria <span className="formulario-pendencia__obrigatorio">*</span>
            </label>
            <select
              id="fp-categoria"
              className={`formulario-pendencia__select ${erros.categoria ? 'erro' : ''}`}
              value={categoria}
              onChange={(e) => aoAlterarCategoria(e.target.value)}
              disabled={salvando}
            >
              {CATEGORIAS_PENDENCIA.map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
            {erros.categoria && (
              <p className="formulario-pendencia__erro">
                <Icone name="alert" /> {erros.categoria}
              </p>
            )}
          </div>

          {/* Prazo */}
          <div className="formulario-pendencia__campo">
            <label htmlFor="fp-prazo" className="formulario-pendencia__label">
              Prazo (opcional)
            </label>
            <input
              id="fp-prazo"
              type="date"
              className={`formulario-pendencia__input ${erros.prazo ? 'erro' : ''}`}
              value={prazo}
              onChange={(e) => aoAlterarPrazo(e.target.value)}
              disabled={salvando}
            />
            {erros.prazo && (
              <p className="formulario-pendencia__erro">
                <Icone name="alert" /> {erros.prazo}
              </p>
            )}
          </div>

          {/* Crítica */}
          <div className="formulario-pendencia__campo-checkbox">
            <label className="formulario-pendencia__checkbox-label">
              <input
                type="checkbox"
                className="formulario-pendencia__checkbox"
                checked={critica}
                onChange={(e) => setCritica(e.target.checked)}
                disabled={salvando}
              />
              <span>Esta pendência é crítica</span>
            </label>
          </div>

          {/* Botões */}
          <div className="formulario-pendencia__acoes">
            <button
              type="button"
              className="formulario-pendencia__btn formulario-pendencia__btn-cancelar"
              onClick={aoFechar}
              disabled={salvando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="formulario-pendencia__btn formulario-pendencia__btn-salvar"
              disabled={salvando}
            >
              {salvando ? <>⟳ Salvando…</> : <>Salvar</>}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default FormularioPendencia;
