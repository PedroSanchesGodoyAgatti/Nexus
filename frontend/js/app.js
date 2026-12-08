/* ==========================================================================
   Nexus — interface (SPA com roteamento por hash)

   Rotas:
     #/                 Home
     #/nova             Nova análise (aba "Colar Notícia")
     #/nova/link        Nova análise (aba "Analisar com Link")
     #/analise/<id>     Resultado de uma análise do histórico

   Casos de uso cobertos:
     UC01/UC02  Colar notícia → revisão → resultado → histórico
     UC03       Link → extração → revisão → resultado (com falha de extração)
     UC04       Abrir análise do histórico (com registro ausente/corrompido)
     UC05       Excluir análise (modal de confirmação)
     UC06       Limpar histórico (modal de confirmação + estado vazio)
     UC07       Avaliação na página de resultado
     UC08       Pop-up de avaliação ao sair de um resultado recém-concluído
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var Store = window.NexusStorage;
  var API = window.NexusAPI;
  var Analyzer = window.NexusAnalyzer;

  var ARTICLE_FIELDS = ['title', 'subtitle', 'text', 'author', 'date', 'source'];
  var VIEWS = ['new', 'review', 'loading', 'error', 'result', 'missing'];

  var QUESTIONS = [
    {
      key: 'pesquisou',
      label: 'Você pesquisou mais sobre a notícia?',
      modalLabel: 'Você pesquisou mais profundamente sobre a notícia após ver nossa análise?',
      options: [['sim', 'Sim'], ['nao', 'Não']]
    },
    {
      key: 'veredito',
      label: 'A notícia é Verdadeira ou Falsa?',
      modalLabel: 'Na sua visão, esta notícia é Verdadeira ou Falsa?',
      options: [['verdadeira', 'Verdadeira'], ['falsa', 'Falsa']]
    },
    {
      key: 'analiseBoa',
      label: 'A análise foi boa?',
      modalLabel: 'A análise fornecida pela aplicação foi boa?',
      options: [['sim', 'Sim'], ['nao', 'Não']]
    },
    {
      key: 'pontosUteis',
      label: 'Os pontos suspeitos foram úteis?',
      modalLabel: 'Os indícios e pontos suspeitos destacados foram úteis?',
      options: [['sim', 'Sim'], ['nao', 'Não']]
    }
  ];

  var ICONS = {
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  var state = {
    view: { name: null, id: null }, // rota atual
    screen: null,                  // painel visível dentro do app
    renderId: 0,                   // muda a cada navegação (evita respostas "atrasadas")
    origin: 'paste',               // de qual aba veio o rascunho
    draft: null,                   // notícia em revisão
    lastRecord: null,              // última análise (caso o localStorage falhe)
    justCompleted: {},             // análises concluídas nesta sessão
    prompted: {},                  // análises cujo pop-up de avaliação já apareceu
    analyzing: false
  };

  var el = {
    home: $('#home'),
    app: $('#app'),
    sidebar: $('#sidebar'),
    scrim: $('#scrim'),
    menuBtn: $('#menu-btn'),
    historyList: $('#history-list'),
    historyEmpty: $('#history-empty'),
    clearBtn: $('#clear-history'),
    crumb: $('#crumb-current'),
    demoBadge: $('#demo-badge'),
    tabs: $$('[role="tab"]'),
    pasteForm: $('#panel-paste'),
    linkForm: $('#link-form'),
    linkPanel: $('#panel-link'),
    extractBtn: $('#extract-btn'),
    extractAlert: $('#extract-alert'),
    reviewForm: $('#review-form'),
    reviewTitle: $('#review-title'),
    reviewNotice: $('#review-notice'),
    errorText: $('#error-text'),
    result: $('#view-result'),
    confirmDlg: $('#confirm-dialog'),
    feedbackDlg: $('#feedback-dialog'),
    feedbackDlgForm: $('#feedback-dialog-form'),
    privacyDlg: $('#privacy-dialog'),
    toasts: $('#toasts'),
    contactForm: $('#contact-form')
  };

  /* ------------------------------------------------------------------------
     Utilitários
     ------------------------------------------------------------------------ */
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function relativeTime(ts) {
    var now = new Date();
    var minutes = Math.floor((now.getTime() - ts) / 60000);
    if (minutes < 1) return 'Agora mesmo';
    if (minutes < 60) return 'Há ' + minutes + (minutes === 1 ? ' minuto' : ' minutos');
    var date = new Date(ts);
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (ts >= startToday) {
      var hours = Math.floor(minutes / 60);
      return 'Há ' + hours + (hours === 1 ? ' hora' : ' horas');
    }
    if (ts >= startToday - 86400000) return 'Ontem, às ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
    var days = Math.floor((startToday - ts) / 86400000) + 1;
    if (days < 7) return days + ' dias atrás';
    return date.toLocaleDateString('pt-BR');
  }

  function articleTitle(article) {
    var title = String(article.title || '').trim();
    if (title) return title;
    var text = String(article.text || '').replace(/\s+/g, ' ').trim();
    if (!text) return 'Notícia sem título';
    return text.length > 90 ? text.slice(0, 90).trim() + '…' : text;
  }

  function safeUrl(value) {
    try {
      var url = new URL(String(value || '').trim());
      return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
    } catch (e) {
      return null;
    }
  }

  function emptyArticle() {
    var a = {};
    ARTICLE_FIELDS.forEach(function (k) { a[k] = ''; });
    return a;
  }

  function pickArticle(data) {
    var a = emptyArticle();
    ARTICLE_FIELDS.forEach(function (k) {
      if (data && data[k] != null) a[k] = String(data[k]).trim();
    });
    return a;
  }

  function getRecord(id) {
    return Store.get(id) || (state.lastRecord && state.lastRecord.id === id ? state.lastRecord : null);
  }

  function toast(message, type) {
    var node = document.createElement('div');
    node.className = 'toast toast--' + (type || 'info');
    node.setAttribute('role', type === 'error' ? 'alert' : 'status');
    node.textContent = message;
    el.toasts.appendChild(node);
    setTimeout(function () {
      node.classList.add('is-leaving');
      setTimeout(function () { node.remove(); }, 250);
    }, 4800);
  }

  /* ------------------------------------------------------------------------
     Erros de campo
     ------------------------------------------------------------------------ */
  function setFieldError(control, message) {
    var field = control.closest('.field');
    var error = field && field.querySelector('.field-error');
    if (!field || !error) return;
    if (!error.id) error.id = (control.id || control.name) + '-error';
    field.classList.add('has-error');
    error.textContent = message;
    error.hidden = false;
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', error.id);
  }

  function clearFieldError(control) {
    var field = control.closest('.field');
    if (!field) return;
    field.classList.remove('has-error');
    var error = field.querySelector('.field-error');
    if (error) { error.hidden = true; error.textContent = ''; }
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
  }

  function clearErrors(form) {
    $$('.field.has-error', form).forEach(function (field) {
      var control = field.querySelector('.input');
      if (control) clearFieldError(control);
    });
  }

  function readArticle(form) {
    var data = {};
    ARTICLE_FIELDS.forEach(function (key) {
      var control = form.elements.namedItem(key);
      data[key] = control ? control.value.trim() : '';
    });
    return data;
  }

  function fillArticle(form, data) {
    ARTICLE_FIELDS.forEach(function (key) {
      var control = form.elements.namedItem(key);
      if (control) control.value = (data && data[key]) || '';
    });
  }

  /* ------------------------------------------------------------------------
     Roteamento
     ------------------------------------------------------------------------ */
  function parseRoute() {
    var hash = window.location.hash;
    if (hash.indexOf('#/analise/') === 0) return { name: 'result', id: decodeURIComponent(hash.slice(10)) };
    if (hash === '#/nova') return { name: 'new', tab: 'paste' };
    if (hash === '#/nova/link') return { name: 'new', tab: 'link' };
    if (hash === '' || hash === '#' || hash === '#/') return { name: 'home' };
    return null; // âncora comum (#sobre, #contato...)
  }

  function go(hash) {
    if (window.location.hash === hash) onHashChange();
    else window.location.hash = hash;
  }

  function needsFeedbackPrompt(id) {
    if (!id || !state.justCompleted[id] || state.prompted[id]) return false;
    var record = getRecord(id);
    return !!record && !record.feedback;
  }

  // UC08: ao sair de um resultado recém-concluído sem avaliação, abre o pop-up antes.
  async function onHashChange() {
    var next = parseRoute();
    if (!next) {
      if (!el.home.hidden) scrollToSection(window.location.hash.slice(1));
      return;
    }
    var current = state.view;
    var leavingResult = current.name === 'result' && !(next.name === 'result' && next.id === current.id);
    if (leavingResult && needsFeedbackPrompt(current.id)) {
      state.prompted[current.id] = true;
      await openFeedbackDialog(current.id);
    }
    render(next);
  }

  var firstRender = true;

  function render(route) {
    state.renderId += 1;
    state.view = { name: route.name, id: route.id || null };
    var isHome = route.name === 'home';
    el.home.hidden = !isHome;
    el.app.hidden = isHome;
    closeSidebar();

    if (isHome) {
      document.title = 'Nexus — Análise inteligente de notícias';
      if (!firstRender) window.scrollTo(0, 0);
      firstRender = false;
      return;
    }

    renderHistory();

    if (route.name === 'new') {
      resetNewAnalysis(route.tab);
      showView('new');
      setCrumb('Nova Análise');
      document.title = 'Nova análise — Nexus';
    } else if (route.name === 'result') {
      var record = getRecord(route.id);
      if (record) {
        renderResult(record);
        showView('result');
        setCrumb('Resultado da Análise');
        document.title = articleTitle(record.article) + ' — Nexus';
      } else {
        // UC04 — registro ausente ou danificado
        showView('missing');
        setCrumb('Análise não encontrada');
        document.title = 'Análise não encontrada — Nexus';
      }
    }

    window.scrollTo(0, 0);
    if (!firstRender) focusHeading();
    firstRender = false;
  }

  function showView(name) {
    state.screen = name;
    VIEWS.forEach(function (v) { $('#view-' + v).hidden = v !== name; });
  }

  function setCrumb(text) { el.crumb.textContent = text; }

  function focusHeading() {
    var heading = $('#view-' + state.screen + ' [data-focus]');
    if (heading) heading.focus({ preventScroll: true });
  }

  function scrollToSection(id) {
    var target = id && document.getElementById(id);
    if (!target) return;
    target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------------
     Histórico (UC04, UC05, UC06)
     ------------------------------------------------------------------------ */
  function renderHistory() {
    var items = Store.list();
    el.historyList.innerHTML = items.map(function (record) {
      var active = state.view.name === 'result' && state.view.id === record.id;
      var title = escapeHTML(articleTitle(record.article));
      return '<li class="history-item' + (active ? ' is-active' : '') + '">' +
        '<a class="history-link" href="#/analise/' + encodeURIComponent(record.id) + '"' + (active ? ' aria-current="page"' : '') + '>' +
          '<span class="history-title">' + title + '</span>' +
          '<span class="history-time"><time datetime="' + new Date(record.createdAt).toISOString() + '">' + relativeTime(record.createdAt) + '</time></span>' +
        '</a>' +
        '<button type="button" class="history-delete" data-delete="' + escapeHTML(record.id) + '" aria-label="Remover do histórico: ' + title + '">' + ICONS.trash + '</button>' +
      '</li>';
    }).join('');
    el.historyEmpty.hidden = items.length > 0;
    el.clearBtn.disabled = items.length === 0;
  }

  async function deleteAnalysis(id) {
    var ok = await confirmDialog({
      title: 'Remover análise',
      text: 'Deseja remover esta análise do histórico?',
      confirmLabel: 'Remover'
    });
    if (!ok) return;
    Store.remove(id);
    if (state.lastRecord && state.lastRecord.id === id) state.lastRecord = null;
    delete state.justCompleted[id];
    renderHistory();
    toast('Análise removida do histórico.', 'success');
    if (state.view.name === 'result' && state.view.id === id) go('#/nova');
  }

  async function clearHistory() {
    if (!Store.list().length) return;
    var ok = await confirmDialog({
      title: 'Limpar histórico',
      text: 'Todas as análises salvas neste navegador serão apagadas permanentemente. Essa ação não pode ser desfeita.',
      confirmLabel: 'Confirmar Limpeza'
    });
    if (!ok) return;
    Store.clear();
    state.lastRecord = null;
    state.justCompleted = {};
    renderHistory();
    toast('Histórico apagado.', 'success');
    if (state.view.name === 'result') go('#/nova');
  }

  /* ------------------------------------------------------------------------
     Gaveta do histórico (mobile)
     ------------------------------------------------------------------------ */
  function openSidebar() {
    el.sidebar.classList.add('is-open');
    el.scrim.hidden = false;
    el.menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    var closeBtn = $('.sidebar-close', el.sidebar);
    if (closeBtn) closeBtn.focus();
  }

  function closeSidebar() {
    if (!el.sidebar.classList.contains('is-open')) return;
    el.sidebar.classList.remove('is-open');
    el.scrim.hidden = true;
    el.menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  /* ------------------------------------------------------------------------
     Nova análise — abas
     ------------------------------------------------------------------------ */
  function selectTab(tab, focus) {
    state.origin = tab;
    el.tabs.forEach(function (btn) {
      var active = btn.dataset.tab === tab;
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      $('#' + btn.getAttribute('aria-controls')).hidden = !active;
      if (active && focus) btn.focus();
    });
  }

  function resetNewAnalysis(tab) {
    state.draft = null;
    el.pasteForm.reset();
    clearErrors(el.pasteForm);
    el.linkForm.reset();
    clearErrors(el.linkForm);
    el.extractAlert.hidden = true;
    setExtracting(false);
    selectTab(tab || 'paste');
  }

  el.tabs.forEach(function (btn, index) {
    btn.addEventListener('click', function () { selectTab(btn.dataset.tab); });
    btn.addEventListener('keydown', function (event) {
      var keys = { ArrowRight: 1, ArrowLeft: -1 };
      var next = null;
      if (event.key in keys) next = el.tabs[(index + keys[event.key] + el.tabs.length) % el.tabs.length];
      if (event.key === 'Home') next = el.tabs[0];
      if (event.key === 'End') next = el.tabs[el.tabs.length - 1];
      if (next) { event.preventDefault(); selectTab(next.dataset.tab, true); }
    });
  });

  /* UC01/UC02 — colar notícia */
  el.pasteForm.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors(el.pasteForm);
    var article = readArticle(el.pasteForm);
    if (!article.text) {
      var textField = el.pasteForm.elements.namedItem('text');
      setFieldError(textField, 'Cole o texto da notícia para continuar.');
      textField.focus();
      return;
    }
    state.origin = 'paste';
    state.draft = article;
    openReview('');
  });

  /* UC03 — analisar com link
     Fase 1 (NEXUS_CONFIG.LINK_EXTRACTION = false): o link não é lido; ele vira
     a fonte da notícia e a pessoa cola o texto na revisão.
     Fase 2 (true): o servidor lê a página (POST /extract) e preenche os campos. */
  var manualLink = !window.NEXUS_CONFIG.LINK_EXTRACTION;
  var EXTRACT_LABEL = manualLink ? 'Continuar' : 'Extrair Dados';

  if (manualLink) {
    el.extractBtn.textContent = EXTRACT_LABEL;
    el.linkForm.elements.namedItem('url').placeholder = 'Insira o URL completo da matéria que deseja analisar';
    var linkHint = $('.hint', el.linkPanel);
    if (linkHint) linkHint.textContent = '*Nesta versão o Nexus ainda não lê o conteúdo do link. Na próxima etapa você cola o texto da notícia, e o link fica registrado como fonte.';
    var linkPreview = $('.preview', el.linkPanel);
    if (linkPreview) linkPreview.hidden = true;
  }

  function setExtracting(on) {
    el.extractBtn.disabled = on;
    el.extractBtn.textContent = on ? 'Extraindo…' : EXTRACT_LABEL;
    el.linkPanel.setAttribute('aria-busy', String(on));
    $$('.fake-input', el.linkPanel).forEach(function (node) { node.classList.toggle('is-loading', on); });
  }

  el.linkForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    clearErrors(el.linkForm);
    el.extractAlert.hidden = true;
    var input = el.linkForm.elements.namedItem('url');
    var url = safeUrl(input.value);
    if (!url) {
      setFieldError(input, 'Insira o link completo da matéria, começando com http:// ou https://.');
      input.focus();
      return;
    }
    if (manualLink) {
      // Fase 1: sem leitura do site, sem chamada ao servidor.
      state.origin = 'link';
      state.draft = pickArticle({ source: url.href });
      openReview('Cole abaixo o texto da notícia publicada nesse link. Título, autor e data são opcionais, mas ajudam na análise.', { manual: true });
      el.reviewForm.elements.namedItem('text').focus();
      return;
    }
    var renderId = state.renderId;
    setExtracting(true);
    try {
      var data = await API.extract(url.href);
      if (renderId !== state.renderId || state.screen !== 'new') return;
      state.origin = 'link';
      state.draft = pickArticle(data);
      if (!state.draft.source) state.draft.source = url.href;
      if (data && data.demo) {
        // Modo demonstração: não há extração real (veja js/api.js).
        openReview('No modo demonstração o Nexus não lê o conteúdo de links — isso é feito pelo servidor. Cole abaixo o texto da notícia e, se quiser, título, autor e data.', { manual: true });
        el.reviewForm.elements.namedItem('text').focus();
        return;
      }
      openReview(state.draft.text ? '' : 'Não conseguimos extrair o texto desta página. Cole o corpo da notícia no campo abaixo antes de confirmar.');
    } catch (error) {
      if (renderId !== state.renderId) return;
      showExtractAlert(error, url.href);
    } finally {
      setExtracting(false);
    }
  });

  function showExtractAlert(error, url) {
    var message = error && error.type === 'network'
      ? 'Não foi possível conectar ao servidor para ler o link. Tente de novo em instantes ou preencha os dados manualmente.'
      : 'Não conseguimos ler essa página. Ela pode estar fora do ar, ter paywall ou bloquear leitura automática. Preencha os dados manualmente.';
    $('.alert-text', el.extractAlert).textContent = message;
    el.extractAlert.dataset.url = url;
    el.extractAlert.hidden = false;
  }

  function fillManually() {
    var url = el.extractAlert.dataset.url || '';
    el.pasteForm.reset();
    clearErrors(el.pasteForm);
    el.pasteForm.elements.namedItem('source').value = url;
    el.extractAlert.hidden = true;
    selectTab('paste');
    el.pasteForm.elements.namedItem('text').focus();
  }

  /* ------------------------------------------------------------------------
     Revisão
     ------------------------------------------------------------------------ */
  function openReview(notice, opts) {
    var extracted = state.origin === 'link' && !(opts && opts.manual);
    clearErrors(el.reviewForm);
    fillArticle(el.reviewForm, state.draft);
    el.reviewTitle.textContent = extracted ? 'Confirme as informações extraídas' : 'Confirme as informações da notícia';
    $$('[data-extracted]', el.reviewForm).forEach(function (node) { node.hidden = !extracted; });
    el.reviewNotice.textContent = notice || '';
    el.reviewNotice.hidden = !notice;
    showView('review');
    setCrumb('Nova Análise');
    window.scrollTo(0, 0);
    focusHeading();
  }

  function reviewBack() {
    var current = readArticle(el.reviewForm);
    showView('new');
    if (state.origin === 'paste') {
      fillArticle(el.pasteForm, current);
      selectTab('paste');
    } else {
      state.draft = current;
      selectTab('link');
    }
    focusHeading();
  }

  el.reviewForm.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors(el.reviewForm);
    var article = readArticle(el.reviewForm);
    if (!article.text) {
      var textField = el.reviewForm.elements.namedItem('text');
      setFieldError(textField, 'O texto da notícia é obrigatório para a análise.');
      textField.focus();
      return;
    }
    state.draft = article;
    runAnalysis();
  });

  /* ------------------------------------------------------------------------
     Análise
     ------------------------------------------------------------------------ */
  function normalizeResult(raw) {
    raw = raw || {};
    var score = Math.max(0, Math.min(100, Math.round(Number(raw.score) || 0)));
    var points = Array.isArray(raw.points) ? raw.points.filter(function (p) { return p && p.title; }).map(function (p) {
      return { title: String(p.title), description: String(p.description || ''), excerpt: String(p.excerpt || '') };
    }) : [];
    var verdict = raw.verdict && raw.verdict.label
      ? {
          level: ['false', 'doubt', 'ok'].indexOf(raw.verdict.level) !== -1 ? raw.verdict.level : Analyzer.verdictFromScore(score).level,
          label: String(raw.verdict.label)
        }
      : Analyzer.verdictFromScore(score);
    return { score: score, verdict: verdict, points: points };
  }

  async function runAnalysis() {
    if (state.analyzing || !state.draft) return;
    state.analyzing = true;
    var renderId = state.renderId;
    var draft = Object.assign({}, state.draft);
    showView('loading');
    focusHeading();

    try {
      var id = uid();
      // Chamada ao servidor (ou à simulação): veja js/api.js.
      var raw = await API.analyze(draft, id);
      var record = {
        id: id,
        createdAt: Date.now(),
        origin: state.origin,
        article: draft,
        result: normalizeResult(raw),
        feedback: null
      };
      state.lastRecord = record;
      if (!Store.add(record)) {
        toast('A análise foi concluída, mas não foi possível salvá-la no histórico deste navegador.', 'error');
      }
      state.justCompleted[record.id] = true;

      if (renderId !== state.renderId) {
        // O usuário saiu da tela enquanto a análise rodava: só avisa.
        renderHistory();
        toast('Análise concluída e salva no histórico.', 'success');
        return;
      }
      state.draft = null;
      go('#/analise/' + encodeURIComponent(record.id));
    } catch (error) {
      if (renderId !== state.renderId) {
        toast('Não foi possível concluir a análise em segundo plano.', 'error');
        return;
      }
      el.errorText.textContent = error && error.type === 'network'
        ? 'Não foi possível conectar ao servidor. Os dados da notícia foram mantidos — tente de novo.'
        : 'O servidor respondeu com um erro' + (error && error.message ? ' (' + error.message + ')' : '') + '. Os dados da notícia foram mantidos — tente de novo.';
      showView('error');
      focusHeading();
    } finally {
      state.analyzing = false;
    }
  }

  /* ------------------------------------------------------------------------
     Resultado
     ------------------------------------------------------------------------ */
  function renderResult(record) {
    var article = record.article;
    var result = record.result;
    var source = safeUrl(article.source);

    var meta = [
      ['Autor', article.author ? escapeHTML(article.author) : 'Não informado'],
      ['Data', article.date ? escapeHTML(article.date) : 'Não informada'],
      ['Fonte', source
        ? '<a href="' + escapeHTML(source.href) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(source.hostname.replace(/^www\./, '')) + '</a>'
        : (article.source ? escapeHTML(article.source) : 'Não informada')]
    ];

    var pointsHTML = result.points.length
      ? '<ol class="points">' + result.points.map(function (p, i) {
          return '<li class="point">' +
            '<span class="point-num" aria-hidden="true">' + (i + 1) + '</span>' +
            '<div>' +
              '<h3>' + escapeHTML(p.title) + '</h3>' +
              (p.description ? '<p>' + escapeHTML(p.description) + '</p>' : '') +
              (p.excerpt ? '<q class="point-quote">' + escapeHTML(p.excerpt) + '</q>' : '') +
            '</div>' +
          '</li>';
        }).join('') + '</ol>'
      : '<p class="points points-empty">Nenhum ponto suspeito foi encontrado. Mesmo assim, confira a notícia em outros veículos antes de compartilhar.</p>';

    el.result.innerHTML =
      '<div class="verdict verdict--' + result.verdict.level + '">' +
        '<span class="verdict-badge">' + escapeHTML(result.verdict.label) + '</span>' +
        '<div>' +
          '<span class="verdict-caption">Grau de Confiança do Veredicto</span>' +
          '<p class="verdict-score">' + result.score + '% de probabilidade de inconsistência</p>' +
        '</div>' +
      '</div>' +
      '<article class="analysed" aria-labelledby="analysed-title">' +
        '<h1 id="analysed-title" class="analysed-title" tabindex="-1" data-focus>' + escapeHTML(articleTitle(article)) + '</h1>' +
        (article.subtitle ? '<p class="analysed-sub">' + escapeHTML(article.subtitle) + '</p>' : '') +
        '<dl class="analysed-meta">' + meta.map(function (m) {
          return '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>';
        }).join('') + '</dl>' +
        '<details><summary>Ver texto analisado</summary><div class="analysed-text">' + escapeHTML(article.text) + '</div></details>' +
      '</article>' +
      '<h2 class="block-title">Pontos Suspeitos Detectados</h2>' +
      pointsHTML +
      '<section class="feedback" id="feedback-section" aria-labelledby="feedback-title"></section>';

    renderFeedbackSection(record);
  }

  /* ------------------------------------------------------------------------
     Avaliação (UC07 na página, UC08 no pop-up)
     ------------------------------------------------------------------------ */
  function questionHTML(q, prefix, opts) {
    opts = opts || {};
    var labelId = prefix + '-' + q.key + '-label';
    var label = opts.modal ? (opts.index + 1) + '. ' + q.modalLabel : q.label;
    return '<div class="question" role="radiogroup" aria-labelledby="' + labelId + '" data-key="' + q.key + '">' +
      '<p class="question-label" id="' + labelId + '">' + escapeHTML(label) + '</p>' +
      '<div class="choices">' + q.options.map(function (opt) {
        var checked = opts.answers && opts.answers[q.key] === opt[0];
        return '<label class="choice"><input type="radio" name="' + prefix + '-' + q.key + '" value="' + opt[0] + '"' +
          (checked ? ' checked' : '') + (opts.disabled ? ' disabled' : '') + '><span>' + opt[1] + '</span></label>';
      }).join('') + '</div>' +
      '<p class="question-error">Escolha uma opção.</p>' +
    '</div>';
  }

  function readAnswers(form, prefix) {
    var answers = {};
    var missing = [];
    QUESTIONS.forEach(function (q) {
      var checked = form.querySelector('input[name="' + prefix + '-' + q.key + '"]:checked');
      if (checked) answers[q.key] = checked.value;
      else missing.push(q.key);
    });
    return { answers: answers, missing: missing };
  }

  function markMissing(form, missing) {
    $$('.question', form).forEach(function (node) {
      node.classList.toggle('is-missing', missing.indexOf(node.dataset.key) !== -1);
    });
  }

  async function saveFeedback(id, answers) {
    await API.sendFeedback(id, answers);
    var feedback = { answers: answers, sentAt: Date.now() };
    Store.update(id, { feedback: feedback });
    if (state.lastRecord && state.lastRecord.id === id) state.lastRecord.feedback = feedback;
    return feedback;
  }

  function renderFeedbackSection(record) {
    var section = $('#feedback-section');
    if (!section) return;
    var done = !!record.feedback;
    section.innerHTML =
      '<h2 id="feedback-title">Avaliação e Feedback</h2>' +
      '<p class="feedback-intro">Sua contribuição melhora continuamente a inteligência dos nossos modelos de fact-checking.</p>' +
      '<form class="questions" id="feedback-form" novalidate>' +
        QUESTIONS.map(function (q) {
          return questionHTML(q, 'fb', { answers: done ? record.feedback.answers : null, disabled: done });
        }).join('') +
        '<div class="feedback-foot">' +
          (done
            ? '<p class="feedback-done" role="status" tabindex="-1">' + ICONS.check + 'Avaliação registrada com sucesso!</p>'
            : '<button type="submit" class="btn btn-primary">Enviar Avaliação</button>') +
        '</div>' +
      '</form>';
    if (!done) bindFeedbackForm($('#feedback-form'), record.id);
  }

  function bindFeedbackForm(form, id) {
    form.addEventListener('change', function (event) {
      var question = event.target.closest('.question');
      if (question) question.classList.remove('is-missing');
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var read = readAnswers(form, 'fb');
      markMissing(form, read.missing);
      if (read.missing.length) {
        var firstMissing = form.querySelector('.question.is-missing input');
        if (firstMissing) firstMissing.focus();
        return;
      }
      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Enviando…';
      try {
        await saveFeedback(id, read.answers);
        if (state.view.name === 'result' && state.view.id === id) {
          renderFeedbackSection(getRecord(id) || { feedback: { answers: read.answers } });
          var done = $('.feedback-done');
          if (done) done.focus();
        }
      } catch (error) {
        // Mantém as opções marcadas para o usuário reenviar.
        button.disabled = false;
        button.textContent = 'Enviar Avaliação';
        toast('Sem conexão com o servidor. Suas respostas foram mantidas — tente enviar de novo.', 'error');
      }
    });
  }

  // Pop-up (UC08). Resolve quando o modal fecha — enviado ou dispensado.
  function openFeedbackDialog(id) {
    var dialog = el.feedbackDlg;
    var form = el.feedbackDlgForm;
    var first = QUESTIONS[0];
    var rest = QUESTIONS.slice(1);

    $('#fb-dlg-questions').innerHTML =
      questionHTML(first, 'dlg', { modal: true, index: 0 }) +
      '<div class="fb-more" id="fb-more" hidden>' +
        rest.map(function (q, i) { return questionHTML(q, 'dlg', { modal: true, index: i + 1 }); }).join('') +
      '</div>';

    return new Promise(function (resolve) {
      function onChange(event) {
        var question = event.target.closest('.question');
        if (question) question.classList.remove('is-missing');
        if (event.target.name === 'dlg-' + first.key) $('#fb-more').hidden = false;
      }

      function onSubmit(event) {
        event.preventDefault();
        var read = readAnswers(form, 'dlg');
        if (read.missing.length) {
          if (read.missing.indexOf(first.key) === -1) $('#fb-more').hidden = false;
          markMissing(form, read.missing);
          var firstMissing = form.querySelector('.question.is-missing input');
          if (firstMissing) firstMissing.focus();
          return;
        }
        dialog.close('sent');
        // Envio em segundo plano: a navegação continua sem esperar.
        saveFeedback(id, read.answers).catch(function () {
          toast('Não foi possível enviar sua avaliação agora. Você pode avaliar de novo pela página da análise.', 'error');
        });
      }

      form.addEventListener('change', onChange);
      form.addEventListener('submit', onSubmit);
      dialog.addEventListener('close', function () {
        form.removeEventListener('change', onChange);
        form.removeEventListener('submit', onSubmit);
        resolve(dialog.returnValue);
      }, { once: true });

      dialog.returnValue = '';
      closeSidebar(); // no mobile, a gaveta não fica aberta atrás do pop-up
      dialog.showModal();
    });
  }

  /* ------------------------------------------------------------------------
     Modal de confirmação genérico
     ------------------------------------------------------------------------ */
  function confirmDialog(opts) {
    var dialog = el.confirmDlg;
    $('#confirm-title').textContent = opts.title;
    $('#confirm-text').textContent = opts.text;
    $('#confirm-ok').textContent = opts.confirmLabel || 'Confirmar';
    return new Promise(function (resolve) {
      dialog.addEventListener('close', function () {
        resolve(dialog.returnValue === 'confirm');
      }, { once: true });
      dialog.returnValue = '';
      dialog.showModal();
      $('#confirm-cancel').focus();
    });
  }

  // Clique fora da caixa (no fundo escurecido) fecha qualquer modal.
  $$('dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close('dismiss');
    });
  });

  /* ------------------------------------------------------------------------
     Formulário de contato
     ------------------------------------------------------------------------ */
  el.contactForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    var form = el.contactForm;
    clearErrors(form);
    var status = $('.form-status', form);
    status.textContent = '';

    var name = form.elements.namedItem('name');
    var email = form.elements.namedItem('email');
    var message = form.elements.namedItem('message');
    var invalid = null;

    if (!name.value.trim()) { setFieldError(name, 'Informe seu nome.'); invalid = invalid || name; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setFieldError(email, 'Informe um e-mail válido, como nome@exemplo.com.'); invalid = invalid || email; }
    if (message.value.trim().length < 10) { setFieldError(message, 'Escreva sua mensagem (pelo menos 10 caracteres).'); invalid = invalid || message; }
    if (invalid) { invalid.focus(); return; }

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Enviando…';
    try {
      await API.sendContact({ name: name.value.trim(), email: email.value.trim(), message: message.value.trim() });
      form.reset();
      status.textContent = 'Mensagem enviada. A equipe responde no e-mail informado.';
    } catch (error) {
      toast('Não foi possível enviar sua mensagem agora. Tente de novo em instantes.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Enviar';
    }
  });

  /* ------------------------------------------------------------------------
     Eventos globais
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var target = event.target;

    var dismiss = target.closest('[data-dismiss]');
    if (dismiss) { dismiss.closest('dialog').close('dismiss'); return; }

    var del = target.closest('[data-delete]');
    if (del) { event.preventDefault(); deleteAnalysis(del.dataset.delete); return; }

    if (target.closest('.history-link')) { closeSidebar(); return; }

    var anchor = target.closest('a[data-scroll]');
    if (anchor) { event.preventDefault(); scrollToSection(anchor.getAttribute('href').slice(1)); return; }

    var skip = target.closest('[data-skip]');
    if (skip) {
      event.preventDefault();
      var main = el.home.hidden ? ($('#view-' + state.screen + ' [data-focus]') || $('#app-main')) : $('#home-main');
      main.focus();
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    switch (actionEl.dataset.action) {
      case 'new': event.preventDefault(); go('#/nova'); break;
      case 'clear-history': clearHistory(); break;
      case 'review-back': reviewBack(); break;
      case 'retry': runAnalysis(); break;
      case 'error-back': showView('review'); focusHeading(); break;
      case 'retry-extract': el.linkForm.requestSubmit(); break;
      case 'fill-manually': fillManually(); break;
      case 'open-sidebar': openSidebar(); break;
      case 'close-sidebar': closeSidebar(); el.menuBtn.focus(); break;
      case 'privacy': el.privacyDlg.showModal(); break;
    }
  });

  // Limpa o erro de um campo assim que o usuário volta a digitar.
  document.addEventListener('input', function (event) {
    if (event.target.closest && event.target.closest('.field.has-error')) clearFieldError(event.target);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && el.sidebar.classList.contains('is-open')) {
      closeSidebar();
      el.menuBtn.focus();
    }
  });

  // Mantém o histórico em sincronia se outra aba alterar o localStorage.
  window.addEventListener('storage', function () { if (!el.app.hidden) renderHistory(); });

  /* ------------------------------------------------------------------------
     Inicialização
     ------------------------------------------------------------------------ */
  function init() {
    el.demoBadge.hidden = !API.isDemo;
    $$('[data-year]').forEach(function (node) { node.textContent = new Date().getFullYear(); });
    window.addEventListener('hashchange', onHashChange);

    var route = parseRoute();
    render(route || { name: 'home' });
    if (!route && window.location.hash.length > 1) scrollToSection(window.location.hash.slice(1));

    // Atualiza os "Há X minutos" do histórico.
    setInterval(function () { if (!el.app.hidden) renderHistory(); }, 60000);

    if (!Store.persistent) {
      console.info('[Nexus] localStorage indisponível: o histórico vale apenas para esta sessão.');
    }
  }

  init();
})();
