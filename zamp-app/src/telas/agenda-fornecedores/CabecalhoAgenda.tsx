/**
 * Cabeçalho da agenda: link Voltar (sempre presente, em todos os estados), eyebrow, título (h1),
 * subtítulo e o botão "Novo agendamento". O Voltar segue a origem: "Voltar para a ficha da loja"
 * (vindo da ficha) ou "Voltar ao Início" (sem origem ou erro).
 */

import { forwardRef } from 'react';
import { Link } from 'react-router';
import Icone from '../../componentes/Icone.tsx';
import { VoltarAoMapa } from '../../componentes/VoltarAoMapa.tsx';
import type { OrigemAgenda } from './agenda-utilitarios.ts';

interface CabecalhoAgendaProps {
  origem: OrigemAgenda;
  onNovo: () => void;
  /** Vindo dos alertas do Mapa: o Voltar leva ao Mapa (mesma UF e filtro) */
  voltarAoMapa?: string;
}

export const CabecalhoAgenda = forwardRef<HTMLButtonElement, CabecalhoAgendaProps>(
  function CabecalhoAgenda({ origem, onNovo, voltarAoMapa }, ref) {
    const daFicha = origem.lojaId !== undefined;
    return (
      <header className="ficha-cabecalho">
        {voltarAoMapa ? (
          <VoltarAoMapa para={voltarAoMapa} />
        ) : daFicha ? (
          <Link
            to={`/lojas/${encodeURIComponent(origem.lojaId ?? '')}`}
            state={origem.origemFicha ? { origem: origem.origemFicha } : undefined}
            className="ficha-voltar ag-voltar"
          >
            <Icone name="back" tamanho={16} />
            Voltar para a ficha da loja
          </Link>
        ) : (
          <Link to="/" className="ficha-voltar ag-voltar">
            <Icone name="back" tamanho={16} />
            Voltar ao Início
          </Link>
        )}
        <div className="ficha-cabecalho__linha">
          <div className="ficha-cabecalho__texto">
            <p className="ficha-eyebrow">Fornecedores e montadoras</p>
            <h1 className="ficha-titulo">Agenda de fornecedores</h1>
            <p className="ficha-local">
              Agendamentos de montagem e instalação por fornecedor, loja e data.
            </p>
          </div>
          <div className="ag-cabecalho-acoes">
            <Link
              to="/regras-prazo"
              state={{ lojaId: origem.lojaId, origem: origem.origemFicha, de: 'agenda' }}
              className="ficha-botao ficha-botao--secundario"
            >
              <Icone name="calendar" tamanho={18} />
              Regras de prazo
            </Link>
            <button
              ref={ref}
              type="button"
              className="ficha-botao ficha-botao--primario"
              onClick={onNovo}
            >
              <Icone name="plus" tamanho={18} />
              Novo agendamento
            </button>
          </div>
        </div>
      </header>
    );
  },
);

export default CabecalhoAgenda;
