/**
 * Validação da entrega por papel (nunca por nome de pessoa): papel e data obrigatórios. O botão
 * só é habilitado com a situação geral "Pronta para validar". Validada, os campos ficam somente
 * leitura. Se uma mudança derrubou a validação, avisa em texto.
 */

import { useId, useState } from 'react';
import BotaoCalendario from '../../componentes/BotaoCalendario.tsx';
import Icone from '../../componentes/Icone.tsx';
import { PAPEIS_VALIDACAO, type EntregaDaLoja } from '../../tipos/entrega.ts';
import {
  isoParaTexto,
  mascararData,
  textoParaIso,
  validarPrazoTexto,
} from '../../utilitarios/checklist-regras.ts';
import { calcularSituacao, ROTULO_SITUACAO_ENTREGA } from '../../utilitarios/entrega-regras.ts';
import CampoFicha from '../ficha-loja/CampoFicha.tsx';
import { CLASSE_SITUACAO_ENTREGA } from './entrega-utilitarios.ts';

interface CartaoValidacaoProps {
  entrega: EntregaDaLoja;
  /** Hoje (AAAA-MM-DD): data sugerida quando a entrega fica pronta */
  hoje: string;
  /** A validação caiu por causa de uma mudança na entrega */
  validacaoRemovida: boolean;
  onRegistrar: (papel: string, dataIso: string) => Promise<void>;
}

export function CartaoValidacao({
  entrega,
  hoje,
  validacaoRemovida,
  onRegistrar,
}: CartaoValidacaoProps) {
  const base = useId();
  const situacao = calcularSituacao(entrega);
  const validada = situacao === 'validada';
  const pronta = situacao === 'pronta';
  const [papelDigitado, setPapel] = useState('');
  const [dataDigitada, setData] = useState<string | null>(null);
  const [erros, setErros] = useState<{ papel?: string; data?: string }>({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const papel = validada ? (entrega.validacao?.papel ?? '') : papelDigitado;
  const data = validada
    ? isoParaTexto(entrega.validacao?.data)
    : (dataDigitada ?? (pronta ? isoParaTexto(hoje) : ''));

  const registrar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!pronta || salvando) return;
    const novos: { papel?: string; data?: string } = {};
    if (!papel) novos.papel = 'Selecione o papel de quem validou.';
    const iso = textoParaIso(data);
    if (!data.trim()) novos.data = 'Informe a data da validação.';
    else if (validarPrazoTexto(data) || !iso)
      novos.data = 'Informe uma data válida, no formato DD/MM/AAAA.';
    setErros(novos);
    if (novos.papel || novos.data || !iso) return;
    setSalvando(true);
    setErroGeral('');
    try {
      await onRegistrar(papel, iso);
    } catch {
      setErroGeral('Não foi possível registrar a validação. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const idPapel = `${base}-papel`;
  const idData = `${base}-data`;
  return (
    <section className="ficha-cartao" aria-labelledby="entrega-validacao-titulo">
      <div className="ficha-cartao__cab">
        <span className="ficha-icone ficha-tom--verde" aria-hidden="true">
          <Icone name="shield-check" tamanho={20} />
        </span>
        <h2 id="entrega-validacao-titulo" className="ficha-h2">
          Validação
        </h2>
      </div>
      <p className="ent-validacao__texto">
        Registre quem validou a entrega. O botão é habilitado só quando a situação geral for Pronta
        para validar.
      </p>
      {validacaoRemovida && (
        <p role="status" className="ent-aviso">
          <Icone name="alert" tamanho={16} />
          <span>
            A validação foi removida porque a entrega mudou. Valide de novo quando voltar a estar
            pronta.
          </span>
        </p>
      )}
      <form className="ficha-form ent-validacao__form" onSubmit={registrar} noValidate>
        <CampoFicha id={idPapel} rotulo="Papel de quem validou" erro={erros.papel}>
          {(attrs) => (
            <span className="ent-selecao">
              <select
                {...attrs}
                className="ficha-controle"
                value={papel}
                disabled={validada || salvando}
                onChange={(e) => {
                  setPapel(e.target.value);
                  setErros((a) => ({ ...a, papel: undefined }));
                }}
              >
                <option value="">Selecione o papel</option>
                {PAPEIS_VALIDACAO.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <span className="ent-selecao__seta" aria-hidden="true">
                <Icone name="chevron-down" tamanho={18} />
              </span>
            </span>
          )}
        </CampoFicha>
        <CampoFicha id={idData} rotulo="Data da validação" erro={erros.data}>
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
                disabled={validada || salvando}
                onChange={(e) => {
                  setData(mascararData(e.target.value));
                  setErros((a) => ({ ...a, data: undefined }));
                }}
              />
              <BotaoCalendario
                valor={data}
                onEscolher={(t) => {
                  setData(t);
                  setErros((a) => ({ ...a, data: undefined }));
                }}
                disabled={validada || salvando}
              />
            </span>
          )}
        </CampoFicha>
        <div className="ficha-campo">
          <span className="ficha-campo__rotulo">Situação</span>
          <span
            className={`ficha-status ficha-status--${CLASSE_SITUACAO_ENTREGA[situacao]} ent-chip-situacao`}
          >
            <i aria-hidden="true" />
            {ROTULO_SITUACAO_ENTREGA[situacao]}
          </span>
        </div>
        {erroGeral && (
          <p role="alert" className="ficha-campo__erro">
            {erroGeral}
          </p>
        )}
        <button
          type="submit"
          className="ficha-botao ficha-botao--primario ent-botao-validar"
          disabled={!pronta || salvando}
        >
          <Icone name="shield-check" tamanho={18} />
          {validada ? 'Validação registrada' : salvando ? 'Registrando…' : 'Registrar validação'}
        </button>
      </form>
      {situacao === 'em_andamento' && (
        <p className="ent-dica">
          <Icone name="info" tamanho={16} />
          <span>Habilita quando a situação geral estiver Pronta para validar.</span>
        </p>
      )}
      <div className="ent-papeis">
        <p className="ent-papeis__titulo">Papéis possíveis</p>
        <p className="ent-papeis__lista">{PAPEIS_VALIDACAO.join(' · ')}</p>
      </div>
    </section>
  );
}

export default CartaoValidacao;
