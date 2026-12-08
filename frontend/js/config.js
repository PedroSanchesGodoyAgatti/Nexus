/* ==========================================================================
   Nexus — configuração
   ========================================================================== */
window.NEXUS_CONFIG = {
  // >>> PONTO DE LIGAÇÃO COM O BACK-END (FastAPI, pasta backend/) <<<
  // URL base da API. As rotas chamadas são /extract, /analyze, /feedback e
  // /contact (veja js/api.js). Exemplos:
  //   '/api'                          front-end servido pelo próprio FastAPI
  //                                   (uvicorn → http://localhost:8000)
  //   'http://localhost:8000/api'     front-end servido à parte (npx serve)
  //   'https://api.nexus.com.br/api'  produção
  // Deixe vazio para rodar em MODO DEMONSTRAÇÃO: extração, análise e envio de
  // avaliações são simulados no próprio navegador (veja js/analyzer.js).
  API_BASE_URL: '',

  // >>> FASE DO PRODUTO: leitura automática de links <<<
  // false = FASE 1 (versão inicial): o Nexus não lê sites. Na aba "Analisar
  //         com Link" a pessoa informa o link, que fica registrado como fonte,
  //         e cola o texto da notícia na tela de revisão. Nenhuma chamada a
  //         /extract é feita.
  // true  = FASE 2: o link é lido pelo servidor (POST /extract), que preenche
  //         título, autor, data e texto. No servidor, ligue também
  //         NEXUS_ENABLE_EXTRACTION=true (veja backend/app/settings.py).
  LINK_EXTRACTION: false,

  // Tempo máximo de espera por uma resposta do servidor.
  REQUEST_TIMEOUT_MS: 20000,

  // Chave usada no localStorage e limite de análises guardadas.
  STORAGE_KEY: 'nexus:analises',
  MAX_HISTORY: 100,

  // Só para o modo demonstração:
  MOCK_DELAY_MS: 1400,     // atraso simulado de rede
  MOCK_FAILURE_RATE: 0     // 0 a 1 — ex.: 0.5 para testar as telas de erro
};
