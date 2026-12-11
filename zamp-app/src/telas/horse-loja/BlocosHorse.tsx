/**
 * Os sete blocos de conferência da HORSE. Cada item mostra o estado em texto (Pendente ou
 * Conferido) e, quando editável, uma caixa cujo nome acessível é o rótulo do item. Itens ligados
 * ao checklist (separação de equipamentos, ID SiTef, IP) só leem o estado e levam ao checklist.
 * O ZAMP nunca pede nem mostra valor de senha, SID Token, CSC ou certificado: só "conferido".
 */

import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import {
  BLOCOS_HORSE,
  ID_LOJA_REFERENCIA,
  rotuloDaLoja,
  textoRegraSenhaBkOffice,
  textoRegraUsuarioBkOffice,
  type AvaliacaoHorse,
  type ItemAvaliado,
} from '../../utilitarios/horse-regras.ts';
import type { BlocoHorse } from '../../tipos/horse.ts';
import type { OrigemFicha } from '../ficha-loja/ficha-loja-utilitarios.ts';
import { CabecalhoCartao } from './PartesHorse.tsx';
import {
  AVISO_BK_OFFICE,
  AVISO_FISCAL,
  idBloco,
  idControleItem,
} from './horse-loja-utilitarios.ts';

interface BlocosHorseProps {
  lojaId: string;
  origem: OrigemFicha;
  avaliacao: AvaliacaoHorse;
  loja: Loja;
  referencia?: Loja;
  somenteLeitura: boolean;
  ocupados: ReadonlySet<string>;
  onAlternar: (item: ItemAvaliado, conferido: boolean) => void;
  onEditarOpcionais: () => void;
  onBuscarReferencia: () => void;
}

const ICONES: Record<BlocoHorse, Parameters<typeof Icone>[0]['name']> = {
  dados: 'file',
  funcionamento: 'clock',
  equipamentos: 'layers',
  rede: 'link',
  fiscal: 'shield-check',
  referencia: 'store',
  'bk-office': 'shield-alert',
};

const OPCIONAIS: ReadonlyArray<readonly [keyof Loja, string]> = [
  ['razao_social', 'Razão social'],
  ['nome_fantasia', 'Nome fantasia'],
  ['cnpj', 'CNPJ'],
  ['inscricao_estadual', 'Inscrição estadual'],
  ['divisao', 'Divisão da loja'],
];

function SeloEstado({ conferido }: { conferido: boolean }) {
  return (
    <span className={`hs-selo hs-selo--${conferido ? 'conferido' : 'pendente'}`}>
      {conferido ? 'Conferido' : 'Pendente'}
    </span>
  );
}

interface LinhaProps {
  item: ItemAvaliado;
  lojaId: string;
  origem: OrigemFicha;
  somenteLeitura: boolean;
  ocupado: boolean;
  onAlternar: (item: ItemAvaliado, conferido: boolean) => void;
}

function LinhaItem({ item, lojaId, origem, somenteLeitura, ocupado, onAlternar }: LinhaProps) {
  const idRotulo = `hs-rotulo-${item.id}`;
  return (
    <li className="hs-linha">
      <div className="hs-linha__texto">
        <span id={idRotulo} className="hs-linha__rotulo">
          {item.rotulo}
        </span>
        {item.apoio && <span className="hs-linha__apoio">{item.apoio}</span>}
      </div>
      {item.checklist && (
        <Link
          id={idControleItem(item.id)}
          to={`/lojas/${encodeURIComponent(lojaId)}/checklist`}
          state={{ origem }}
          className="ficha-link hs-linha__link"
          aria-label={`Ver no checklist: ${item.rotulo}`}
        >
          Ver no checklist
        </Link>
      )}
      <SeloEstado conferido={item.conferido} />
      {!item.checklist && !somenteLeitura && (
        <input
          id={idControleItem(item.id)}
          type="checkbox"
          className="hs-caixa"
          aria-labelledby={idRotulo}
          checked={item.conferido}
          disabled={ocupado}
          onChange={(e) => onAlternar(item, e.target.checked)}
        />
      )}
    </li>
  );
}

function Bloco({
  bloco,
  extra,
  acao,
  children,
}: {
  bloco: BlocoHorse;
  extra?: React.ReactNode;
  acao?: React.ReactNode;
  children: React.ReactNode;
}) {
  const titulo = BLOCOS_HORSE.find((b) => b.id === bloco)?.titulo ?? '';
  return (
    <section className="ficha-cartao hs-bloco" aria-labelledby={idBloco(bloco)}>
      <CabecalhoCartao
        id={`hs-bloco-${bloco}`}
        idHeading={idBloco(bloco)}
        icone={ICONES[bloco]}
        titulo={titulo}
        extra={acao}
      />
      {extra}
      {children}
    </section>
  );
}

