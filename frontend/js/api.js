/* ==========================================================================
   Nexus — comunicação com o servidor
   Este é o ÚNICO arquivo do front-end que fala com o back-end. Cada função
   pública tem dois caminhos:
     - API_BASE_URL preenchida → POST JSON para o FastAPI (backend/app/main.py)
     - API_BASE_URL vazia      → simulação local (modo demonstração)
   O contrato de cada endpoint está descrito no README.md.
   ========================================================================== */
window.NexusAPI = (function () {
  'use strict';

  var cfg = window.NEXUS_CONFIG;
  var isDemo = !cfg.API_BASE_URL;

  // type: 'network' (sem conexão/timeout) | 'extraction' (página ilegível) | 'server' (erro HTTP)
  function ApiError(message, type) {
    var err = new Error(message);
    err.name = 'ApiError';
    err.type = type;
    return err;
  }

  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  function mockLatency(base) {
    var ms = (base || cfg.MOCK_DELAY_MS) * (0.7 + Math.random() * 0.6);
    return wait(ms).then(function () {
      if (Math.random() < cfg.MOCK_FAILURE_RATE) throw ApiError('Falha de conexão simulada', 'network');
    });
  }

  async function request(path, body) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, cfg.REQUEST_TIMEOUT_MS);
    try {
      var res = await fetch(cfg.API_BASE_URL.replace(/\/$/, '') + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      if (!res.ok) {
        var message = '';
        try {
          var body = await res.json();
          // O back-end devolve { message }; o FastAPI, por padrão, { detail }.
          message = body.message || (typeof body.detail === 'string' ? body.detail : '');
        } catch (e) { /* corpo vazio */ }
        throw ApiError(message || 'Erro ' + res.status, res.status === 422 ? 'extraction' : 'server');
      }
      var text = await res.text();
      return text ? JSON.parse(text) : {};
    } catch (err) {
      if (err && err.name === 'ApiError') throw err;
      throw ApiError('Sem conexão com o servidor', 'network');
    } finally {
      clearTimeout(timer);
    }
  }

  /** Extrai título, subtítulo, texto, autor, data e fonte de uma URL.
   *  Servidor: POST /extract → backend/app/extractor.py (HTTP 422 = não foi
   *  possível ler a página; a interface oferece o preenchimento manual).
   *
   *  Modo demonstração: o navegador não consegue baixar páginas de outros
   *  sites (CORS), então NÃO há extração. Em vez de inventar um conteúdo, a
   *  função devolve só o link com demo: true, e a tela de revisão pede que o
   *  usuário cole o texto da notícia. */
  async function extract(url) {
    if (!isDemo) return request('/extract', { url: url });
    await mockLatency(600);
    // Para testar o fluxo de falha no modo demo, use uma URL contendo "paywall".
    if (/paywall|bloqueado/i.test(url)) throw ApiError('Página bloqueada para leitura automática', 'extraction');
    return { demo: true, source: url };
  }

  /** Analisa a notícia revisada pelo usuário.
   *  Servidor: POST /analyze → backend/app/main.py → backend/app/model.py,
   *  onde o modelo de IA do Nexus calcula o score. O id gerado no navegador
   *  vai junto para o servidor poder ligar esta análise às avaliações
   *  enviadas depois em /feedback (útil para retreinar o modelo). */
  async function analyze(article, id) {
    if (!isDemo) return request('/analyze', { id: id, article: article });
    await mockLatency();
    return window.NexusAnalyzer.analyze(article);
  }

  /** Envia as respostas do questionário de avaliação.
   *  Servidor: POST /feedback → backend/app/storage.py. */
  async function sendFeedback(analysisId, answers) {
    if (!isDemo) return request('/feedback', { analysisId: analysisId, answers: answers });
    await mockLatency(500);
    return { ok: true };
  }

  /** Envia a mensagem do formulário de contato. */
  async function sendContact(message) {
    if (!isDemo) return request('/contact', message);
    await mockLatency(600);
    return { ok: true };
  }

  return {
    isDemo: isDemo,
    extract: extract,
    analyze: analyze,
    sendFeedback: sendFeedback,
    sendContact: sendContact
  };
})();
