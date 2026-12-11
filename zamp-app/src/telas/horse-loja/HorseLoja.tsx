/**
 * Tela: HORSE da loja
 * Rota: /lojas/:id/horse (sem item no menu; a seção Lojas dá o contexto; o cartão HORSE da ficha,
 * na 5.3c, será o acesso). Referência: Figma aprovado em 11/12/2026, página "5.3a HORSE da loja"
 * (handoff/5.3a-horse-loja/figma.md), só desktop 1440, claro e escuro.
 *
 * Confere o que a HORSE exige da loja em sete blocos e mostra "O que falta". A situação é sempre
 * calculada (Aguardando dados, Pronta para envio) e "Enviada" vem de uma marcação manual com data
 * ("Reabrir" a remove). O ZAMP guarda só "conferido": nunca o valor de senha, SID Token, CSC ou
 * certificado. Starbucks segue o fluxo da Netlogic, sem prazo e-Deploy.
 * Estados: carregando, preenchido, vazio (conferência inicial), sem inauguração e erro.
 */

import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { definirConferencia, definirLojaReferencia } from '../../servicos/horse-servico.ts';
import type { RegistroHorse } from '../../tipos/horse.ts';
import type { Loja } from '../../tipos/loja.ts';
import { hojeISOLocal } from '../../utilitarios/data-iso.ts';
import { calcularPrazoEnvio, type ItemAvaliado } from '../../utilitarios/horse-regras.ts';
import { DESTINO_VOLTAR, lerOrigem } from '../ficha-loja/ficha-loja-utilitarios.ts';
import BlocosHorse from './BlocosHorse.tsx';
import {
  DialogoEnviada,
  DialogoOpcionais,
  DialogoReabrir,
  DialogoReferencia,
} from './DialogosHorse.tsx';
import {
  CabecalhoHorse,
  CartaoFalta,
  CartaoPadroes,
  CartaoStarbucks,
  EsqueletoHorse,
  ResumoHorse,
} from './PartesHorse.tsx';
import {
  avaliarDados,
  carregarHorse,
  lojaDeReferencia,
  type DadosHorse,
} from './horse-loja-dados.ts';
import { ROTULO_DESTINO_HORSE } from '../../tipos/horse.ts';
import '../ficha-loja/ficha-loja.css';
import '../ficha-loja/ficha-loja-dialogos.css';
import '../checklist/checklist.css';
import './horse-loja.css';

type Carga =
  { estado: 'carregando' } | { estado: 'naoEncontrada' } | { estado: 'pronto'; dados: DadosHorse };

type Dialogo = 'opcionais' | 'referencia' | 'enviada' | 'reabrir';

function HorseConteudo({ id }: { id: string }) {
  const origem = lerOrigem(useLocation().state);
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' });
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [ocupados, setOcupados] = useState<ReadonlySet<string>>(new Set());
  const [erro, setErro] = useState('');
  const hoje = hojeISOLocal();

  useEffect(() => {
    let ativo = true;
    carregarHorse(id)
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
      <section className="ficha-loja ficha-loja--erro" aria-labelledby="horse-erro-titulo">
        <h1 id="horse-erro-titulo" className="ficha-titulo">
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
      <div className="ficha-loja hs-tela" aria-busy="true">
        <CabecalhoHorse lojaId={id} origem={origem} carregando />
        <p role="status" className="somente-leitor">
          Carregando a HORSE da loja…
        </p>
        <EsqueletoHorse />
      </div>
    );
  }

  const dados = carga.dados;
  const { loja, registro } = dados;
  const avaliacao = avaliarDados(dados);
  const referencia = lojaDeReferencia(dados);
  const prazo = calcularPrazoEnvio(dados.regras, loja.id, loja.inauguracao, avaliacao.destino);
  const enviada = avaliacao.situacao === 'enviada';
  const netlogic = avaliacao.destino === 'netlogic';

  const aplicarRegistro = (novo: RegistroHorse) =>
    setCarga((c) =>
      c.estado === 'pronto' ? { estado: 'pronto', dados: { ...c.dados, registro: novo } } : c,
    );

  const alternar = async (item: ItemAvaliado, conferido: boolean) => {
    setErro('');
    setOcupados((o) => new Set(o).add(item.id));
    try {
      aplicarRegistro(await definirConferencia(id, item.id, conferido));
    } catch {
      setErro(`Não foi possível salvar a conferência de "${item.rotulo}". Tente novamente.`);
    } finally {
      setOcupados((o) => {
        const novo = new Set(o);
        novo.delete(item.id);
        return novo;
      });
    }
  };

  const fechar = () => setDialogo(null);
  const fecharCom = (novo: RegistroHorse) => {
    aplicarRegistro(novo);
    fechar();
  };
  const aplicarLoja = (nova: Loja) => {
    setCarga((c) =>
      c.estado === 'pronto'
        ? {
            estado: 'pronto',
            dados: {
              ...c.dados,
              loja: nova,
              lojas: c.dados.lojas.map((l) => (l.id === nova.id ? nova : l)),
            },
          }
        : c,
    );
    fechar();
  };

  return (
    <div className="ficha-loja hs-tela" aria-busy="false">
      <CabecalhoHorse
        lojaId={id}
        origem={origem}
        acao={avaliacao.situacao === 'pronta' ? 'enviar' : enviada ? 'reabrir' : undefined}
        onEnviar={() => setDialogo('enviada')}
        onReabrir={() => setDialogo('reabrir')}
      />
      <ResumoHorse
        loja={loja}
        origem={origem}
        avaliacao={avaliacao}
        prazo={prazo}
        dataEnvio={registro.dataEnvio}
      />
      {erro && (
        <p role="alert" className="ficha-campo__erro">
          <Icone name="alert" tamanho={16} />
          <span>{erro}</span>
        </p>
      )}
      <CartaoFalta avaliacao={avaliacao} />
      {netlogic ? (
        <CartaoStarbucks />
      ) : (
        <>
          <CartaoPadroes uf={loja.uf} />
          <BlocosHorse
            lojaId={id}
            origem={origem}
            avaliacao={avaliacao}
            loja={loja}
            referencia={referencia}
            somenteLeitura={enviada}
            ocupados={ocupados}
            onAlternar={(item, conferido) => void alternar(item, conferido)}
            onEditarOpcionais={() => setDialogo('opcionais')}
            onBuscarReferencia={() => setDialogo('referencia')}
          />
        </>
      )}

      {dialogo === 'opcionais' && (
        <DialogoOpcionais loja={loja} onSalvo={aplicarLoja} onCancelar={fechar} />
      )}
      {dialogo === 'referencia' && (
        <DialogoReferencia
          lojaId={id}
          lojas={dados.lojas}
          atualId={referencia?.id}
          salvar={async (refId) => fecharCom(await definirLojaReferencia(id, refId))}
          onCancelar={fechar}
        />
      )}
      {dialogo === 'enviada' && (
        <DialogoEnviada
          lojaId={id}
          destino={avaliacao.destino === 'a-definir' ? '' : ROTULO_DESTINO_HORSE[avaliacao.destino]}
          hoje={hoje}
          onSalvo={fecharCom}
          onCancelar={fechar}
        />
      )}
      {dialogo === 'reabrir' && (
        <DialogoReabrir lojaId={id} onReaberta={fecharCom} onCancelar={fechar} />
      )}
    </div>
  );
}

function HorseLoja() {
  const { id = '' } = useParams();
  // key: ao trocar de loja, o estado recomeça em "carregando"
  return <HorseConteudo key={id} id={id} />;
}

export default HorseLoja;