function Aviso({ texto }: { texto: string }) {
  return (
    <p className="hs-aviso">
      <Icone name="info" tamanho={16} />
      <span>{texto}</span>
    </p>
  );
}

export function BlocosHorse({
  lojaId,
  origem,
  avaliacao,
  loja,
  referencia,
  somenteLeitura,
  ocupados,
  onAlternar,
  onEditarOpcionais,
  onBuscarReferencia,
}: BlocosHorseProps) {
  const itensDo = (bloco: BlocoHorse) => avaliacao.itens.filter((i) => i.bloco === bloco);
  const lista = (itens: ItemAvaliado[]) => (
    <ul className="hs-linhas">
      {itens.map((item) => (
        <LinhaItem
          key={item.id}
          item={item}
          lojaId={lojaId}
          origem={origem}
          somenteLeitura={somenteLeitura}
          ocupado={ocupados.has(item.id)}
          onAlternar={onAlternar}
        />
      ))}
    </ul>
  );

  const equipamentos = itensDo('equipamentos');
  const separacao = equipamentos.find((i) => i.checklist);
  const preenchidos = OPCIONAIS.filter(([campo]) => Boolean(loja[campo]));
  const itemReferencia = avaliacao.itens.find((i) => i.id === ID_LOJA_REFERENCIA);

  return (
    <div className="hs-blocos">
      <Bloco
        bloco="dados"
        acao={
          somenteLeitura ? undefined : (
            <button
              type="button"
              className="ficha-botao ficha-botao--secundario hs-botao-pequeno hs-botao-neutro"
              onClick={onEditarOpcionais}
            >
              Editar opcionais
            </button>
          )
        }
      >
        {lista(itensDo('dados'))}
        {preenchidos.length > 0 && (
          <dl className="hs-opcionais">
            {preenchidos.map(([campo, rotulo]) => (
              <div key={campo} className="hs-opcionais__dado">
                <dt>{rotulo}</dt>
                <dd>{loja[campo] as string}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="hs-texto hs-texto--suave hs-texto--pequeno">
          Razão social, nome fantasia, CNPJ, inscrição estadual e divisão são opcionais.
        </p>
      </Bloco>

      <Bloco bloco="funcionamento">{lista(itensDo('funcionamento'))}</Bloco>

      <Bloco bloco="equipamentos">
        {separacao && (
          <div className="hs-separacao">
            <Link
              id={idControleItem(separacao.id)}
              to={`/lojas/${encodeURIComponent(lojaId)}/checklist`}
              state={{ origem }}
              className="ficha-link"
            >
              Separação de equipamentos no checklist
              <Icone name="arrow" tamanho={16} />
            </Link>
            <SeloEstado conferido={separacao.conferido} />
          </div>
        )}
        {lista(equipamentos.filter((i) => !i.checklist))}
      </Bloco>

      <Bloco bloco="rede">{lista(itensDo('rede'))}</Bloco>

      <Bloco bloco="fiscal" extra={<Aviso texto={AVISO_FISCAL} />}>
        {lista(itensDo('fiscal'))}
      </Bloco>

      <Bloco
        bloco="referencia"
        acao={
          somenteLeitura ? undefined : (
            <button
              type="button"
              id={idControleItem(ID_LOJA_REFERENCIA)}
              className="ficha-botao ficha-botao--secundario hs-botao-pequeno hs-botao-neutro"
              onClick={onBuscarReferencia}
            >
              {referencia ? 'Trocar loja' : 'Buscar loja'}
            </button>
          )
        }
      >
        <p className="hs-texto hs-texto--suave">Obrigatória para ficar pronta para envio.</p>
        <ul className="hs-linhas">
          <li className="hs-linha">
            <div className="hs-linha__texto">
              <span className="hs-linha__rotulo">
                {referencia ? rotuloDaLoja(referencia) : 'Nenhuma loja selecionada'}
              </span>
              <span className="hs-linha__apoio">
                {referencia
                  ? 'Loja de referência selecionada no Mapa'
                  : 'Busque pelo BK number ou nome.'}
              </span>
            </div>
            <SeloEstado conferido={itemReferencia?.conferido ?? false} />
          </li>
        </ul>
      </Bloco>

      <Bloco bloco="bk-office" extra={<Aviso texto={AVISO_BK_OFFICE} />}>
        {lista(itensDo('bk-office'))}
        <div className="hs-regras">
          <p>{textoRegraUsuarioBkOffice}</p>
          <p>{textoRegraSenhaBkOffice}</p>
        </div>
      </Bloco>
    </div>
  );
}

export default BlocosHorse;
