/** Dados do projeto: marca, número, cidade, UF, tipo, inauguração (com prazo), montadora, endereço, CEP e o grupo Dados opcionais. */

import type { Loja } from '../../tipos/loja.ts';
import { diasAte, formatarData } from '../implantacoes/implantacoes-utilitarios.ts';
import CartaoFicha from './CartaoFicha.tsx';
import SeloTipoProjeto from './SeloTipoProjeto.tsx';
import { NAO_INFORMADO, textoPrazo } from './ficha-loja-utilitarios.ts';

interface CartaoDadosProjetoProps {
  loja: Loja;
  hoje?: string;
}

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="ficha-dado">
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const valorOuNaoInformado = (valor?: string) =>
  valor ? valor : <span className="ficha-nao-informado">{NAO_INFORMADO}</span>;

export function CartaoDadosProjeto({ loja, hoje }: CartaoDadosProjetoProps) {
  const prazo = loja.inauguracao ? textoPrazo(diasAte(loja.inauguracao, hoje)) : '';
  return (
    <CartaoFicha
      id="ficha-dados"
      icone="project"
      tom="roxo"
      titulo="Dados do projeto"
      className="ficha-dados"
    >
      <dl className="ficha-dados__grade">
        <Dado rotulo="Marca">{valorOuNaoInformado(loja.marca)}</Dado>
        <Dado rotulo="Número da loja">{valorOuNaoInformado(loja.numero)}</Dado>
        <Dado rotulo="Cidade">{valorOuNaoInformado(loja.cidade)}</Dado>
        <Dado rotulo="UF">{valorOuNaoInformado(loja.uf)}</Dado>
        <Dado rotulo="Tipo de projeto">
          <SeloTipoProjeto tipo={loja.tipo_projeto} />
        </Dado>
        <Dado rotulo="Data de inauguração">
          {loja.inauguracao ? (
            <>
              {formatarData(loja.inauguracao)}
              {prazo && <span className="ficha-dado__prazo">{prazo}</span>}
            </>
          ) : (
            <span className="ficha-nao-informado">{NAO_INFORMADO}</span>
          )}
        </Dado>
        <Dado rotulo="Endereço">{valorOuNaoInformado(loja.endereco)}</Dado>
        <Dado rotulo="CEP">{valorOuNaoInformado(loja.cep)}</Dado>
        <Dado rotulo="Montadora">
          {loja.montadora ? loja.montadora : <span className="ficha-nao-informado">—</span>}
        </Dado>
      </dl>
      <section className="ficha-opcionais" aria-labelledby="ficha-opcionais-titulo">
        <h3 id="ficha-opcionais-titulo" className="ficha-opcionais__titulo">
          Dados opcionais
        </h3>
        <dl className="ficha-dados__grade">
          <Dado rotulo="Razão social">{valorOuNaoInformado(loja.razao_social)}</Dado>
          <Dado rotulo="Nome fantasia">{valorOuNaoInformado(loja.nome_fantasia)}</Dado>
          <Dado rotulo="CNPJ">{valorOuNaoInformado(loja.cnpj)}</Dado>
          <Dado rotulo="Inscrição estadual">{valorOuNaoInformado(loja.inscricao_estadual)}</Dado>
          <Dado rotulo="Divisão da loja">{valorOuNaoInformado(loja.divisao)}</Dado>
        </dl>
      </section>
    </CartaoFicha>
  );
}

export default CartaoDadosProjeto;
