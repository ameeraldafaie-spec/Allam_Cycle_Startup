/**
 * Allam Cycle Suite — Shared Studio UI, Themes & Global Sync Module
 * Used by Studios 01–05 alongside allam_data.js and allam_chart_engine.js.
 */
(function (global) {
  'use strict';

  const SESSION_DATA_KEY = 'allam_suite_live_override_v1';

  const RANGE_MAP = { all: [0, 10], fired: [1, 10], ramp: [2, 8], high: [5, 10] };
  const MILESTONE_PHASES = new Set([0, 1, 5, 6, 9, 10]);

  const REGIMES = [
    { key: 'P0',    startP: 0,  endP: 0,  shortLabel: 'P0',         fullLabel: 'P0',                                    fill: 'rgba(148, 163, 184, 0.13)', stripBg: '#f1f5f9', stripBorder: '#94a3b8', textColor: '#475569' },
    { key: 'P1',    startP: 1,  endP: 1,  shortLabel: 'P1',         fullLabel: 'P1 (FSNL)',                             fill: 'rgba(99, 102, 241, 0.10)',  stripBg: '#eef2ff', stripBorder: '#818cf8', textColor: '#4338ca' },
    { key: 'P2-P8', startP: 2,  endP: 8,  shortLabel: 'P2–P8',      fullLabel: 'P2–P8: Part-Load Ramp (ASU Decoupled)', fill: 'rgba(148, 163, 184, 0.10)', stripBg: '#f1f5f9', stripBorder: '#94a3b8', textColor: '#334155' },
    { key: 'P9',    startP: 9,  endP: 9,  shortLabel: 'P9 (Dec.)',  fullLabel: 'P9 (ASU Decoupled)',                    fill: 'rgba(250, 204, 21, 0.20)',  stripBg: '#fef9c3', stripBorder: '#eab308', textColor: '#a16207' },
    { key: 'P10',   startP: 10, endP: 10, shortLabel: 'P10 (Ref.)', fullLabel: 'P10 (Reference Point)',                 fill: 'rgba(14, 165, 233, 0.16)',  stripBg: '#e0f2fe', stripBorder: '#0284c7', textColor: '#0369a1' }
  ];

  const EXPORT_PRESETS = {
    'thesis-4x3':   { width: 2400, height: 1800, scale: 2.15, tag: 'Thesis_4x3_300DPI' },
    'slide-16x9':   { width: 2560, height: 1440, scale: 2.05, tag: 'Slide_16x9_QHD' },
    'journal-1col': { width: 1063, height: 800,  scale: 1.15, tag: 'Journal_1Col_90mm_300DPI' },
    'journal-2col': { width: 2244, height: 1120, scale: 1.80, tag: 'Journal_2Col_190mm_300DPI' }
  };

  // Unified 4-Theme Palette (Web, Viva Slide, Okabe-Ito Journal Print, B&W Monochrome)
  const THEMES = {
    web: {
      name: 'Web',
      blue: '#1d4ed8', navy: '#1e3a8a', sky: '#0284c7', indigo: '#4338ca', violet: '#7c3aed',
      teal: '#0f766e', emerald: '#059669', amber: '#d97706', red: '#dc2626', rose: '#be123c', slate: '#64748b', dark: '#0f172a',
      p0: '#64748b', p1: '#4f46e5', p9: '#d97706', p10: '#0284c7',
      fillRed: 'rgba(220, 38, 38, 0.12)', fillSky: 'rgba(14, 165, 233, 0.22)',
      fillTeal: 'rgba(15, 118, 110, 0.14)', fillIndigo: 'rgba(67, 56, 202, 0.16)', fillTol: 'rgba(16, 185, 129, 0.10)',
      stageCols: ['#1e3a8a', '#2563eb', '#0284c7', '#059669', '#d97706', '#e11d48'],
      phaseCols: { ref: '#0f172a', p10: '#0284c7', p9: '#d97706', p8: '#7c3aed', p7: '#6366f1', p6: '#0d9488', p5: '#059669', p4: '#65a30d', p3: '#ca8a04', p2: '#ea580c', p1: '#e11d48', p0: '#64748b' },
      spine: '#334155', grid: '#e2e8f0', zeroGrid: '#475569', divider: '#0284c7', dividerText: '#0369a1',
      lineW: 2.5, ptR: 5.0, fontBump: 1.0, plotBox: false, isBW: false
    },
    viva: {
      name: 'Viva Slide',
      blue: '#1e40af', navy: '#1e3a8a', sky: '#0369a1', indigo: '#3730a3', violet: '#6d28d9',
      teal: '#0d9488', emerald: '#047857', amber: '#b45309', red: '#b91c1c', rose: '#9f1239', slate: '#475569', dark: '#0f172a',
      p0: '#475569', p1: '#4338ca', p9: '#d97706', p10: '#0284c7',
      fillRed: 'rgba(185, 28, 28, 0.14)', fillSky: 'rgba(2, 132, 199, 0.24)',
      fillTeal: 'rgba(13, 148, 136, 0.16)', fillIndigo: 'rgba(55, 48, 163, 0.18)', fillTol: 'rgba(16, 185, 129, 0.13)',
      stageCols: ['#1e3a8a', '#1d4ed8', '#0369a1', '#047857', '#b45309', '#be123c'],
      phaseCols: { ref: '#0f172a', p10: '#0369a1', p9: '#b45309', p8: '#6d28d9', p7: '#4f46e5', p6: '#0f766e', p5: '#047857', p4: '#4d7c0f', p3: '#a16207', p2: '#c2410c', p1: '#be123c', p0: '#475569' },
      spine: '#0f172a', grid: '#cbd5e1', zeroGrid: '#0f172a', divider: '#0284c7', dividerText: '#0369a1',
      lineW: 3.1, ptR: 6.0, fontBump: 1.12, plotBox: false, isBW: false
    },
    journal: {
      name: 'Journal Print',
      blue: '#0072B2', navy: '#0072B2', sky: '#56B4E9', indigo: '#332288', violet: '#332288',
      teal: '#009E73', emerald: '#009E73', amber: '#E69F00', red: '#D55E00', rose: '#CC79A7', slate: '#595959', dark: '#000000',
      p0: '#595959', p1: '#332288', p9: '#E69F00', p10: '#0072B2',
      fillRed: 'rgba(213, 94, 0, 0.10)', fillSky: 'rgba(86, 180, 233, 0.22)',
      fillTeal: 'rgba(0, 158, 115, 0.11)', fillIndigo: 'rgba(51, 34, 136, 0.12)', fillTol: 'rgba(0, 158, 115, 0.08)',
      stageCols: ['#332288', '#0072B2', '#56B4E9', '#009E73', '#E69F00', '#D55E00'],
      phaseCols: { ref: '#000000', p10: '#0072B2', p9: '#E69F00', p8: '#CC79A7', p7: '#56B4E9', p6: '#009E73', p5: '#009E73', p4: '#737373', p3: '#D55E00', p2: '#882255', p1: '#332288', p0: '#595959' },
      spine: '#000000', grid: '#d4d4d8', zeroGrid: '#000000', divider: '#000000', dividerText: '#000000',
      lineW: 2.3, ptR: 4.7, fontBump: 1.0, plotBox: true, isBW: false
    },
    bw: {
      name: 'B&W Print',
      blue: '#171717', navy: '#000000', sky: '#525252', indigo: '#262626', violet: '#404040',
      teal: '#404040', emerald: '#262626', amber: '#737373', red: '#000000', rose: '#525252', slate: '#737373', dark: '#000000',
      p0: '#737373', p1: '#404040', p9: '#525252', p10: '#000000',
      fillRed: 'rgba(0, 0, 0, 0.08)', fillSky: 'rgba(0, 0, 0, 0.12)',
      fillTeal: 'rgba(0, 0, 0, 0.08)', fillIndigo: 'rgba(0, 0, 0, 0.12)', fillTol: 'rgba(0, 0, 0, 0.06)',
      stageCols: ['#000000', '#262626', '#404040', '#595959', '#737373', '#969696'],
      phaseCols: { ref: '#000000', p10: '#000000', p9: '#404040', p8: '#525252', p7: '#666666', p6: '#737373', p5: '#525252', p4: '#737373', p3: '#808080', p2: '#8c8c8c', p1: '#262626', p0: '#737373' },
      spine: '#000000', grid: '#d4d4d8', zeroGrid: '#000000', divider: '#000000', dividerText: '#000000',
      lineW: 2.2, ptR: 4.6, fontBump: 1.0, plotBox: true, isBW: true
    }
  };

  function getTheme(key) {
    return THEMES[key] || THEMES.web;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function phaseShortTag(p) {
    if (p === 1) return 'P1 (FSNL)';
    if (p === 9) return 'P9 (ASU Decoupled)';
    if (p === 10) return 'P10 (Reference Point)';
    return `P${p}`;
  }

  function buildDefaultVisibility(schema) {
    const vis = {};
    Object.keys(schema).forEach(ck => {
      vis[ck] = { series: {}, elements: {} };
      (schema[ck].series || []).forEach(s => { vis[ck].series[s.key] = s.def; });
      (schema[ck].elements || []).forEach(e => { vis[ck].elements[e.key] = e.def; });
    });
    return vis;
  }

  function getSuiteData() {
    try {
      const cached = sessionStorage.getItem(SESSION_DATA_KEY);
      if (cached) return JSON.parse(cached);
    } catch (_) {}
    return global.ALLAM_SUITE || null;
  }

  // Load shared suite_config.js (fresh no-store fetch on HTTP/HTTPS, window fallback offline)
  let _cachedSuiteConfig = null;
  async function loadSuiteConfig(forceFresh = false) {
    if (_cachedSuiteConfig && !forceFresh) return _cachedSuiteConfig;
    const fallback = (global.ALLAM_SUITE_CONFIG && typeof global.ALLAM_SUITE_CONFIG === 'object')
      ? global.ALLAM_SUITE_CONFIG
      : {};
    if (typeof window !== 'undefined' && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      try {
        const resp = await fetch(`./suite_config.js?t=${Date.now()}`, { cache: 'no-store' });
        if (resp.ok) {
          const text = await resp.text();
          const m = text.match(/\/\*__SUITE_CONFIG_START__\*\/([\s\S]*?)\/\*__SUITE_CONFIG_END__\*\//);
          if (m && m[1]) {
            const parsed = JSON.parse(m[1]);
            global.ALLAM_SUITE_CONFIG = parsed;
            _cachedSuiteConfig = parsed;
            return parsed;
          }
        }
      } catch (_) {}
    }
    _cachedSuiteConfig = fallback;
    return fallback;
  }

  function getHiddenSubsections(studioId, configObj) {
    const sid = String(studioId || '').padStart(2, '0');
    const cfg = (configObj && typeof configObj === 'object')
      ? configObj
      : ((global.ALLAM_SUITE_CONFIG && typeof global.ALLAM_SUITE_CONFIG === 'object') ? global.ALLAM_SUITE_CONFIG : {});
    const map = (cfg.hiddenSubsections && typeof cfg.hiddenSubsections === 'object') ? cfg.hiddenSubsections : cfg;
    const arr = (map && Array.isArray(map[sid])) ? map[sid] : ((map && Array.isArray(map[String(studioId)])) ? map[String(studioId)] : []);
    return new Set(arr.map(String));
  }

  function _setElHidden(el, hidden) {
    if (!el) return;
    if (hidden) {
      el.dataset.allamSubHidden = '1';
      el.style.setProperty('display', 'none', 'important');
      el.setAttribute('aria-hidden', 'true');
    } else if (el.dataset.allamSubHidden === '1') {
      delete el.dataset.allamSubHidden;
      el.style.removeProperty('display');
      el.removeAttribute('aria-hidden');
    }
  }

  function applySubsectionVisibility(studioId, sectionsMap, hiddenInput, opts = {}) {
    const items = Array.isArray(sectionsMap) ? sectionsMap : [];
    const hiddenSet = (hiddenInput instanceof Set)
      ? hiddenInput
      : new Set(Array.isArray(hiddenInput) ? hiddenInput.map(String) : Array.from(getHiddenSubsections(studioId, hiddenInput)));

    const visibleKeys = [];
    items.forEach(item => {
      const isHidden = hiddenSet.has(item.key);
      if (!isHidden) visibleKeys.push(item.key);

      const selectors = [];
      if (item.tabSelector) selectors.push(item.tabSelector);
      if (item.panelSelector) selectors.push(item.panelSelector);
      if (Array.isArray(item.extraSelectors)) selectors.push(...item.extraSelectors);
      selectors.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => _setElHidden(el, isHidden));
      });

      if (Array.isArray(item.optionValues) && item.optionValues.length) {
        item.optionValues.forEach(val => {
          document.querySelectorAll(`option[value="${String(val).replace(/"/g, '\"')}"]`).forEach(opt => {
            opt.hidden = isHidden;
            opt.disabled = isHidden;
          });
        });
      }
    });

    // Hide redundant tab bar when 0 or 1 subsection remains visible
    if (opts.tabBarSelector && opts.hideTabBarIfSingle !== false) {
      const hideBar = visibleKeys.length <= 1;
      document.querySelectorAll(opts.tabBarSelector).forEach(el => _setElHidden(el, hideBar));
    }

    // Ensure active subsection is visible; if hidden, switch to first visible subsection
    if (visibleKeys.length > 0) {
      const curKey = typeof opts.getActiveKey === 'function' ? opts.getActiveKey() : null;
      if (!curKey || hiddenSet.has(curKey)) {
        const firstKey = visibleKeys[0];
        if (typeof opts.activate === 'function') {
          opts.activate(firstKey);
        } else {
          const firstItem = items.find(i => i.key === firstKey);
          if (firstItem && firstItem.tabSelector) {
            const tabBtn = document.querySelector(firstItem.tabSelector);
            if (tabBtn && typeof tabBtn.click === 'function') tabBtn.click();
          }
        }
      }
    }

    if (typeof opts.onAfterApply === 'function') {
      opts.onAfterApply(visibleKeys, hiddenSet);
    }
    return { visibleKeys, hiddenSet };
  }

  function initSubsectionControl(studioId, sectionsMap, opts = {}) {
    const sid = String(studioId || '').padStart(2, '0');
    let lastHidden = new Set();

    const applyMap = hiddenMapOrSet => {
      const nextSet = (hiddenMapOrSet instanceof Set)
        ? hiddenMapOrSet
        : getHiddenSubsections(sid, hiddenMapOrSet);
      lastHidden = nextSet;
      return applySubsectionVisibility(sid, sectionsMap, nextSet, opts);
    };

    const focusSection = key => {
      if (!key || lastHidden.has(key)) return;
      if (typeof opts.activate === 'function') {
        opts.activate(key);
      } else {
        const match = (sectionsMap || []).find(i => i.key === key);
        if (match && match.tabSelector) {
          const tabBtn = document.querySelector(match.tabSelector);
          if (tabBtn && typeof tabBtn.click === 'function') tabBtn.click();
        }
      }
    };

    // Apply immediately from loaded suite_config.js (works standalone in New Tab & offline)
    loadSuiteConfig().then(cfg => {
      applyMap(cfg);
      try {
        const p = new URLSearchParams(window.location.search || '');
        const subParam = p.get('sub') || p.get('section');
        if (subParam) focusSection(subParam);
      } catch (_) {}
    });

    // Listen for live updates from parent index.html Admin Panel
    window.addEventListener('message', e => {
      const msg = e.data;
      if (!msg || typeof msg !== 'object' || msg.type !== 'ALLAM_SUITE_SYNC') return;
      if (msg.hiddenSubsections && typeof msg.hiddenSubsections === 'object') {
        applyMap(msg.hiddenSubsections);
      }
      if (msg.focusSubsection && (!msg.targetStudio || String(msg.targetStudio).padStart(2, '0') === sid)) {
        focusSection(msg.focusSubsection);
      }
    });

    return {
      apply: applyMap,
      focus: focusSection,
      getHidden: () => new Set(lastHidden)
    };
  }

  // Bidirectional postMessage sync with parent index.html
  function initSync({ studioId, onDataUpdate, onPhaseSync, onThemeSync, onVisibilitySync, onFocusSubsection } = {}) {
    window.addEventListener('message', e => {
      const msg = e.data;
      if (!msg || typeof msg !== 'object' || msg.type !== 'ALLAM_SUITE_SYNC') return;
      if (msg.suiteData && typeof onDataUpdate === 'function') onDataUpdate(msg.suiteData);
      if (msg.theme && typeof onThemeSync === 'function') onThemeSync(msg.theme);
      if (msg.phase !== undefined && typeof onPhaseSync === 'function') onPhaseSync(msg.phase);
      if (msg.hiddenSubsections && typeof onVisibilitySync === 'function') {
        const hSet = studioId ? getHiddenSubsections(studioId, msg.hiddenSubsections) : msg.hiddenSubsections;
        onVisibilitySync(hSet, Boolean(msg.adminUnlocked), msg.hiddenSubsections);
      }
      if (msg.focusSubsection && typeof onFocusSubsection === 'function') {
        if (!studioId || !msg.targetStudio || String(msg.targetStudio).padStart(2, '0') === String(studioId).padStart(2, '0')) {
          onFocusSubsection(msg.focusSubsection);
        }
      }
    });
    if (studioId && typeof onVisibilitySync === 'function') {
      loadSuiteConfig().then(cfg => {
        onVisibilitySync(getHiddenSubsections(studioId, cfg), false, cfg.hiddenSubsections || {});
      });
    }
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ALLAM_CHILD_READY' }, '*');
      }
    } catch (_) {}
  }

  function notifyParentPhase(phase) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ALLAM_PHASE_FROM_CHILD', phase }, '*');
      }
    } catch (_) {}
  }

  // Toast notification helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    const txt = document.getElementById('toastText');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-2');
    el.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-2');
      el.classList.remove('opacity-100', 'translate-y-0');
    }, 2400);
  }

  function autoResize(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }

  function copyToClipboard(text, okMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(okMsg || 'Copied to clipboard');
    } catch (err) {
      console.error('Clipboard error:', err);
      showToast('Copy failed — use Download button');
    }
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded ${filename}`);
  }

  // Grouped P0–P10 Phase Scrubber Pill Bar (Studios 01, 02, 03)
  function renderPhaseScrubber(barEl, { phases, visibleSet, pinnedP, onTogglePin, clearBtnEl }) {
    if (!barEl) return;
    barEl.innerHTML = '';
    const groups = [
      { ps: [0],               pill: 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200',    wrap: 'bg-slate-50 border-slate-200' },
      { ps: [1],               pill: 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100', wrap: 'bg-indigo-50/40 border-indigo-200/70' },
      { ps: [2,3,4,5,6,7,8],   pill: 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100',        wrap: 'bg-slate-100/80 border-slate-200' },
      { ps: [9],               pill: 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100',     wrap: 'bg-amber-50/60 border-amber-200' },
      { ps: [10],              pill: 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100',             wrap: 'bg-sky-50/60 border-sky-200' }
    ];

    groups.forEach((grp, gIdx) => {
      const w = document.createElement('div');
      w.className = `inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg border ${grp.wrap}`;
      grp.ps.forEach(p => {
        const d = phases[p];
        if (!d) return;
        const isPinned = pinnedP === p;
        const inVis = !visibleSet || visibleSet.has(p);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isPinned
          ? 'px-2 py-0.5 rounded-md text-[11px] font-bold font-mono bg-blue-600 text-white border border-blue-700 shadow-xs cursor-pointer transition'
          : `px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono border cursor-pointer transition ${grp.pill} ${inVis ? '' : 'opacity-40'}`;
        const tag = p === 1 ? ' FSNL' : (p === 9 ? ' (ASU Decoupled)' : (p === 10 ? ' (Reference Point)' : ''));
        btn.textContent = `P${p}${tag}`;
        btn.title = `P${p} · ${d.mode}`;
        btn.addEventListener('click', () => onTogglePin(p));
        w.appendChild(btn);
      });
      barEl.appendChild(w);
      if (gIdx === 3) {
        const sep = document.createElement('span');
        sep.className = 'text-sky-600 font-bold text-xs px-0.5 select-none';
        sep.textContent = '→';
        barEl.appendChild(sep);
      }
    });

    if (clearBtnEl) clearBtnEl.classList.toggle('hidden', pinnedP === null);
  }

  // Spotless Per-Chart Show / Hide Dropdown Popover (zero ghost legend items)
  function renderShowHideMenu(chartKey, { schema, vis, openDropdown, onToggleOpen, onChange, onReset, onClose }) {
    const host = document.querySelector(`[data-showhide-host="${chartKey}"]`);
    if (!host || !schema[chartKey]) return;
    const sc = schema[chartKey], cv = vis[chartKey];
    let hiddenCount = 0;
    (sc.series || []).forEach(s => { if (s.def && !cv.series[s.key]) hiddenCount++; });
    (sc.elements || []).forEach(e => { if (e.def && !cv.elements[e.key]) hiddenCount++; });
    const isOpen = openDropdown === chartKey;

    host.innerHTML = `
      <button type="button" data-sh-toggle="${chartKey}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
        hiddenCount > 0 ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }">
        <span>Show / Hide${hiddenCount > 0 ? ` (${hiddenCount} hidden)` : ''}</span>
        <span class="text-[9px] leading-none">&#9662;</span>
      </button>
      <div class="showhide-popover ${isOpen ? '' : 'hidden'} absolute right-0 mt-1.5 w-[268px] bg-white rounded-xl shadow-xl border border-slate-200 z-50 p-3 text-xs">
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Data Series</div>
        <div class="space-y-1.5 mb-3">
          ${(sc.series || []).map(s => `
            <label class="flex items-center gap-2 cursor-pointer select-none text-slate-700 hover:text-slate-950">
              <input type="checkbox" data-sh-type="series" data-sh-key="${s.key}" ${cv.series[s.key] ? 'checked' : ''} class="w-3.5 h-3.5 rounded text-blue-600 cursor-pointer shrink-0" />
              <span class="leading-tight text-[11.5px]">${s.label}</span>
            </label>
          `).join('')}
        </div>
        ${(sc.elements && sc.elements.length) ? `
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100">Chart Elements</div>
          <div class="space-y-1.5 mb-3">
            ${sc.elements.map(e => `
              <label class="flex items-center gap-2 cursor-pointer select-none text-slate-700 hover:text-slate-950">
                <input type="checkbox" data-sh-type="elements" data-sh-key="${e.key}" ${cv.elements[e.key] ? 'checked' : ''} class="w-3.5 h-3.5 rounded text-indigo-600 cursor-pointer shrink-0" />
                <span class="leading-tight text-[11.5px]">${e.label}</span>
              </label>
            `).join('')}
          </div>
        ` : ''}
        <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
          <button type="button" data-sh-reset="1" class="text-[11px] font-semibold text-blue-600 hover:text-blue-800 cursor-pointer">Reset / Show All</button>
          <button type="button" data-sh-close="1" class="text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer">Done</button>
        </div>
      </div>
    `;

    host.querySelector(`[data-sh-toggle="${chartKey}"]`).addEventListener('click', e => {
      e.stopPropagation();
      onToggleOpen(isOpen ? null : chartKey);
    });
    host.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', e => {
        e.stopPropagation();
        onChange(chartKey, cb.dataset.shType, cb.dataset.shKey, cb.checked);
      });
    });
    host.querySelector('[data-sh-reset="1"]').addEventListener('click', e => {
      e.stopPropagation();
      onReset(chartKey);
    });
    host.querySelector('[data-sh-close="1"]').addEventListener('click', e => {
      e.stopPropagation();
      onClose();
    });
    host.querySelector('.showhide-popover').addEventListener('click', e => e.stopPropagation());
  }

  // Reusable Slide-Over Settings Drawer HTML Generator (reduces per-studio boilerplate by ~120 lines)
  function mountSettingsDrawer(mountEl, opts = {}) {
    if (!mountEl) return;
    const {
      showRange = false,
      showRegimeToggle = false,
      showFlowUnits = false,
      showCallouts = true,
      calloutCharts = [],
      calloutTargetType = 'phase', // 'phase' | 'station' | 'param'
      calloutTargetOptions = [],
      csvButtonLabel = ''
    } = opts;

    const phaseOptsHtml = [
      'P0 · Zero Fuel flow', 'P1 · FSNL', 'P2 · 35% Ramp', 'P3 · 45% Ramp', 'P4 · 55% Ramp',
      'P5 · 65% Ramp', 'P6 · 75% Ramp', 'P7 · 85% Ramp', 'P8 · 95% Ramp', 'P9 (ASU Decoupled)', 'P10 (Reference Point)'
    ].map((lbl, i) => `<option value="${i}" ${i === 10 ? 'selected' : ''}>${lbl}</option>`).join('');

    const targetOptsHtml = calloutTargetOptions.length
      ? calloutTargetOptions.map(o => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`).join('')
      : phaseOptsHtml;

    mountEl.innerHTML = `
      <div id="drawerBackdrop" class="hidden fixed inset-0 bg-slate-900/35 z-40 transition-opacity no-print"></div>
      <aside id="settingsDrawer" class="fixed top-0 right-0 h-full w-full max-w-[375px] bg-white shadow-2xl border-l border-slate-200 z-50 transform translate-x-full transition-transform duration-200 flex flex-col no-print" aria-label="Figure Settings">
        <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Figure &amp; Export Studio</h2>
            <p class="text-[11px] text-slate-500">Applies live to screen, Print, 300-DPI PNG &amp; Vector SVG</p>
          </div>
          <button id="btnCloseSettings" type="button" class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer transition" aria-label="Close Settings">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
          <!-- 4-Way Visual Theme -->
          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Visual Theme</label>
            <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button type="button" data-theme="web" class="theme-pill py-1.5 rounded-md text-[11px] font-semibold bg-white text-slate-900 shadow-xs cursor-pointer transition">Web</button>
              <button type="button" data-theme="viva" class="theme-pill py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">Viva Slide</button>
              <button type="button" data-theme="journal" class="theme-pill py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">Journal Print</button>
              <button type="button" data-theme="bw" class="theme-pill py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">B&amp;W Print</button>
            </div>
            <p class="text-[10.5px] text-slate-500">Journal Print uses Okabe-Ito colorblind-safe colors; B&amp;W uses monochrome print styling + 4-sided frame.</p>
          </div>

          <!-- Data Labels -->
          <div class="space-y-1.5 pt-3 border-t border-slate-100">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Chart Data Labels</label>
            <div class="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button type="button" data-labelmode="off" class="labelmode-btn py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">Off</button>
              <button type="button" data-labelmode="milestones" class="labelmode-btn py-1.5 rounded-md text-[11px] font-semibold bg-white text-slate-900 shadow-xs cursor-pointer transition">Key Points</button>
              <button type="button" data-labelmode="all" class="labelmode-btn py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">All Points</button>
            </div>
          </div>

          ${showFlowUnits ? `
          <div class="space-y-1.5 pt-3 border-t border-slate-100">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Mass Flow Display Units</label>
            <div class="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button type="button" data-unit="kgh" class="unit-btn py-1.5 rounded-md text-[11px] font-semibold bg-white text-slate-900 shadow-xs cursor-pointer transition">kg/h (HBD)</button>
              <button type="button" data-unit="kgs" class="unit-btn py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">kg/s (SI)</button>
              <button type="button" data-unit="th" class="unit-btn py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition">t/h</button>
            </div>
          </div>` : ''}

          ${showRange ? `
          <div class="space-y-1.5 pt-3 border-t border-slate-100">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Phase Range Filter</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" data-range="all" class="range-btn px-2 py-1.5 rounded-lg border text-[11px] font-semibold bg-blue-50 border-blue-300 text-blue-900 cursor-pointer transition">All (P0–P10)</button>
              <button type="button" data-range="fired" class="range-btn px-2 py-1.5 rounded-lg border text-[11px] font-medium bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer transition">Fired (P1–P10)</button>
              <button type="button" data-range="ramp" class="range-btn px-2 py-1.5 rounded-lg border text-[11px] font-medium bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer transition">Ramp (P2–P8)</button>
              <button type="button" data-range="high" class="range-btn px-2 py-1.5 rounded-lg border text-[11px] font-medium bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer transition">High-Load (P5–P10)</button>
            </div>
          </div>` : ''}

          ${(showRegimeToggle || showCallouts) ? `
          <div class="space-y-2 pt-3 border-t border-slate-100">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Overlays &amp; Callouts</label>
            ${showRegimeToggle ? `
            <label class="flex items-center justify-between py-1 cursor-pointer select-none">
              <span class="font-medium text-slate-700">Regime Shading</span>
              <input id="toggleRegimeShading" type="checkbox" checked class="w-4 h-4 rounded text-blue-600 cursor-pointer" />
            </label>` : ''}
            ${showCallouts ? `
            <label class="flex items-center justify-between py-1 cursor-pointer select-none">
              <span class="font-medium text-slate-700">Global Callouts Switch</span>
              <input id="toggleCallouts" type="checkbox" checked class="w-4 h-4 rounded text-blue-600 cursor-pointer" />
            </label>
            <div class="flex items-center gap-2 pt-1">
              <button id="btnAddCallout" type="button" class="flex-1 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 font-semibold text-[11px] hover:bg-blue-100 cursor-pointer transition">+ Add Callout</button>
              <button id="btnResetCallouts" type="button" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium text-[11px] hover:bg-slate-50 cursor-pointer transition">Reset</button>
            </div>
            <form id="addCalloutForm" class="hidden p-2.5 rounded-lg border border-blue-200 bg-blue-50/60 space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[11px] text-blue-900">New Draggable Callout</span>
                <button id="btnCancelAddCallout" type="button" class="text-slate-500 hover:text-slate-900 text-xs font-bold cursor-pointer">&times;</button>
              </div>
              ${calloutCharts.length > 1 ? `
                <select id="newCalloutChart" class="w-full px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-semibold">
                  ${calloutCharts.map(c => `<option value="${escapeHtml(c.value)}">${escapeHtml(c.label)}</option>`).join('')}
                </select>` : `<input id="newCalloutChart" type="hidden" value="${escapeHtml((calloutCharts[0] && calloutCharts[0].value) || '')}" />`}
              <select id="newCalloutTarget" data-target-type="${calloutTargetType}" class="w-full px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-mono">
                ${targetOptsHtml}
              </select>
              <input id="newCalloutTitle" type="text" placeholder="Title (double-click later to edit)" class="w-full px-2 py-1 rounded border border-slate-300 bg-white text-[11px]" />
              <input id="newCalloutDetail" type="text" placeholder="Detail text (monospace)" class="w-full px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-mono" />
              <button type="submit" class="w-full py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] cursor-pointer transition">Place Callout</button>
            </form>` : ''}
          </div>` : ''}

          <!-- Export Controls -->
          <div class="space-y-2 pt-3 border-t border-slate-100">
            <label for="selectExportPreset" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Export Size Preset</label>
            <select id="selectExportPreset" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer">
              <option value="thesis-4x3" selected>Thesis 4:3 &middot; 2400&times;1800</option>
              <option value="slide-16x9">Slide 16:9 &middot; 2560&times;1440</option>
              <option value="journal-1col">Journal 1-Col 90mm &middot; 1063&times;800</option>
              <option value="journal-2col">Journal 2-Col 190mm &middot; 2244&times;1120</option>
            </select>
            <label class="flex items-start gap-2.5 p-2.5 rounded-lg border border-sky-200 bg-sky-50/70 cursor-pointer select-none">
              <input id="toggleJournalClean" type="checkbox" checked class="mt-0.5 w-4 h-4 rounded text-sky-600 cursor-pointer" />
              <div>
                <div class="font-semibold text-sky-950 flex items-center gap-1.5">
                  <span>Journal-Clean Export</span>
                  <span id="journalBadge" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sky-600 text-white">ON</span>
                </div>
                <div class="text-[10.5px] text-sky-800/80 mt-0.5">ON: Pure figure + visible callouts only. OFF: Thesis/Slide frame with title &amp; takeaway.</div>
              </div>
            </label>
          </div>
        </div>

        <div class="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
          <div class="flex items-center gap-2">
            <button id="btnDrawerPNG" type="button" class="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition">Export PNG</button>
            <button id="btnDrawerSVG" type="button" class="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition">Export SVG</button>
          </div>
          ${csvButtonLabel ? `<button id="btnDrawerCSV" type="button" class="w-full py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold cursor-pointer transition">${escapeHtml(csvButtonLabel)}</button>` : ''}
        </div>
      </aside>
    `;
  }

  function openDrawer() {
    const bd = document.getElementById('drawerBackdrop'), dr = document.getElementById('settingsDrawer');
    if (bd) bd.classList.remove('hidden');
    if (dr) dr.classList.remove('translate-x-full');
  }

  function closeDrawer() {
    const bd = document.getElementById('drawerBackdrop'), dr = document.getElementById('settingsDrawer');
    if (bd) bd.classList.add('hidden');
    if (dr) dr.classList.add('translate-x-full');
  }

  function syncPillGroup(selector, dataAttr, activeVal, activeCls, inactiveCls) {
    document.querySelectorAll(selector).forEach(b => {
      const act = b.dataset[dataAttr] === String(activeVal);
      b.className = act ? activeCls : inactiveCls;
    });
  }

  // Math helpers for Studio 01 (Willans line) and Studio 02 (80 bar pump/compressor physics fits)
  function computeOLS(pts) {
    if (!pts || pts.length < 2) return null;
    const n = pts.length;
    const sx = pts.reduce((a, p) => a + p.x, 0);
    const sy = pts.reduce((a, p) => a + p.y, 0);
    const sxy = pts.reduce((a, p) => a + p.x * p.y, 0);
    const sxx = pts.reduce((a, p) => a + p.x * p.x, 0);
    const denom = n * sxx - sx * sx;
    if (Math.abs(denom) < 1e-12) return null;
    const slope = (n * sxy - sx * sy) / denom;
    const intercept = (sy - slope * sx) / n;
    const meanY = sy / n;
    const ssTot = pts.reduce((a, p) => a + (p.y - meanY) ** 2, 0);
    const ssRes = pts.reduce((a, p) => a + (p.y - (slope * p.x + intercept)) ** 2, 0);
    const r2 = ssTot > 1e-12 ? (1 - ssRes / ssTot) : 1;
    return { slope, intercept, x0: Math.abs(slope) > 1e-12 ? -intercept / slope : 0, r2 };
  }

  function computeLogFit(xs, ys) {
    if (!xs || xs.length < 2) return null;
    const pts = xs.map((x, i) => ({ x: Math.log(x), y: ys[i] }));
    const res = computeOLS(pts);
    return res ? { a: res.slope, b: res.intercept, r2: res.r2 } : null;
  }

  global.ALLAM_UI = {
    RANGE_MAP,
    MILESTONE_PHASES,
    REGIMES,
    EXPORT_PRESETS,
    THEMES,
    getTheme,
    escapeHtml,
    phaseShortTag,
    buildDefaultVisibility,
    getSuiteData,
    loadSuiteConfig,
    getHiddenSubsections,
    applySubsectionVisibility,
    initSubsectionControl,
    initSync,
    notifyParentPhase,
    showToast,
    autoResize,
    copyToClipboard,
    downloadFile,
    renderPhaseScrubber,
    renderShowHideMenu,
    mountSettingsDrawer,
    openDrawer,
    closeDrawer,
    syncPillGroup,
    computeOLS,
    computeLogFit
  };
})(window);