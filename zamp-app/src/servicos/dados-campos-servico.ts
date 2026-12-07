/**
 * Serviço dos campos de dados (leitura apenas).
 * Fonte: src/dados/dados_campos.json (cópia de dados/dados_campos.json; L no protótipo).
 * Por enquanto só conta os campos, para o contador da barra "Seções da Biblioteca".
 * A tela Dados e papéis ainda é provisória; quando for implementada, a leitura completa entra aqui.
 */

import dadosCamposData from '../dados/dados_campos.json';

/** Total de campos de dados (L.length no protótipo). */
export async function contarDadosCampos(): Promise<number> {
  return Promise.resolve(dadosCamposData.length);
}
