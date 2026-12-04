/**
 * Componente ProximasInauguracles: Top 5 lojas com inauguração mais próxima
 *
 * Funcionalidade:
 * - Lista até 5 lojas com data de inauguração mais próxima
 * - Exibe logo da marca, nome, cidade/UF, data e ícone de risco
 * - Clique em uma loja a seleciona
 * - Se não houver lojas com data, mostra mensagem
 */

import { useMemo } from 'react';
import Icone from '../../componentes/Icone.tsx';
import type { Loja } from '../../tipos/loja.ts';
import { proximasInaugurações, formatarData } from './implantacoes-utilitarios.ts';
import './proximas-inauguracles.css';

interface ProximasInauguraclesProps {
  lojas: Loja[];
  onSelecionar?: (lojaId: string) => void;
}

const CORES_RISCO = {
  baixo: '#10b981',
  medio: '#f59e0b',
  alto: '#ef4444',
};

export function ProximasInauguracles({ lojas, onSelecionar }: ProximasInauguraclesProps) {
  // Filtra lojas com data de inauguração futura
  const proximasLojas = useMemo(() => {
    const lojasEmImplantacao = lojas.filter((l) => l.etapa);
    return proximasInaugurações(lojasEmImplantacao, 5);
  }, [lojas]);

  if (proximasLojas.length === 0) {
    return (
      <section className="proximas-inauguracles">
        <h2>
          <Icone name="calendar" /> Próximas inaugurações
        </h2>
        <p className="proximas-inauguracles__vazio">
          Nenhuma inauguração futura com data cadastrada.
        </p>
      </section>
    );
  }

  return (
    <section className="proximas-inauguracles">
      <h2>
        <Icone name="calendar" /> Próximas inaugurações
      </h2>

      <ul className="proximas-inauguracles__lista">
        {proximasLojas.map((loja) => (
          <li key={loja.id}>
            <button
              type="button"
              className="proximas-inauguracles__item"
              onClick={() => onSelecionar?.(loja.id)}
              aria-label={`Selecionar ${loja.nome}`}
            >
              <div className="proximas-inauguracles__marca">
                {loja.marca?.substring(0, 2).toUpperCase() || '—'}
              </div>

              <div className="proximas-inauguracles__info">
                <div className="proximas-inauguracles__nome">{loja.nome}</div>
                <div className="proximas-inauguracles__localizacao">
                  {[loja.cidade, loja.uf].filter(Boolean).join('/')}
                </div>
              </div>

              <div className="proximas-inauguracles__data">
                <Icone name="calendar" />
                {loja.inauguracao ? formatarData(loja.inauguracao) : '—'}
              </div>

              {loja.risco && (
                <div
                  className="proximas-inauguracles__risco"
                  style={{ color: CORES_RISCO[loja.risco] || '#666' }}
                  title={`Risco: ${loja.risco}`}
                >
                  <Icone name="flag" />
                </div>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
