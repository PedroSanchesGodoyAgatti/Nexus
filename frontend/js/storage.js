/* ==========================================================================
   Nexus — histórico local (localStorage)
   Se o navegador bloquear o localStorage (modo privado restrito, iframe
   sandbox etc.), o histórico passa a valer só para a sessão atual.
   ========================================================================== */
window.NexusStorage = (function () {
  'use strict';

  var cfg = window.NEXUS_CONFIG;
  var KEY = cfg.STORAGE_KEY;
  var memory = [];

  var persistent = (function () {
    try {
      var probe = '__nexus_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  })();

  // Descarta registros incompletos ou corrompidos.
  function isValid(record) {
    return !!record &&
      typeof record.id === 'string' &&
      typeof record.createdAt === 'number' &&
      !!record.article && typeof record.article.text === 'string' &&
      !!record.result && Array.isArray(record.result.points);
  }

  function readAll() {
    if (!persistent) return memory.slice();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return [];
      var data = JSON.parse(raw);
      return Array.isArray(data) ? data.filter(isValid) : [];
    } catch (e) {
      console.warn('[Nexus] Histórico local ilegível; ignorando os dados salvos.', e);
      return [];
    }
  }

  function writeAll(list) {
    if (!persistent) { memory = list.slice(); return true; }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      console.warn('[Nexus] Não foi possível gravar no localStorage.', e);
      return false;
    }
  }

  function list() {
    return readAll().sort(function (a, b) { return b.createdAt - a.createdAt; });
  }

  function get(id) {
    return readAll().find(function (r) { return r.id === id; }) || null;
  }

  function add(record) {
    var all = list();
    all.unshift(record);
    return writeAll(all.slice(0, cfg.MAX_HISTORY));
  }

  function update(id, patch) {
    var all = readAll();
    var i = all.findIndex(function (r) { return r.id === id; });
    if (i < 0) return false;
    all[i] = Object.assign({}, all[i], patch);
    return writeAll(all);
  }

  function remove(id) {
    return writeAll(readAll().filter(function (r) { return r.id !== id; }));
  }

  function clear() {
    if (!persistent) { memory = []; return true; }
    try { window.localStorage.removeItem(KEY); return true; } catch (e) { return false; }
  }

  return {
    persistent: persistent,
    list: list,
    get: get,
    add: add,
    update: update,
    remove: remove,
    clear: clear
  };
})();
