/**
 * Tela: Detalhe do procedimento
 * Rota: /biblioteca/:id
 * Exibe informações completas de um procedimento específico com passos, pré-requisitos,
 * validações e capturas de gravação.
 * Referência: referencia/telas/procedimento.js, backup/prototipo_v1_funcionando.html
 */

import { Link, useParams, useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { obterProcedimentoPorIdComTime } from '../../servicos/procedimentos-servico.ts';
import { ChipStatusTime } from '../../componentes/CartaoProcedimento.tsx';
import { formatarDataBr } from '../cadastro/rascunho-utilitarios.ts';
import { registrarRecente } from '../../servicos/favoritos-servico.ts';
import { obterTodasAsCapturas } from '../../servicos/capturas-servico.ts';
import './detalhe-procedimento.css';

export default function DetalheProcedimento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [passoAtual, setPassoAtual] = useState(0);

  // Busca procedimento por ID
  const procedimento = id ? obterProcedimentoPorIdComTime(id) : undefined;
  const capturas = obterTodasAsCapturas();

  // Abrir o detalhe registra o procedimento em "Recentes" (regra do protótipo).
  const idEncontrado = procedimento?.id;
  useEffect(() => {
    if (idEncontrado) registrarRecente(idEncontrado);
  }, [idEncontrado]);

  // Se procedimento não encontrado
  if (!procedimento) {
    return (
      <div className="detalhe-procedimento detalhe-procedimento--vazio">
        <div className="detalhe-procedimento__container">
          <div className="detalhe-procedimento__vazio">
            <h1>Procedimento não encontrado</h1>
            <p>O procedimento solicitado não existe ou foi removido.</p>
            <button
              onClick={() => navigate('/biblioteca')}
              className="detalhe-procedimento__botao-voltar"
            >
              Voltar para Biblioteca
            </button>
          </div>
        </div>
      </div>
    );
  }

  const passoValidado = Math.min(Math.max(passoAtual, 0), procedimento.steps.length - 1);
  const passoAtualObj = procedimento.steps[passoValidado];

  // Validação de segurança (deveria sempre estar presente)
  if (!passoAtualObj) {
    return (
      <div className="detalhe-procedimento detalhe-procedimento--vazio">
        <div className="detalhe-procedimento__container">
          <div className="detalhe-procedimento__vazio">
            <h1>Erro ao carregar procedimento</h1>
            <p>Não foi possível carregar os passos do procedimento.</p>
            <button
              onClick={() => navigate('/biblioteca')}
              className="detalhe-procedimento__botao-voltar"
            >
              Voltar para Biblioteca
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPassos = procedimento.steps.length;
  const percentualConcluido = Math.round(((passoValidado + 1) / totalPassos) * 100);
  const ehUltimoPasso = passoValidado === totalPassos - 1;
  const ehTime = procedimento.time === true;
  const dataCriacao =
    ehTime && procedimento.criado_em ? formatarDataBr(procedimento.criado_em) : '';
  // "Criar cópia": abre o editor direto; só o id vai no estado de navegação (sem conteúdo na URL).
  const criarCopia = () =>
    navigate('/cadastro?passo=editor', { state: { copiarDe: procedimento.id } });

  return (
    <div className="detalhe-procedimento">
      <div className="detalhe-procedimento__container">
        {/* Cabeçalho com breadcrumb e progresso */}
        <header className="detalhe-procedimento__header">
          <div className="detalhe-procedimento__header-top">
            <button
              onClick={() => navigate('/biblioteca')}
              className="detalhe-procedimento__botao-voltar"
              aria-label="Voltar para Biblioteca"
              title="Voltar para Biblioteca"
            >
              ← Voltar
            </button>
            <div className="detalhe-procedimento__breadcrumb">{procedimento.path?.join(' › ')}</div>
            {ehTime && (
              <div className="detalhe-procedimento__ferramentas fx-tools">
                <ChipStatusTime status={procedimento.status} />
                <Link
                  className="fx-tool"
                  to={`/cadastro?passo=editor&editar=${encodeURIComponent(procedimento.id)}`}
                  title="Editar"
                  aria-label="Editar procedimento"
                >
                  <svg
                    className="i3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M4 20h4L19 9l-4-4L4 16z" />
                  </svg>
                </Link>
                <button
                  type="button"
                  className="fx-tool"
                  title="Criar uma cópia"
                  aria-label="Criar uma cópia deste procedimento"
                  onClick={criarCopia}
                >
                  <svg
                    className="i3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div className="detalhe-procedimento__titulo-bloco">
            <h1 className="detalhe-procedimento__titulo">{procedimento.name}</h1>
            <p className="detalhe-procedimento__objetivo">{procedimento.objective}</p>
          </div>

          {/* Barra de progresso */}
          <div
            className="detalhe-procedimento__progresso"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalPassos}
            aria-valuenow={passoValidado + 1}
          >
            <div className="detalhe-procedimento__progresso-barra">
              <div
                className="detalhe-procedimento__progresso-preenchida"
                style={{ width: `${percentualConcluido}%` }}
              />
            </div>
            <div className="detalhe-procedimento__progresso-texto">
              Passo {passoValidado + 1} de {totalPassos} ({percentualConcluido}%)
            </div>
          </div>
        </header>

        {/* Layout principal: 3 colunas */}
        <div className="detalhe-procedimento__grid">
          {/* Coluna esquerda: Navegação de passos */}
          <aside className="detalhe-procedimento__lateral-esquerda">
            {ehTime && (
              <div className="fx-box detalhe-procedimento__origem">
                <h3>Origem</h3>
                <p>
                  <ChipStatusTime status={procedimento.status} />{' '}
                  <span className="mono3">{procedimento.codigo}</span>
                </p>
                <p className="cap3">
                  Criado pela equipe{dataCriacao ? ` em ${dataCriacao}` : ''}. Versão{' '}
                  {procedimento.versao || 1}.
                  {procedimento.status !== 'publicado'
                    ? ' Ainda não revisado: não use como instrução oficial.'
                    : ''}
                </p>
              </div>
            )}
            {/* Seção: Passos do procedimento */}
            <section className="detalhe-procedimento__secao detalhe-procedimento__secao-passos">
              <h2 className="detalhe-procedimento__secao-titulo">Etapas do procedimento</h2>
              <ol className="detalhe-procedimento__lista-passos">
                {procedimento.steps.map((passo, indice) => (
                  <li
                    key={passo.id}
                    className={`detalhe-procedimento__item-passo ${indice === passoValidado ? 'detalhe-procedimento__item-passo--ativo' : ''}`}
                  >
                    <button
                      onClick={() => setPassoAtual(indice)}
                      className="detalhe-procedimento__botao-passo"
                      aria-current={indice === passoValidado ? 'step' : undefined}
                    >
                      <span className="detalhe-procedimento__numero-passo">{indice + 1}</span>
                      <span className="detalhe-procedimento__texto-passo">
                        <strong>{passo.title}</strong>
                        {passo.validation && (
                          <small className="detalhe-procedimento__validacao-passo">
                            {passo.validation}
                          </small>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>

            {/* Seção: Pré-requisitos */}
            <section className="detalhe-procedimento__secao detalhe-procedimento__secao-prerequisitos">
              <h2 className="detalhe-procedimento__secao-titulo">
                <span className="detalhe-procedimento__secao-icone">ℹ</span>
                Antes de começar
              </h2>
              {procedimento.prerequisites && procedimento.prerequisites.length > 0 ? (
                <ul className="detalhe-procedimento__lista-prerequisitos">
                  {procedimento.prerequisites.map((prereq, idx) => (
                    <li key={idx} className="detalhe-procedimento__item-prerequisito">
                      <span className="detalhe-procedimento__checkmark">✓</span>
                      <span>{prereq}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="detalhe-procedimento__texto-vazio">Nada a preparar.</p>
              )}
            </section>

            {/* Seção: Sobre o procedimento */}
            <section className="detalhe-procedimento__secao detalhe-procedimento__secao-sobre">
              <h2 className="detalhe-procedimento__secao-titulo">
                <span className="detalhe-procedimento__secao-icone">📖</span>
                Sobre este procedimento
              </h2>
              <p className="detalhe-procedimento__texto-sobre">{procedimento.objective}</p>
              {procedimento.category && (
                <p className="detalhe-procedimento__texto-metadados">
                  <strong>Categoria:</strong> {procedimento.category}
                  {procedimento.subcategory && ` › ${procedimento.subcategory}`}
                </p>
              )}
              {procedimento.sources && procedimento.sources.length > 0 && (
                <p className="detalhe-procedimento__texto-metadados">
                  <strong>Fonte:</strong> {procedimento.sources.join(', ')}
                </p>
              )}
              {!ehTime && procedimento.reviewedAt && (
                <p className="detalhe-procedimento__texto-metadados">
                  <strong>Revisão:</strong> {procedimento.reviewedAt}
                </p>
              )}
              <p className="detalhe-procedimento__texto-metadados detalhe-procedimento__texto-id">
                ID: <code>{procedimento.id}</code>
              </p>
            </section>
          </aside>

          {/* Coluna central: Conteúdo do passo */}
          <main className="detalhe-procedimento__conteudo-principal">
            {/* Chips de status */}
            <div className="detalhe-procedimento__chips">
              {passoAtualObj.validation && (
                <span
                  className={`detalhe-procedimento__chip detalhe-procedimento__chip--${passoAtualObj.validation.toLowerCase()}`}
                >
                  {passoAtualObj.validation === 'CONFIRMADO'
                    ? '✓'
                    : passoAtualObj.validation === 'INFERIDO'
                      ? '?'
                      : '⚠'}
                  {passoAtualObj.validation}
                </span>
              )}
              {procedimento.system && (
                <span className="detalhe-procedimento__chip detalhe-procedimento__chip--sistema">
                  {procedimento.system.toUpperCase()}
                </span>
              )}
              <span className="detalhe-procedimento__chip detalhe-procedimento__chip--etapa">
                Etapa {String(passoValidado + 1).padStart(2, '0')} de{' '}
                {String(totalPassos).padStart(2, '0')}
              </span>
            </div>

            {/* Título e corpo do passo */}
            <h2 className="detalhe-procedimento__titulo-passo">{passoAtualObj.title}</h2>
            {passoAtualObj.body && (
              <p className="detalhe-procedimento__descricao-passo">{passoAtualObj.body}</p>
            )}

            {/* Valor informado */}
            {passoAtualObj.value && (
              <div className="detalhe-procedimento__valor-informado">
                <div className="detalhe-procedimento__valor-label">Valor informado</div>
                <div className="detalhe-procedimento__valor-conteudo">
                  <code>{passoAtualObj.value}</code>
                </div>
              </div>
            )}

            {/* Informações necessárias, origem e destino */}
            <div className="detalhe-procedimento__info-grupo">
              <section className="detalhe-procedimento__info-secao">
                <h3 className="detalhe-procedimento__info-titulo">O que fazer</h3>
                <p>{passoAtualObj.body || passoAtualObj.title}</p>
              </section>

              <section className="detalhe-procedimento__info-secao">
                <h3 className="detalhe-procedimento__info-titulo">Informações necessárias</h3>
                {passoAtualObj.value || passoAtualObj.origin || passoAtualObj.destination ? (
                  <ul>
                    {passoAtualObj.value && (
                      <li>
                        Valor: <strong>{passoAtualObj.value}</strong>
                      </li>
                    )}
                    {passoAtualObj.origin && <li>De onde vem: {passoAtualObj.origin}</li>}
                    {passoAtualObj.destination && (
                      <li>Para onde vai: {passoAtualObj.destination}</li>
                    )}
                  </ul>
                ) : (
                  <p className="detalhe-procedimento__texto-vazio">
                    Nada além do que está em "Antes de começar".
                  </p>
                )}
              </section>

              <section className="detalhe-procedimento__info-secao">
                <h3 className="detalhe-procedimento__info-titulo">Observações</h3>
                {passoAtualObj.note ? (
                  <p>{passoAtualObj.note}</p>
                ) : passoAtualObj.validation !== 'CONFIRMADO' ? (
                  <p>Ainda precisa de validação. Não trate este passo como instrução definitiva.</p>
                ) : (
                  <p className="detalhe-procedimento__texto-vazio">Sem observações.</p>
                )}
              </section>
            </div>

            {/* Lacunas a confirmar */}
            {procedimento.gaps && procedimento.gaps.length > 0 && (
              <section className="detalhe-procedimento__lacunas">
                <h3 className="detalhe-procedimento__secao-titulo">O que ainda falta confirmar</h3>
                <ul className="detalhe-procedimento__lista-lacunas">
                  {procedimento.gaps.map((gap, idx) => (
                    <li key={idx}>{gap}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Decisões e avisos */}
            {procedimento.decisions && procedimento.decisions.length > 0 && (
              <section className="detalhe-procedimento__decisoes">
                <h3 className="detalhe-procedimento__secao-titulo">Decisões, exceções e avisos</h3>
                <ul className="detalhe-procedimento__lista-decisoes">
                  {procedimento.decisions.map((decisao, idx) => (
                    <li key={idx}>{decisao}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Navegação entre passos */}
            <footer className="detalhe-procedimento__rodape">
              <button
                onClick={() => setPassoAtual(Math.max(0, passoAtual - 1))}
                disabled={passoValidado === 0}
                className="detalhe-procedimento__botao detalhe-procedimento__botao-anterior"
              >
                ← Passo anterior
              </button>

              <div className="detalhe-procedimento__espacador" />

              {!ehUltimoPasso ? (
                <button
                  onClick={() => setPassoAtual(passoAtual + 1)}
                  className="detalhe-procedimento__botao detalhe-procedimento__botao-proximo"
                >
                  Próximo passo →
                </button>
              ) : (
                <button
                  onClick={() => navigate('/biblioteca')}
                  className="detalhe-procedimento__botao detalhe-procedimento__botao-concluir"
                >
                  Procedimento concluído ✓
                </button>
              )}
            </footer>
          </main>

          {/* Coluna direita: Capturas e validações */}
          <aside className="detalhe-procedimento__lateral-direita">
            {/* Capturas da gravação */}
            {!ehTime && capturas.length > 0 && (
              <section className="detalhe-procedimento__secao detalhe-procedimento__secao-capturas">
                <h2 className="detalhe-procedimento__secao-titulo">
                  <span className="detalhe-procedimento__secao-icone">📹</span>
                  Capturas da gravação
                </h2>
                <div className="detalhe-procedimento__lista-capturas">
                  {capturas.map((captura) => (
                    <div key={captura.id} className="detalhe-procedimento__item-captura">
                      <div className="detalhe-procedimento__captura-info">
                        <strong>{captura.caption}</strong>
                        <small>{captura.globalTime}</small>
                      </div>
                      <p className="detalhe-procedimento__captura-alt">{captura.alt}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
