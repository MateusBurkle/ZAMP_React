/**
 * Diálogos da HORSE da loja: campos opcionais, buscar loja de referência, marcar como enviada
 * (com data) e reabrir. Todos usam a casca ModalFicha (foco inicial, Escape, fundo inerte e
 * retorno do foco ao botão que abriu).
 */

import { useId, useMemo, useState } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import {
  ErroValidacaoHorse,
  marcarComoEnviada,
  reabrirHorse,
} from '../../servicos/horse-servico.ts';
import {
  CAMPOS_OPCIONAIS_HORSE,
  ErroValidacaoLoja,
  atualizarCamposOpcionais,
  type CampoOpcionalHorse,
} from '../../servicos/lojas-servico.ts';
import type { RegistroHorse } from '../../tipos/horse.ts';
import type { Loja } from '../../tipos/loja.ts';
import {
  isoParaTexto,
  mascararData,
  textoParaIso,
  validarPrazoTexto,
} from '../../utilitarios/checklist-regras.ts';
import { buscarLojasDeReferencia, rotuloDaLoja } from '../../utilitarios/horse-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import ModalFicha from '../ficha-loja/ModalFicha.tsx';
import { idErroCampo } from '../ficha-loja/ficha-loja-utilitarios.ts';
import { ID_ACAO_PRINCIPAL } from './PartesHorse.tsx';

const focoAcaoPrincipal = () =>
  document.getElementById(ID_ACAO_PRINCIPAL) ?? document.querySelector<HTMLElement>('.hs-tela h1');

const ROTULOS_OPCIONAIS: Record<CampoOpcionalHorse, string> = {
  razao_social: 'Razão social',
  nome_fantasia: 'Nome fantasia',
  cnpj: 'CNPJ',
  inscricao_estadual: 'Inscrição estadual',
  divisao: 'Divisão da loja',
};

function Acoes({
  rotuloConfirmar,
  rotuloOcupado,
  salvando,
  desabilitarConfirmar,
  onCancelar,
  descricaoErro,
}: {
  rotuloConfirmar: string;
  rotuloOcupado: string;
  salvando: boolean;
  desabilitarConfirmar?: boolean;
  onCancelar: () => void;
  descricaoErro?: string;
}) {
  return (
    <div className="ficha-dialogo__acoes">
      <button
        type="button"
        className="ficha-botao ficha-botao--secundario hs-botao-neutro"
        disabled={salvando}
        onClick={onCancelar}
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="ficha-botao ficha-botao--primario"
        disabled={salvando || desabilitarConfirmar}
        aria-describedby={descricaoErro}
      >
        {salvando ? rotuloOcupado : rotuloConfirmar}
      </button>
    </div>
  );
}

/* ---------- campos opcionais ---------- */

interface OpcionaisProps {
  loja: Loja;
  onSalvo: (loja: Loja) => void;
  onCancelar: () => void;
}

