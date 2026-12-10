/**
 * Modal "Adicionar link" / "Editar link": título, tipo, URL (só https, sem usuário nem senha) e
 * data (DD/MM/AAAA). Valida ao salvar; "Salvar link" fica aria-disabled enquanto houver erro
 * visível, como nos diálogos da ficha. Sempre mostra o aviso "Não cole links com senha ou token."
 */

import { useId, useState } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import {
  adicionarEvidencia,
  atualizarEvidencia,
  ErroValidacaoEvidencia,
} from '../../servicos/entrega-servico.ts';
import {
  TIPOS_EVIDENCIA,
  type EntregaDaLoja,
  type ErrosEvidencia,
  type Evidencia,
} from '../../tipos/entrega.ts';
import { isoParaTexto, mascararData, textoParaIso } from '../../utilitarios/checklist-regras.ts';
import { LIMITE_TITULO_EVIDENCIA, validarEvidencia } from '../../utilitarios/entrega-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { idErroCampo } from '../ficha-loja/ficha-loja-utilitarios.ts';

export const AVISO_SENHA_TOKEN = 'Não cole links com senha ou token.';

type Campo = 'titulo' | 'tipo' | 'url' | 'data';

interface FormularioEvidenciaProps {
  lojaId: string;
  tituloLoja: string;
  /** Hoje (AAAA-MM-DD): data sugerida ao adicionar */
  hoje: string;
  /** Evidência em edição; sem ela, adiciona uma nova */
  evidencia?: Evidencia;
  onSalvo: (entrega: EntregaDaLoja) => void;
  onCancelar: () => void;
}

export function FormularioEvidencia({
  lojaId,
  tituloLoja,
  hoje,
  evidencia,
  onSalvo,
  onCancelar,
}: FormularioEvidenciaProps) {
  const base = useId();
  const editando = Boolean(evidencia);
  const [titulo, setTitulo] = useState(evidencia?.titulo ?? '');
  const [tipo, setTipo] = useState<string>(evidencia?.tipo ?? 'foto');
  const [url, setUrl] = useState(evidencia?.url ?? '');
  const [data, setData] = useState(isoParaTexto(evidencia?.data ?? hoje));
  const [erros, setErros] = useState<ErrosEvidencia>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const idCampo = (c: Campo) => `${base}-campo-${c}`;
  const comErro = (['titulo', 'tipo', 'url', 'data'] as const).filter((c) => erros[c]);
  const temErro = comErro.length > 0;
  const limpar = (c: Campo) => {
    setErros((a) => ({ ...a, [c]: undefined }));
    setErroGeral('');
  };

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || temErro) return;
    const iso = textoParaIso(data);
    const dados = { titulo, tipo: tipo as Evidencia['tipo'], url, data: iso ?? '' };
    const novos = validarEvidencia(dados);
    if (Object.keys(novos).length > 0) {
      setErros(novos);
      const primeiro = (['titulo', 'tipo', 'url', 'data'] as const).find((c) => novos[c]);
      if (primeiro) document.getElementById(idCampo(primeiro))?.focus();
      return;
    }
    setSalvando(true);
    try {
      onSalvo(
        evidencia
          ? await atualizarEvidencia(lojaId, evidencia.id, dados)
          : await adicionarEvidencia(lojaId, dados),
      );
    } catch (erro) {
      if (erro instanceof ErroValidacaoEvidencia) setErros(erro.campos);
      else setErroGeral('Não foi possível salvar o link. Tente novamente.');
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo={editando ? 'Editar link' : 'Adicionar link'}
      classe="ck-dialogo"
      subtitulo={`Entrega da loja · ${tituloLoja}`}
      focoInicial={`[id="${idCampo('titulo')}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <CampoFicha id={idCampo('titulo')} rotulo="Título" erro={erros.titulo}>
          {(attrs) => (
            <input
              {...attrs}
              className="ficha-controle"
              type="text"
              autoComplete="off"
              maxLength={LIMITE_TITULO_EVIDENCIA}
              value={titulo}
              disabled={salvando}
              onChange={(e) => {
                setTitulo(e.target.value);
                limpar('titulo');
              }}
            />
          )}
        </CampoFicha>
        <CampoFicha id={idCampo('tipo')} rotulo="Tipo" erro={erros.tipo}>
          {(attrs) => (
            <span className="ent-selecao">
              <select
                {...attrs}
                className="ficha-controle"
                value={tipo}
                disabled={salvando}
                onChange={(e) => {
                  setTipo(e.target.value);
                  limpar('tipo');
                }}
              >
                {TIPOS_EVIDENCIA.map(([v, rotulo]) => (
                  <option key={v} value={v}>
                    {rotulo}
                  </option>
                ))}
              </select>
              <span className="ent-selecao__seta" aria-hidden="true">
                <Icone name="chevron-down" tamanho={18} />
              </span>
            </span>
          )}
        </CampoFicha>
        <CampoFicha id={idCampo('url')} rotulo="URL (https)" erro={erros.url}>
          {(attrs) => (
            <input
              {...attrs}
              className="ficha-controle"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              disabled={salvando}
              onChange={(e) => {
                setUrl(e.target.value);
                limpar('url');
              }}
            />
          )}
        </CampoFicha>
        <CampoFicha id={idCampo('data')} rotulo="Data" erro={erros.data}>
          {(attrs) => (
            <span className="ck-campo-data">
              <input
                {...attrs}
                className="ficha-controle"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="DD/MM/AAAA"
                maxLength={10}
                value={data}
                disabled={salvando}
                onChange={(e) => {
                  setData(mascararData(e.target.value));
                  limpar('data');
                }}
              />
              <BotaoCalendario
                valor={data}
                onEscolher={(t) => {
                  setData(t);
                  limpar('data');
                }}
                disabled={salvando}
              />
            </span>
          )}
        </CampoFicha>

        <p className="ent-dica">
          <Icone name="info" tamanho={16} />
          <span>{AVISO_SENHA_TOKEN}</span>
        </p>

        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}

        <div className="ficha-dialogo__acoes">
          <button
            type="button"
            className="ficha-botao ficha-botao--secundario"
            disabled={salvando}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="ficha-botao ficha-botao--primario"
            disabled={salvando}
            aria-disabled={temErro ? true : undefined}
            aria-describedby={temErro ? idErroCampo(idCampo(comErro[0] ?? 'titulo')) : undefined}
          >
            {salvando ? 'Salvando…' : 'Salvar link'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}

export default FormularioEvidencia;
