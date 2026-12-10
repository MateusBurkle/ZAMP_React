/**
 * Tela: Entrega da loja
 * Rota: /lojas/:id/entrega (sem item no menu; aberta pelo cartão "Entrega da loja" da ficha).
 * Referência: Figma aprovado em 10/12/2026, página "5.9 Entrega da loja" (só desktop 1440,
 * claro e escuro).
 *
 * Três blocos: Evidências (só links https), Checklist dos parceiros (catálogo fixo da Agenda) e
 * Validação por papel. A situação geral é calculada: Em andamento, Pronta para validar ou
 * Validada; se algo mudar depois de validada, a validação cai (regra no serviço de entrega).
 * Estados: preenchido, vazio, carregando e erro ("Loja não encontrada").
 */

import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import {
  atualizarSituacaoParceiro,
  obterEntregaDaLoja,
  registrarValidacao,
} from '../../servicos/entrega-servico.ts';
import { obterLoja } from '../../servicos/lojas-servico.ts';
import type {
  EntregaDaLoja,
  Evidencia,
  ParceiroEntrega,
  SituacaoParceiro,
} from '../../tipos/entrega.ts';
import type { Loja } from '../../tipos/loja.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { calcularSituacao } from '../../utilitarios/entrega-regras.ts';
import { DESTINO_VOLTAR, lerOrigem, tituloDaLoja } from '../ficha-loja/ficha-loja-utilitarios.ts';
import CabecalhoEntrega from './CabecalhoEntrega.tsx';
import CartaoEvidencias from './CartaoEvidencias.tsx';
import CartaoParceiros from './CartaoParceiros.tsx';
import CartaoValidacao from './CartaoValidacao.tsx';
import ConfirmarRemocaoEvidencia from './ConfirmarRemocaoEvidencia.tsx';
import EsqueletoEntrega from './EsqueletoEntrega.tsx';
import FormularioEvidencia from './FormularioEvidencia.tsx';
import KpisEntrega from './KpisEntrega.tsx';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import '../checklist/checklist.css';
import './entrega.css';

interface Dados {
  loja: Loja;
  entrega: EntregaDaLoja;
}

type Carga =
  { estado: 'carregando' } | { estado: 'naoEncontrada' } | { estado: 'pronto'; dados: Dados };

type Dialogo = { tipo: 'link'; evidencia?: Evidencia } | { tipo: 'remover'; evidencia: Evidencia };

async function carregar(id: string): Promise<Dados | null> {
  const loja = await obterLoja(id);
  if (!loja) return null;
  return { loja, entrega: await obterEntregaDaLoja(id) };
}

