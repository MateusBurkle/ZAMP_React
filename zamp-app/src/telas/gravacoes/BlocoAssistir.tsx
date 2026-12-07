/**
 * Bloco de assistir do detalhe da gravação (gvPlayer0 do protótipo), só consulta.
 * Sem os botões Editar, Excluir, Trocar link e Cadastrar link (gvPode): ficam para a etapa
 * de edição. Com `url`: botão "Assistir no SharePoint" em nova aba. Sem `url`: aviso de que
 * ainda não há link. Gravação pendente: aviso de que ainda não foi mapeada.
 */

import type { Capitulo, Gravacao } from '../../tipos/gravacao.ts';
import { formatarTempo } from '../../servicos/gravacoes-servico.ts';
import Icone from '../../componentes/Icone.tsx';

interface BlocoAssistirProps {
  gravacao: Pick<Gravacao, 'url' | 'pendente'>;
  /** Posição pedida na URL, em segundos. */
  posicao: number;
  capitulo?: Capitulo;
}

function BlocoAssistir({ gravacao, posicao, capitulo }: BlocoAssistirProps) {
  const posicaoTexto = (
    <b>
      Posição {formatarTempo(posicao)}
      {capitulo ? ` · ${capitulo.title}` : ''}
    </b>
  );
  const avisoPendente = gravacao.pendente ? (
    <p className="gv-av">
      Esta gravação ainda não foi mapeada: não tem capítulos nem procedimentos ligados.
    </p>
  ) : null;

  if (gravacao.url) {
    return (
      <div className="gv-pl" role="region" aria-label="Assistir à gravação">
        <a className="btn3 pri" href={gravacao.url} target="_blank" rel="noopener noreferrer">
          <Icone name="video" className="i3" />
          Assistir no SharePoint
        </a>
        <div className="gv-tx">
          {posicaoTexto}
          <p>
            Abre o vídeo em outra aba. Se ele abrir do início, vá até o minuto indicado. É preciso
            ter acesso à pasta no SharePoint.
          </p>
          {avisoPendente}
        </div>
      </div>
    );
  }

  return (
    <div className="gv-pl sem" role="region" aria-label="Assistir à gravação">
      <span className="pl-ic">
        <Icone name="video" className="i3" />
      </span>
      <div className="gv-tx">
        {posicaoTexto}
        <p>
          Esta gravação ainda não tem link do vídeo. Peça a quem edita o Caderno para cadastrar.
        </p>
        {avisoPendente}
      </div>
    </div>
  );
}

export default BlocoAssistir;
