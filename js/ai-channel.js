/* MY GEOGRAPHY — browser side of the dedicated DeepSeek AI channel.
 * Probes the DSH Host plugin on 127.0.0.1:17890-17899, keeps connection
 * state live, and exposes the model operations (generate + grade) plus the
 * drop-in library list for the My Libraries screen. */
(function () {
  'use strict';
  const cfg = window.MY_GEO_AI_CONFIG || { ports: [17890], token: '', version: 1 };
  const ports = Array.isArray(cfg.ports) && cfg.ports.length ? cfg.ports : [17890];
  const token = cfg.token || '';
  const listeners = new Set();
  let baseUrl = null;
  let inFlight = null;
  let timer = 0;
  let started = false;
  let state = {
    connected: false, reachable: false, reason: null,
    provider: null, model: null, modelName: null, vision: null,
  };

  function makeError(code, message) {
    const e = new Error(message || code);
    e.code = code;
    return e;
  }

  function emit() {
    for (const fn of Array.from(listeners)) {
      try { fn(state); } catch (err) { console.warn('[GeoAI] listener failed', err); }
    }
  }

  function setState(next) {
    const changed = JSON.stringify(next) !== JSON.stringify(state);
    state = next;
    if (changed) emit();
    return state;
  }

  async function checkPort(port) {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 1800);
    try {
      const res = await fetch('http://127.0.0.1:' + port + '/api/status', {
        method: 'GET',
        headers: { 'X-Geo-AI-Token': token },
        cache: 'no-store',
        signal: ctrl.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || !data.ok) return null;
      return { port, data };
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function probe() {
    if (inFlight) return inFlight;
    inFlight = (async () => {
      const results = await Promise.all(ports.map(checkPort));
      const found = results.find(Boolean);
      if (found) {
        baseUrl = 'http://127.0.0.1:' + found.port;
        return setState({
          connected: !!found.data.connected,
          reachable: true,
          reason: found.data.reason || null,
          provider: found.data.provider || null,
          model: found.data.model || null,
          modelName: found.data.modelName || found.data.model || null,
          vision: typeof found.data.vision === 'boolean' ? found.data.vision : null,
          inputModalities: Array.isArray(found.data.inputModalities) ? found.data.inputModalities : null,
          port: found.port,
          channelVersion: found.data.version || null,
          knowledge: found.data.knowledge || null,
          webSearchReady: typeof found.data.webSearchReady === 'boolean' ? found.data.webSearchReady : null,
          webSearchReadyRoute: typeof found.data.webSearchReadyRoute === 'boolean' ? found.data.webSearchReadyRoute : null,
          webSearchProviders: Array.isArray(found.data.webSearchProviders) ? found.data.webSearchProviders : null,
        });
      }
      baseUrl = null;
      return setState({
        connected: false, reachable: false, reason: null,
        provider: null, model: null, modelName: null, vision: null,
      });
    })();
    try { return await inFlight; } finally { inFlight = null; }
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (document.hidden) { schedule(2500); return; }
      await probe();
      schedule(state.connected ? 5000 : 2200);
    }, ms);
  }

  function startPolling() {
    if (started) return;
    started = true;
    probe().finally(() => schedule(state.connected ? 5000 : 2200));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) probe(); });
    window.addEventListener('focus', () => { probe(); });
  }

  function goOffline() {
    baseUrl = null;
    return setState({
      connected: false, reachable: false, reason: null,
      provider: null, model: null, modelName: null, vision: null,
    });
  }

  async function request(path, payload, timeoutMs) {
    if (!baseUrl) {
      const st = await probe();
      if (!st.connected) {
        if (st.reachable && st.reason) throw makeError('AI_NOT_AVAILABLE', st.reason);
        throw makeError('AI_NOT_CONNECTED', '您没有连接ai');
      }
    }
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), timeoutMs || 240000);
    let res;
    try {
      res = await fetch(baseUrl + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Geo-AI-Token': token },
        body: JSON.stringify(payload || {}),
        signal: ctrl.signal,
      });
    } catch (err) {
      clearTimeout(timeout);
      if (err && err.name === 'AbortError') throw makeError('AI_TIMEOUT', 'AI 响应超时，请稍后重试');
      goOffline();
      schedule(1000);
      throw makeError('AI_NOT_CONNECTED', '您没有连接ai');
    }
    clearTimeout(timeout);
    let data = null;
    try { data = await res.json(); } catch (_) { /* handled below */ }
    if (!res.ok || !data || !data.ok) {
      const detail = data && data.error ? data.error : {};
      const code = detail.code || 'AI_ERROR';
      const message = detail.message || 'AI 请求失败，请稍后重试';
      if (code === 'AI_NOT_CONNECTED') {
        setState({ ...state, connected: false, reachable: true, reason: message });
      }
      throw makeError(code, message);
    }
    return data;
  }

  async function generatePaper(plan) {
    return request('/api/generate-paper', {
      libraryId: plan.libraryId || null,
      examMode: plan.examMode || 'final',
      typeCounts: plan.typeCounts,
      perScore: plan.perScore,
      slotScores: plan.slotScores,
      timeLimit: plan.timeLimit,
      chapterWeights: plan.chapterWeights,
      priorityWeights: plan.priorityWeights,
      curatedRatio: plan.curatedRatio,
      locale: document.documentElement.lang || 'zh-CN',
    }, 420000);
  }

  async function gradeExam(payload) {
    return request('/api/grade', payload, 300000);
  }

  async function getLibraries() {
    if (!baseUrl) {
      const st = await probe();
      if (!st.connected) {
        if (st.reachable && st.reason) throw makeError('AI_NOT_AVAILABLE', st.reason);
        throw makeError('AI_NOT_CONNECTED', '您没有连接ai');
      }
    }
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 30000);
    let res, data = null;
    try {
      res = await fetch(baseUrl + '/api/libraries', {
        method: 'GET', headers: { 'X-Geo-AI-Token': token }, cache: 'no-store', signal: ctrl.signal,
      });
      try { data = await res.json(); } catch (_) { /* handled below */ }
    } catch (err) {
      clearTimeout(timeout);
      if (err && err.name === 'AbortError') throw makeError('AI_TIMEOUT', '读取题库列表超时');
      throw makeError('AI_NOT_CONNECTED', '您没有连接ai');
    }
    clearTimeout(timeout);
    if (!res.ok || !data || !data.ok) {
      const detail = data && data.error ? data.error : {};
      throw makeError(detail.code || 'LIBRARIES_ERROR', detail.message || '读取题库列表失败');
    }
    return data;
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getStatus() { return state; }
  function isConnected() { return !!state.connected; }
  async function ensureConnected() { const s = await probe(); return s; }

  window.GeoAI = {
    startPolling, probe, ensureConnected, onChange, getStatus, isConnected,
    generatePaper, gradeExam, getLibraries,
    _goOfflineForTest: goOffline,
  };
})();