export function DialogoOpcionais({ loja, onSalvo, onCancelar }: OpcionaisProps) {
  const base = useId();
  const [campos, setCampos] = useState<Record<CampoOpcionalHorse, string>>(
    () =>
      Object.fromEntries(CAMPOS_OPCIONAIS_HORSE.map((c) => [c, loja[c] ?? ''])) as Record<
        CampoOpcionalHorse,
        string
      >,
  );
  const [erros, setErros] = useState<Partial<Record<CampoOpcionalHorse, string>>>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const idCampo = (c: CampoOpcionalHorse) => `${base}-${c}`;
  const primeiroErro = CAMPOS_OPCIONAIS_HORSE.find((c) => erros[c]);

  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErroGeral('');
    try {
      onSalvo(await atualizarCamposOpcionais(loja.id, campos));
    } catch (erro) {
      if (erro instanceof ErroValidacaoLoja) {
        const novos: Partial<Record<CampoOpcionalHorse, string>> = {};
        for (const c of CAMPOS_OPCIONAIS_HORSE) if (erro.campos[c]) novos[c] = erro.campos[c];
        setErros(novos);
        const primeiro = CAMPOS_OPCIONAIS_HORSE.find((c) => novos[c]);
        if (primeiro) document.getElementById(idCampo(primeiro))?.focus();
      } else {
        setErroGeral('Não foi possível salvar os campos opcionais. Tente novamente.');
      }
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Editar campos opcionais"
      subtitulo="Preencha os dados disponíveis. Eles não bloqueiam o envio da HORSE."
      classe="hs-dialogo"
      focoInicial={`[id="${idCampo('razao_social')}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={salvar} noValidate>
        <div className="ficha-form__grade">
          {CAMPOS_OPCIONAIS_HORSE.map((c) => (
            <CampoFicha key={c} id={idCampo(c)} rotulo={ROTULOS_OPCIONAIS[c]} erro={erros[c]}>
              {(attrs) => (
                <input
                  {...attrs}
                  className="ficha-controle"
                  type="text"
                  autoComplete="off"
                  inputMode={c === 'cnpj' ? 'numeric' : undefined}
                  placeholder="Não informado"
                  value={campos[c]}
                  disabled={salvando}
                  onChange={(e) => {
                    setCampos((a) => ({ ...a, [c]: e.target.value }));
                    setErros((a) => ({ ...a, [c]: undefined }));
                    setErroGeral('');
                  }}
                />
              )}
            </CampoFicha>
          ))}
        </div>
        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}
        <Acoes
          rotuloConfirmar="Salvar opcionais"
          rotuloOcupado="Salvando…"
          salvando={salvando}
          onCancelar={onCancelar}
          descricaoErro={primeiroErro ? idErroCampo(idCampo(primeiroErro)) : undefined}
        />
      </form>
    </ModalFicha>
  );
}

/* ---------- loja de referência ---------- */

interface ReferenciaProps {
  lojaId: string;
  lojas: readonly Loja[];
  atualId?: string;
  salvar: (referenciaId: string) => Promise<void>;
  onCancelar: () => void;
}

export function DialogoReferencia({ lojaId, lojas, atualId, salvar, onCancelar }: ReferenciaProps) {
  const base = useId();
  const [busca, setBusca] = useState('');
  const [escolhida, setEscolhida] = useState(atualId ?? '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const resultados = useMemo(
    () => buscarLojasDeReferencia(lojas, lojaId, busca),
    [lojas, lojaId, busca],
  );
  const idBusca = `${base}-busca`;

  const confirmar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando || !escolhida) return;
    setSalvando(true);
    setErro('');
    try {
      await salvar(escolhida);
    } catch {
      setErro('Não foi possível salvar a loja de referência. Tente novamente.');
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Buscar loja de referência"
      subtitulo="Selecione uma loja do Mapa pelo BK number ou nome."
      classe="hs-dialogo"
      focoInicial={`[id="${idBusca}"]`}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={confirmar} noValidate>
        <CampoFicha id={idBusca} rotulo="Buscar lojas">
          {(attrs) => (
            <span className="hs-busca">
              <span className="hs-busca__icone" aria-hidden="true">
                <Icone name="search" tamanho={18} />
              </span>
              <input
                {...attrs}
                className="ficha-controle hs-busca__campo"
                type="text"
                autoComplete="off"
                value={busca}
                disabled={salvando}
                onChange={(e) => setBusca(e.target.value)}
              />
            </span>
          )}
        </CampoFicha>
        <p role="status" className="somente-leitor">
          {resultados.length === 1 ? '1 loja encontrada' : `${resultados.length} lojas encontradas`}
        </p>
        {resultados.length === 0 ? (
          <p className="hs-texto hs-texto--suave">Nenhuma loja encontrada para essa busca.</p>
        ) : (
          <div role="radiogroup" aria-label="Lojas do Mapa" className="hs-resultados">
            {resultados.map((l) => (
              <label
                key={l.id}
                className={`hs-resultado${escolhida === l.id ? ' hs-resultado--ativo' : ''}`}
              >
                <input
                  type="radio"
                  name={`${base}-loja`}
                  className="hs-radio"
                  value={l.id}
                  checked={escolhida === l.id}
                  disabled={salvando}
                  onChange={() => setEscolhida(l.id)}
                />
                <span className="hs-resultado__texto">
                  <span className="hs-resultado__nome">{rotuloDaLoja(l)}</span>
                  <span className="hs-resultado__apoio">
                    {[l.cidade, l.uf].filter(Boolean).join(' / ')}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
        {erro && (
          <p role="alert" className="ficha-campo__erro">
            {erro}
          </p>
        )}
        <Acoes
          rotuloConfirmar="Usar esta loja"
          rotuloOcupado="Salvando…"
          salvando={salvando}
          desabilitarConfirmar={!escolhida}
          onCancelar={onCancelar}
        />
      </form>
    </ModalFicha>
  );
}

/* ---------- marcar como enviada ---------- */

interface EnviadaProps {
  lojaId: string;
  destino: string;
  hoje: string;
  onSalvo: (registro: RegistroHorse) => void;
  onCancelar: () => void;
}

export function DialogoEnviada({ lojaId, destino, hoje, onSalvo, onCancelar }: EnviadaProps) {
  const base = useId();
  const [data, setData] = useState(isoParaTexto(hoje));
  const [erro, setErro] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const idData = `${base}-data`;

  const confirmar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando) return;
    const iso = textoParaIso(data);
    if (!data.trim()) {
      setErro('Informe a data de envio.');
      return;
    }
    if (validarPrazoTexto(data) || !iso) {
      setErro('Informe uma data válida, no formato DD/MM/AAAA.');
      return;
    }
    setSalvando(true);
    setErroGeral('');
    try {
      onSalvo(await marcarComoEnviada(lojaId, iso, hoje));
    } catch (e) {
      if (e instanceof ErroValidacaoHorse) setErro(e.mensagem);
      else setErroGeral('Não foi possível registrar o envio. Tente novamente.');
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Marcar como enviada"
      subtitulo={`Informe a data em que a HORSE foi enviada${destino ? ` à ${destino}` : ''}.`}
      classe="hs-dialogo hs-dialogo--estreito"
      focoInicial={`[id="${idData}"]`}
      focoAlternativo={focoAcaoPrincipal}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={confirmar} noValidate>
        <CampoFicha
          id={idData}
          rotulo="Data de envio"
          erro={erro}
          ajuda="O registro da data é manual."
        >
          {(attrs) => (
            <span className="ck-campo-data hs-campo-data">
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
                  setErro('');
                }}
              />
              <BotaoCalendario
                valor={data}
                onEscolher={(t) => {
                  setData(t);
                  setErro('');
                }}
                disabled={salvando}
              />
            </span>
          )}
        </CampoFicha>
        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}
        <Acoes
          rotuloConfirmar="Confirmar envio"
          rotuloOcupado="Registrando…"
          salvando={salvando}
          onCancelar={onCancelar}
        />
      </form>
    </ModalFicha>
  );
}

/* ---------- reabrir ---------- */

interface ReabrirProps {
  lojaId: string;
  onReaberta: (registro: RegistroHorse) => void;
  onCancelar: () => void;
}

export function DialogoReabrir({ lojaId, onReaberta, onCancelar }: ReabrirProps) {
  const base = useId();
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const confirmar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErro('');
    try {
      onReaberta(await reabrirHorse(lojaId));
    } catch {
      setErro('Não foi possível reabrir a HORSE. Tente novamente.');
      setSalvando(false);
    }
  };

  return (
    <ModalFicha
      idTitulo={`${base}-titulo`}
      titulo="Reabrir HORSE"
      subtitulo="Remove a marcação de envio e mantém as conferências registradas."
      classe="hs-dialogo hs-dialogo--estreito"
      focoInicial={`[data-foco-inicial]`}
      focoAlternativo={focoAcaoPrincipal}
      ocupado={salvando}
      onFechar={onCancelar}
    >
      <form className="ficha-form" onSubmit={confirmar} noValidate>
        <p className="hs-texto">A situação será recalculada com os dados atuais.</p>
        {erro && (
          <p role="alert" className="ficha-campo__erro">
            {erro}
          </p>
        )}
        <div className="ficha-dialogo__acoes">
          <button
            type="button"
            data-foco-inicial
            className="ficha-botao ficha-botao--secundario hs-botao-neutro"
            disabled={salvando}
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button type="submit" className="ficha-botao ficha-botao--primario" disabled={salvando}>
            {salvando ? 'Reabrindo…' : 'Reabrir'}
          </button>
        </div>
      </form>
    </ModalFicha>
  );
}
