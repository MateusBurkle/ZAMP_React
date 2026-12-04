/**
 * Marcador provisório das visões Minhas tarefas e Calendário.
 * Serão implementadas na etapa 4 das Demandas; este componente sai então.
 */

interface VisaoEmConstrucaoProps {
  nome: string;
}

function VisaoEmConstrucao({ nome }: VisaoEmConstrucaoProps) {
  return (
    <p className="empty4 dm-construcao" role="status" data-em-construcao>
      <b>{nome}: em construção.</b> Esta visão ainda não está disponível. Use o Quadro enquanto
      isso.
    </p>
  );
}

export default VisaoEmConstrucao;