function EntregaConteudo({ id }: { id: string }) {
  const origem = lerOrigem(useLocation().state);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [ocupados, setOcupados] = useState<ReadonlySet<string>>(new Set());
  const [erro, setErro] = useState('');
  const [validacaoRemovida, setValidacaoRemovida] = useState(false);
  const hoje = hojeISOLocal();

  useEffect(() => {
    let ativo = true;
    carregar(id)
      .then((dados) => {
        if (ativo) setCarga(dados ? { estado: 'pronto', dados } : { estado: 'naoEncontrada' });
      })
      .catch(() => {
        if (ativo) setCarga({ estado: 'naoEncontrada' });
      });
    return () => {
      ativo = false;
    };
  }, [id]);

  if (carga.estado === 'naoEncontrada') {
    return (
      <section className="ficha-loja ficha-loja--erro" aria-labelledby="entrega-erro-titulo">
        <h1 id="entrega-erro-titulo" className="ficha-titulo">
          Loja não encontrada
        </h1>
        <p className="ficha-local">
          A loja acessada não existe ou foi removida. Confira o endereço ou volte para a lista de
          lojas.
        </p>
        <p className="ficha-erro__acoes">
          <Link to={DESTINO_VOLTAR.mapa.para} className="ficha-link">
            <Icone name="back" tamanho={16} />
            {DESTINO_VOLTAR.mapa.rotulo}
          </Link>
          <Link to={DESTINO_VOLTAR.implantacoes.para} className="ficha-link">
            Ir para Implantações
            <Icone name="arrow" tamanho={16} />
          </Link>
        </p>
      </section>
    );
  }

  if (carga.estado === 'carregando') {
    return (
      <div className="ficha-loja ent-tela" aria-busy="true">
        <CabecalhoEntrega lojaId={id} origem={origem} />
        <p role="status" className="somente-leitor">
          Carregando a entrega da loja…
        </p>
        <EsqueletoEntrega />
      </div>
    );
  }

  const { loja, entrega } = carga.dados;
  const titulo = tituloDaLoja(loja);

  /** Troca a entrega e avisa se a mudança derrubou uma validação já registrada. */
  const aplicar = (nova: EntregaDaLoja) => {
    setValidacaoRemovida(Boolean(entrega.validacao) && !nova.validacao);
    setCarga({ estado: 'pronto', dados: { loja, entrega: nova } });
  };

  const mudarParceiro = async (parceiro: ParceiroEntrega, situacao: SituacaoParceiro) => {
    if (situacao === parceiro.situacao) return;
    setErro('');
    setOcupados((o) => new Set(o).add(parceiro.fornecedor));
    try {
      aplicar(await atualizarSituacaoParceiro(id, parceiro.fornecedor, situacao, hoje));
    } catch {
      setErro(`Não foi possível salvar a situação de "${parceiro.fornecedor}". Tente novamente.`);
    } finally {
      setOcupados((o) => {
        const novo = new Set(o);
        novo.delete(parceiro.fornecedor);
        return novo;
      });
    }
  };

  const fecharCom = (nova: EntregaDaLoja) => {
    aplicar(nova);
    setDialogo(null);
  };

  return (
    <div className="ficha-loja ent-tela" aria-busy="false">
      <CabecalhoEntrega
        lojaId={id}
        origem={origem}
        loja={loja}
        situacao={calcularSituacao(entrega)}
      />
      <KpisEntrega entrega={entrega} />
      <div className="ficha-colunas">
        <div className="ficha-coluna">
          <CartaoEvidencias
            evidencias={entrega.evidencias}
            onAdicionar={() => setDialogo({ tipo: 'link' })}
            onEditar={(evidencia) => setDialogo({ tipo: 'link', evidencia })}
            onRemover={(evidencia) => setDialogo({ tipo: 'remover', evidencia })}
          />
          <CartaoParceiros
            parceiros={entrega.parceiros}
            ocupados={ocupados}
            erro={erro}
            onSituacao={(p, s) => void mudarParceiro(p, s)}
          />
        </div>
        <div className="ficha-coluna">
          <CartaoValidacao
            entrega={entrega}
            hoje={hoje}
            validacaoRemovida={validacaoRemovida}
            onRegistrar={async (papel, data) => {
              aplicar(await registrarValidacao(id, papel, data));
            }}
          />
        </div>
      </div>

      {dialogo?.tipo === 'link' && (
        <FormularioEvidencia
          lojaId={id}
          tituloLoja={titulo}
          hoje={hoje}
          evidencia={dialogo.evidencia}
          onCancelar={() => setDialogo(null)}
          onSalvo={fecharCom}
        />
      )}
      {dialogo?.tipo === 'remover' && (
        <ConfirmarRemocaoEvidencia
          lojaId={id}
          evidencia={dialogo.evidencia}
          ultima={entrega.evidencias.length === 1}
          focoAlternativo={() => document.querySelector<HTMLElement>('.ent-tela .ficha-botao')}
          onCancelar={() => setDialogo(null)}
          onRemovida={fecharCom}
        />
      )}
    </div>
  );
}

function EntregaLoja() {
  const { id = '' } = useParams();
  // key: ao trocar de loja, o estado recomeça em "carregando"
  return <EntregaConteudo key={id} id={id} />;
}

export default EntregaLoja;
