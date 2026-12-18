/**
 * Allam Cycle Suite — Studio 07 Planar PFD (Single-Shaft Brayton + Startup Motor + Diffuser & 3-Pass HRS)
 * Single-shaft coupling: Generator === 6-Stage sCO2 Turbine === Main CO2 Compressor (with P0 Startup Motor)
 * Exclusive ASU / Compressor thermal integration -> Recuperator; 3-Pass External HRS (Pre-Cool, 80-bar Liq., Pump IC).
 * Dynamic zone-anchored pipes, full editable fine print (_sub), per-phase overrides, fine-print scale & hide toggle.
 */
(function (global) {
  'use strict';

  const THEMES = {
    web: {
      name: 'Web Academic', bg: '#ffffff', text: '#0f172a', sub: '#475569', muted: '#94a3b8',
      hot: '#dc2626', warm: '#d97706', diffuser: '#7c3aed', cold: '#0284c7', dense: '#0f766e',
      fuel: '#b45309', o2: '#0d9488', heat: '#ea580c', bleed: '#be123c', shaft: '#1e293b',
      hrs: '#0369a1', hrsFill: '#f0f9ff', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#334155', recupFill: '#f8fafc', zoneHot: '#fef2f2', zoneCold: '#f0f9ff', zoneInt: '#fff7ed',
      idleFill: '#f8fafc', idleStroke: '#cbd5e1', idleText: '#94a3b8', pillBg: '#ffffff', strokeW: 2.2, fontBump: 1.0
    },
    viva: {
      name: 'Viva Slide', bg: '#ffffff', text: '#0f172a', sub: '#334155', muted: '#64748b',
      hot: '#b91c1c', warm: '#b45309', diffuser: '#6d28d9', cold: '#0369a1', dense: '#0f766e',
      fuel: '#92400e', o2: '#0d9488', heat: '#c2410c', bleed: '#9f1239', shaft: '#0f172a',
      hrs: '#075985', hrsFill: '#e0f2fe', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#0f172a', recupFill: '#f1f5f9', zoneHot: '#fee2e2', zoneCold: '#e0f2fe', zoneInt: '#ffedd5',
      idleFill: '#f1f5f9', idleStroke: '#94a3b8', idleText: '#64748b', pillBg: '#ffffff', strokeW: 2.7, fontBump: 1.07
    },
    journal: {
      name: 'Journal Print (Okabe-Ito)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#D55E00', warm: '#E69F00', diffuser: '#332288', cold: '#0072B2', dense: '#009E73',
      fuel: '#E69F00', o2: '#009E73', heat: '#D55E00', bleed: '#CC79A7', shaft: '#000000',
      hrs: '#0072B2', hrsFill: '#f0f7fc', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#fff7ed', zoneCold: '#f0f7fc', zoneInt: '#fefce8',
      idleFill: '#fafafa', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    },
    bw: {
      name: 'B&W Print (Monochrome)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#000000', warm: '#262626', diffuser: '#000000', cold: '#404040', dense: '#171717',
      fuel: '#262626', o2: '#404040', heat: '#000000', bleed: '#000000', shaft: '#000000',
      hrs: '#262626', hrsFill: '#f5f5f5', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#f5f5f5', zoneCold: '#ffffff', zoneInt: '#f5f5f5',
      idleFill: '#ffffff', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    }
  };

  const DEFAULT_Q_ASU_MW = 123;

  // Complete catalog of every editable box, zone, HRS pass, stream pill, and fine-print subtitle (_sub)
  // Note: eq_cooler ID is preserved for Water Separator so saved 07_pfd_config.js boxSizes stay valid.
  const LABEL_CATALOG = [
    { id: 'hud_regime',     group: 'Header & Footer',      label: 'Top Phase Regime Badge',        def: '' },
    { id: 'hud_metrics',    group: 'Header & Footer',      label: 'Top Metrics Summary Strip',     def: '' },
    { id: 'basis_bar',      group: 'Header & Footer',      label: 'Bottom Model Basis Footnote',   def: '' },

    { id: 'eq_comb',        group: 'Equipment Boxes',      label: 'Combustor Title',               def: 'Oxy-Fuel Combustor' },
    { id: 'eq_comb_sub',    group: 'Equipment Boxes',      label: 'Combustor Fine Print',          def: '100% CO₂ Lumped Basis', isSub: true },
    { id: 'eq_turb',        group: 'Equipment Boxes',      label: 'Turbine Title',                 def: '6-Stage sCO₂ Turbine' },
    { id: 'eq_turb_sub',    group: 'Equipment Boxes',      label: 'Turbine Fine Print',            def: '', isSub: true },
    { id: 'eq_diff',        group: 'Equipment Boxes',      label: 'Diffuser Title',                def: 'Diffuser' },
    { id: 'eq_diff_sub',    group: 'Equipment Boxes',      label: 'Diffuser Fine Print',           def: 'Static P/T Recovery', isSub: true },
    { id: 'eq_gen',         group: 'Equipment Boxes',      label: 'Generator Title',               def: 'Generator (η=98%)' },
    { id: 'eq_gen_sub',     group: 'Equipment Boxes',      label: 'Generator Fine Print',          def: '', isSub: true },
    { id: 'eq_comp',        group: 'Equipment Boxes',      label: 'Main CO₂ Compressor Title',     def: 'Main CO₂ Compressor' },
    { id: 'eq_comp_sub',    group: 'Equipment Boxes',      label: 'Compressor Fine Print',         def: '', isSub: true },
    { id: 'eq_motor',       group: 'Equipment Boxes',      label: 'Startup Motor Title',           def: 'Startup Motor' },
    { id: 'eq_motor_sub',   group: 'Equipment Boxes',      label: 'Startup Motor Fine Print',      def: '', isSub: true },
    { id: 'eq_cooler',      group: 'Equipment Boxes',      label: 'Water Separator Title',         def: 'Water Separator' },
    { id: 'eq_cooler_sub',  group: 'Equipment Boxes',      label: 'Water Separator Fine Print',    def: 'H₂O Knockout · Dry CO₂', isSub: true },
    { id: 'eq_pump',        group: 'Equipment Boxes',      label: '3-Stage sCO₂ Pump Title',       def: '3-Stage sCO₂ Pump' },
    { id: 'eq_pump_sub',    group: 'Equipment Boxes',      label: 'sCO₂ Pump Fine Print',          def: '', isSub: true },

    { id: 'eq_recup',       group: 'Recuperator Zones',    label: 'Recuperator Title',             def: 'Multi-Stream Recuperator' },
    { id: 'rz_hot',         group: 'Recuperator Zones',    label: 'Zone 1 Title (Hot Exhaust)',    def: 'Hot Exhaust Pass (LP CO₂)' },
    { id: 'rz_hot_sub',     group: 'Recuperator Zones',    label: 'Zone 1 Fine Print',             def: '', isSub: true },
    { id: 'rz_cool',        group: 'Recuperator Zones',    label: 'Zone 2 Title (Coolant / Heat)', def: 'Blade Coolant + ASU/Comp Heat' },
    { id: 'rz_cool_sub',    group: 'Recuperator Zones',    label: 'Zone 2 Fine Print',             def: '', isSub: true },
    { id: 'rz_cold',        group: 'Recuperator Zones',    label: 'Zone 3 Title (HP Recycle)',     def: 'HP Recycle & Diluent Pass' },
    { id: 'rz_cold_sub',    group: 'Recuperator Zones',    label: 'Zone 3 Fine Print',             def: '', isSub: true },

    { id: 'eq_hrs',         group: 'Heat Rejection (HRS)', label: 'HRS Manifold Title',            def: 'External Heat Rejection System (HRS) — 3-Pass Manifold' },
    { id: 'hrs_p1',         group: 'Heat Rejection (HRS)', label: 'HRS Pass 1 Title (Pre-Cool)',   def: 'Pass 1 · Pre-Comp / H₂O' },
    { id: 'hrs_p1_sub',     group: 'Heat Rejection (HRS)', label: 'HRS Pass 1 Fine Print',         def: '', isSub: true },
    { id: 'hrs_p2',         group: 'Heat Rejection (HRS)', label: 'HRS Pass 2 Title (80-bar Liq)', def: 'Pass 2 · 80-bar Liquefaction' },
    { id: 'hrs_p2_sub',     group: 'Heat Rejection (HRS)', label: 'HRS Pass 2 Fine Print',         def: '', isSub: true },
    { id: 'hrs_p3',         group: 'Heat Rejection (HRS)', label: 'HRS Pass 3 Title (Pump IC)',    def: 'Pass 3 · Pump Intercooling' },
    { id: 'hrs_p3_sub',     group: 'Heat Rejection (HRS)', label: 'HRS Pass 3 Fine Print',         def: '', isSub: true },
    { id: 'eq_hrs_sink',    group: 'Heat Rejection (HRS)', label: 'External Heat Sink Title',      def: 'External Heat Sink' },
    { id: 'eq_hrs_sink_sub',group: 'Heat Rejection (HRS)', label: 'External Heat Sink Fine Print', def: '', isSub: true },

    { id: 'eq_fuel',        group: 'Utilities & Feeds',    label: 'Fuel Supply / Comp. Title',     def: 'CH₄ Fuel Compressor' },
    { id: 'eq_fuel_sub',    group: 'Utilities & Feeds',    label: 'Fuel Supply Fine Print',        def: '', isSub: true },
    { id: 'eq_lox',         group: 'Utilities & Feeds',    label: 'Stored LOX / Backup O₂ Title',  def: 'Stored LOX / Backup O₂' },
    { id: 'eq_lox_sub',     group: 'Utilities & Feeds',    label: 'Stored LOX Fine Print',         def: '', isSub: true },
    { id: 'eq_preheat',     group: 'Utilities & Feeds',    label: 'External Preheat Title',        def: 'External Preheat Source' },
    { id: 'eq_preheat_sub', group: 'Utilities & Feeds',    label: 'External Preheat Fine Print',   def: '', isSub: true },
    { id: 'eq_asu',         group: 'Utilities & Feeds',    label: 'Integrated ASU Title',          def: 'Integrated ASU + Heat Recovery' },
    { id: 'eq_asu_sub',     group: 'Utilities & Feeds',    label: 'Integrated ASU Fine Print',     def: '', isSub: true },
    { id: 'eq_bleed',       group: 'Utilities & Feeds',    label: 'Loop Mass Bleed Title',         def: 'CO₂ Loop Bleed (V-CUS)' },
    { id: 'eq_bleed_sub',   group: 'Utilities & Feeds',    label: 'Loop Mass Bleed Fine Print',    def: '', isSub: true },

    { id: 'st_shaft',       group: 'Stream Labels',        label: 'Brayton Shaft Tag',             def: '' },
    { id: 'st_shaft_sub',   group: 'Stream Labels',        label: 'Brayton Shaft Fine Print',      def: '', isSub: true },
    { id: 'st_tit',         group: 'Stream Labels',        label: 'Stream 1: Turbine Inlet',       def: '' },
    { id: 'st_tit_sub',     group: 'Stream Labels',        label: 'Stream 1 Fine Print',           def: '', isSub: true },
    { id: 'st_s6',          group: 'Stream Labels',        label: 'Stream 2: S6 Exit',             def: '' },
    { id: 'st_s6_sub',      group: 'Stream Labels',        label: 'Stream 2 Fine Print',           def: '', isSub: true },
    { id: 'st_exh',         group: 'Stream Labels',        label: 'Stream 3: Diffuser Exit',       def: '' },
    { id: 'st_exh_sub',     group: 'Stream Labels',        label: 'Stream 3 Fine Print',           def: '', isSub: true },
    { id: 'st_qasu',        group: 'Stream Labels',        label: 'Stream 4: ASU Heat (Q_ASU)',    def: '' },
    { id: 'st_qasu_sub',    group: 'Stream Labels',        label: 'Stream 4 Fine Print',           def: '', isSub: true },
    { id: 'st_80bar',       group: 'Stream Labels',        label: 'Stream 5: 80 bar Suction',      def: '' },
    { id: 'st_80bar_sub',   group: 'Stream Labels',        label: 'Stream 5 Fine Print',           def: '', isSub: true },
    { id: 'st_hp_cold',     group: 'Stream Labels',        label: 'Stream 6: Pump Discharge',      def: '' },
    { id: 'st_hp_cold_sub', group: 'Stream Labels',        label: 'Stream 6 Fine Print',           def: '', isSub: true },
    { id: 'st_dil',         group: 'Stream Labels',        label: 'Stream 7: Diluent CO₂',         def: '' },
    { id: 'st_dil_sub',     group: 'Stream Labels',        label: 'Stream 7 Fine Print',           def: '', isSub: true },
    { id: 'st_blade',       group: 'Stream Labels',        label: 'Stream 8: Blade Coolant',       def: '' },
    { id: 'st_blade_sub',   group: 'Stream Labels',        label: 'Stream 8 Fine Print',           def: '', isSub: true },
    { id: 'st_qint',        group: 'Stream Labels',        label: 'Stream 9: Comp Heat (Q_rej)',   def: '' },
    { id: 'st_qint_sub',    group: 'Stream Labels',        label: 'Stream 9 Fine Print',           def: '', isSub: true },
    { id: 'st_bleed',       group: 'Stream Labels',        label: 'Stream 10: Bleed Flow',         def: '' },
    { id: 'st_bleed_sub',   group: 'Stream Labels',        label: 'Stream 10 Fine Print',          def: '', isSub: true },
    { id: 'st_hrs_p1',      group: 'Stream Labels',        label: 'Stream 11: HRS Pass 1',         def: '' },
    { id: 'st_hrs_p1_sub',  group: 'Stream Labels',        label: 'Stream 11 Fine Print',          def: '', isSub: true },
    { id: 'st_pump_ic',     group: 'Stream Labels',        label: 'Stream 12: Pump IC Loop',       def: '' },
    { id: 'st_pump_ic_sub', group: 'Stream Labels',        label: 'Stream 12 Fine Print',          def: '', isSub: true }
  ];

  // Auto-generate parent -> subtitle map for all elements that have a _sub fine-print entry
  const SUBTITLE_PAIRS = {};
  LABEL_CATALOG.forEach(item => {
    if (item.isSub && item.id.endsWith('_sub')) {
      SUBTITLE_PAIRS[item.id.slice(0, -4)] = item.id;
    }
  });

  // Center-locked base geometry on the 1280 x 808 canvas
  // Single-Shaft Brayton Spine at cy = 294: Generator === 6-Stage Turbine === Main CO2 Compressor
  // Startup Motor sits cleanly beneath Main CO2 Compressor (cy = 386) with zero crossed pipes
  const DEFAULT_BOXES = {
    hud_regime:  { cx: 204,  cy: 24,  w: 372, h: 28  },
    hud_metrics: { cx: 642,  cy: 24,  w: 472, h: 28  },
    eq_fuel:     { cx: 82,   cy: 90,  w: 126, h: 44  },
    eq_lox:      { cx: 82,   cy: 140, w: 126, h: 44  },
    eq_preheat:  { cx: 82,   cy: 190, w: 126, h: 44  },
    eq_comb:     { cx: 282,  cy: 134, w: 148, h: 84  },
    eq_gen:      { cx: 136,  cy: 294, w: 136, h: 58  },
    eq_turb:     { cx: 408,  cy: 294, w: 168, h: 106 },
    eq_comp:     { cx: 678,  cy: 294, w: 168, h: 76  },
    eq_motor:    { cx: 678,  cy: 386, w: 106, h: 34  },
    eq_diff:     { cx: 636,  cy: 186, w: 106, h: 56  },
    eq_asu:      { cx: 1022, cy: 44,  w: 222, h: 56  },
    eq_recup:    { cx: 1022, cy: 270, w: 226, h: 236 },
    eq_pump:     { cx: 398,  cy: 530, w: 166, h: 72  },
    eq_cooler:   { cx: 964,  cy: 530, w: 160, h: 72  },
    eq_bleed:    { cx: 1172, cy: 530, w: 156, h: 68  },
    eq_hrs:      { cx: 682,  cy: 690, w: 748, h: 98  },
    eq_hrs_sink: { cx: 1174, cy: 690, w: 152, h: 70  },
    basis_bar:   { cx: 640,  cy: 774, w: 1244, h: 34 }
  };

  const DEFAULT_LABELS = Object.fromEntries(LABEL_CATALOG.map(x => [x.id, x.def]));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f = n => Number(n.toFixed(1));
  const clampNum = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v)) ? Math.max(lo, Math.min(hi, v)) : null;
  const clampRange = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function fmtQ(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return String(DEFAULT_Q_ASU_MW);
    return Math.abs(num - Math.round(num)) < 0.05 ? String(Math.round(num)) : num.toFixed(1);
  }

  function getQAsuMW(state) {
    const v = state && state.qAsuMW !== undefined && state.qAsuMW !== null && state.qAsuMW !== ''
      ? Number(state.qAsuMW)
      : DEFAULT_Q_ASU_MW;
    return Number.isFinite(v) && v >= 0 ? v : DEFAULT_Q_ASU_MW;
  }

  function getPhaseHrs(d) {
    const lastComp = (d && d.compStages && d.compStages.length) ? d.compStages[d.compStages.length - 1] : null;
    const n184 = Number((d && d.qCoolerKnockoutMW) || 0);
    const n188 = Number((d && d.compExitTempC) || (lastComp ? lastComp.tout : 0));
    const n191 = Number((d && d.qCoolerLiquefyMW) || 0);
    const ic12 = Number((d && d.qPumpIC12MW) || 0);
    const ic23 = Number((d && d.qPumpIC23MW) || 0);
    const icTot = Number((d && d.qPumpICTotalMW !== undefined) ? d.qPumpICTotalMW : (ic12 + ic23));
    const hrsTot = Number((d && d.qHrsTotalMW !== undefined) ? d.qHrsTotalMW : (n184 + n191 + icTot));
    return { n184, n188, n191, ic12, ic23, icTot, hrsTot };
  }

  // Resolves phase-specific override first (state.phaseLabels[phaseP][id]), then global state.labels[id], then autoText
  function getLbl(state, id, autoText, phaseP) {
    const pKey = (phaseP !== undefined && phaseP !== null) ? String(phaseP) : null;
    if (pKey && state.phaseLabels && state.phaseLabels[pKey]) {
      const pOv = state.phaseLabels[pKey][id];
      if (pOv !== undefined && pOv !== '') return pOv;
    }
    const ov = state.labels && state.labels[id];
    if (ov !== undefined && ov !== '') return ov;
    return autoText !== undefined ? autoText : (DEFAULT_LABELS[id] || '');
  }

  function getSizeOverride(state, id) {
    const map = (state && state.boxSizes && typeof state.boxSizes === 'object') ? state.boxSizes : {};
    const c = map[id];
    if (!c || typeof c !== 'object') return { w: null, h: null, fsMul: 1, subFsMul: 1, hideSub: false };
    const maxW = id === 'eq_hrs' ? 880 : (id === 'basis_bar' ? 1260 : (id === 'hud_metrics' ? 640 : 440));
    const w = (c.w !== null && c.w !== undefined && c.w !== '') ? clampNum(Number(c.w), 60, maxW) : null;
    const h = (c.h !== null && c.h !== undefined && c.h !== '') ? clampNum(Number(c.h), 18, 360) : null;
    const fPct = (c.fontScale !== null && c.fontScale !== undefined && c.fontScale !== '') ? clampNum(Number(c.fontScale), 65, 155) : null;
    const subPct = (c.subFontScale !== null && c.subFontScale !== undefined && c.subFontScale !== '') ? clampNum(Number(c.subFontScale), 55, 155) : null;
    return {
      w, h,
      fsMul: fPct ? (fPct / 100) : 1,
      subFsMul: subPct ? (subPct / 100) : 1,
      hideSub: Boolean(c.hideSub)
    };
  }

  function getSubText(state, id, autoSubText, phaseP) {
    const ov = getSizeOverride(state, id);
    if (ov.hideSub) return '';
    const subId = SUBTITLE_PAIRS[id];
    if (subId) {
      const pKey = (phaseP !== undefined && phaseP !== null) ? String(phaseP) : null;
      if (pKey && state.phaseLabels && state.phaseLabels[pKey]) {
        const pOv = state.phaseLabels[pKey][subId];
        if (pOv !== undefined && pOv !== '') return pOv;
      }
      const custom = state.labels && state.labels[subId];
      if (custom !== undefined && custom !== '') return custom;
      if (autoSubText !== undefined) return autoSubText;
      return DEFAULT_LABELS[subId] || '';
    }
    return autoSubText || '';
  }

  function resolveBox(state, id) {
    const base = DEFAULT_BOXES[id];
    const ov = getSizeOverride(state, id);
    const w = ov.w || base.w;
    const h = ov.h || base.h;
    const x = base.cx - w / 2;
    const y = base.cy - h / 2;
    return {
      id, cx: base.cx, cy: base.cy, w, h,
      autoW: base.w, autoH: base.h,
      x, y, left: x, right: x + w, top: y, bot: y + h,
      fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub
    };
  }

  function fitFontSize(text, baseFs, maxWidth, isMono = false) {
    const str = String(text || '');
    if (!str.length || !maxWidth || maxWidth <= 18) return baseFs;
    const charW = isMono ? 0.61 : 0.56;
    const estW = str.length * baseFs * charW;
    if (estW <= maxWidth) return baseFs;
    return Math.max(6.2, baseFs * (maxWidth / estW));
  }

  // Compute symmetric, border-safe vertical positions for 1-line or 2-line centered text
  function layoutTwoLines(cy, availH, rawFT, rawFS, hasSub) {
    if (!hasSub) {
      const fT = Math.min(rawFT, Math.max(7, availH - 6));
      return { yT: cy, yS: cy, fT, fS: 0 };
    }
    const gap = Math.max(3, Math.min(6, availH * 0.10));
    const totalH = rawFT + gap + rawFS;
    const maxH = Math.max(14, availH - 8);
    const vScale = totalH > maxH ? (maxH / totalH) : 1;
    const fT = rawFT * vScale;
    const fS = rawFS * vScale;
    const g = gap * vScale;
    return {
      yT: cy - (fS + g) / 2,
      yS: cy + (fT + g) / 2,
      fT, fS
    };
  }

  function buildMarkers(th) {
    const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto-start-reverse"><path d="M 0 1.4 L 9.2 5 L 0 8.6 z" fill="${col}"/></marker>`;
    return `<defs>${mk('aHot', th.hot)}${mk('aDiff', th.diffuser)}${mk('aWarm', th.warm)}${mk('aCold', th.cold)}${mk('aDense', th.dense)}${mk('aFuel', th.fuel)}${mk('aO2', th.o2)}${mk('aHeat', th.heat)}${mk('aBleed', th.bleed)}${mk('aHrs', th.hrs)}${mk('aIdle', th.idleStroke)}</defs>`;
  }

  function editableWrap(id, state, exportMode, bx, by, bw, bh, inner, rx = 6) {
    if (exportMode) return inner;
    const isSel = state.selectedId === id;
    return `<g class="pfd-editable" data-edit-id="${id}">${inner}<rect class="pfd-hover" x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="${f(rx)}" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>${isSel ? `<rect x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="${f(rx)}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>` : ''}</g>`;
  }

  function drawPill(id, state, exportMode, cx, cy, autoLine1, autoLine2, strokeCol, th, boxMap, gFs = 1, gSubFs = 1, phaseP = null, mono = true) {
    if (state.vis && state.vis.telemetryPills === false) return '';
    const line1 = getLbl(state, id, autoLine1, phaseP);
    const line2 = getSubText(state, id, autoLine2, phaseP);
    if (!line1 && !line2) return '';

    const ov = getSizeOverride(state, id);
    const fs1Base = 9.0 * gFs * th.fontBump * ov.fsMul;
    const fs2Base = 8.1 * gFs * gSubFs * th.fontBump * ov.fsMul * ov.subFsMul;
    const autoW = Math.round(Math.max(82, Math.max((line1 || '').length * fs1Base * 0.62, (line2 || '').length * fs2Base * 0.62) + 16));
    const minTwoLineH = line2 ? Math.round(fs1Base + fs2Base + 10) : Math.round(fs1Base + 8);
    const autoH = Math.max(line2 ? 28 : 18, minTwoLineH);
    const w = ov.w || autoW;
    const h = ov.h ? (line2 ? Math.max(ov.h, Math.round(fs1Base * 0.85 + fs2Base * 0.85 + 8)) : ov.h) : autoH;
    const x = cx - w / 2, y = cy - h / 2;
    if (boxMap) boxMap[id] = { x, y, w: Math.round(w), h: Math.round(h), autoW, autoH };

    const sans = "'Inter', system-ui, sans-serif", mf = "'JetBrains Mono', monospace";
    const maxW = Math.max(24, w - 10);
    const f1Fit = fitFontSize(line1, fs1Base, maxW, mono);
    const f2Fit = line2 ? fitFontSize(line2, fs2Base, maxW, true) : 0;
    const lay = layoutTwoLines(cy, h, f1Fit, f2Fit, Boolean(line2));

    const body = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="5" fill="${th.pillBg}" fill-opacity="0.97" stroke="${strokeCol}" stroke-width="1.2"/>` +
      `<text x="${f(cx)}" y="${f(lay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${mono ? mf : sans}" font-size="${f(lay.fT)}" font-weight="700" fill="${strokeCol}">${esc(line1)}</text>` +
      (line2 ? `<text x="${f(cx)}" y="${f(lay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mf}" font-size="${f(lay.fS)}" font-weight="500" fill="${th.sub}">${esc(line2)}</text>` : '');
    return editableWrap(id, state, exportMode, x, y, w, h, body, 6);
  }

  // Horizontal segment with crisp semicircular ASME bridge-hops over vertical crossings
  function buildHoppedHorizontalSegment(xStart, xEnd, y, hopXs, r = 7) {
    const valid = (hopXs || [])
      .filter(hx => hx > xStart + r + 4 && hx < xEnd - r - 4)
      .sort((a, b) => a - b);
    let seg = '';
    valid.forEach(hx => {
      seg += ` L ${f(hx - r)} ${f(y)} A ${r} ${r} 0 0 1 ${f(hx + r)} ${f(y)}`;
    });
    seg += ` L ${f(xEnd)} ${f(y)}`;
    return seg;
  }

  // Orthogonal connector between two horizontal faces (auto-doglegs if y1 !== y2)
  function buildHorizDogleg(x1, y1, x2, y2, midX) {
    if (Math.abs(y1 - y2) <= 2.5) return `M ${f(x1)} ${f(y2)} L ${f(x2)} ${f(y2)}`;
    const mx = midX !== undefined ? midX : Math.round((x1 + x2) / 2);
    return `M ${f(x1)} ${f(y1)} L ${f(mx)} ${f(y1)} L ${f(mx)} ${f(y2)} L ${f(x2)} ${f(y2)}`;
  }

  // =========================================================================
  // 1. SINGLE-SHAFT BRAYTON PLANAR PFD (+ STARTUP MOTOR, DIFFUSER & 3-PASS HRS)
  // =========================================================================
  function buildPlanarPFD(d, state, { exportMode = false, compact = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, sw = th.strokeW, vis = state.vis || {};
    const showHrs = vis.heatRejection !== false;
    const showTopBanner = vis.topBanner !== false;
    const gFs = (typeof state.fontScale === 'number' ? state.fontScale : 100) / 100;
    const gSubFs = (typeof state.subFontScale === 'number' ? state.subFontScale : 100) / 100;
    const rBox = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1280;
    const H = showHrs ? (compact ? 752 : 808) : 648;
    const pIdx = d.p;
    const isP0 = pIdx === 0, isP10 = pIdx === 10, isFired = pIdx >= 1, isBleed = d.extraction > 0.01, isPump = d.pumpMW > 0.01;
    const qAsu = getQAsuMW(state), qAsuStr = fmtQ(qAsu);
    const hrs = getPhaseHrs(d);
    const isPass1Active = hrs.n184 > 0.01;
    const isPass3Active = hrs.icTot > 0.01;
    const activePumpICCount = d.activePumpStages >= 3 ? 2 : (d.activePumpStages === 2 ? 1 : 0);
    const out = [], boxMap = {};

    // Resolve every equipment box around its center
    const B = {};
    Object.keys(DEFAULT_BOXES).forEach(id => {
      B[id] = resolveBox(state, id);
      boxMap[id] = { x: B[id].x, y: B[id].y, w: Math.round(B[id].w), h: Math.round(B[id].h), autoW: B[id].autoW, autoH: B[id].autoH };
    });

    // Keep Startup Motor cleanly separated below Compressor even if Compressor height is increased
    const comp = B.eq_comp;
    const motor = B.eq_motor;
    const minMotorTop = comp.bot + 26;
    if (motor.top < minMotorTop) {
      motor.top = minMotorTop;
      motor.y = minMotorTop;
      motor.bot = motor.top + motor.h;
      motor.cy = motor.top + motor.h / 2;
      boxMap.eq_motor = { x: motor.x, y: motor.y, w: Math.round(motor.w), h: Math.round(motor.h), autoW: motor.autoW, autoH: motor.autoH };
    }

    // Resolve the 3 internal Recuperator sub-zones relative to eq_recup's live dimensions
    const rec = B.eq_recup;
    const zGap = 8, zHdr = 30;
    const zAvailH = Math.max(108, rec.h - zHdr - 12);
    const zAutoW = Math.max(100, Math.round(rec.w - 22));
    const zAutoH1 = Math.round((zAvailH - zGap * 2) * 0.31);
    const zAutoH2 = Math.round((zAvailH - zGap * 2) * 0.35);
    const zAutoH3 = Math.max(36, Math.round(zAvailH - zGap * 2 - zAutoH1 - zAutoH2));

    const resolveZone = (id, autoH, yStart) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || zAutoW;
      const h = ov.h || autoH;
      const x = rec.cx - w / 2;
      const z = { id, x, y: yStart, w, h, cx: rec.cx, cy: yStart + h / 2, top: yStart, bot: yStart + h, autoW: zAutoW, autoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
      boxMap[id] = { x: z.x, y: z.y, w: Math.round(z.w), h: Math.round(z.h), autoW: zAutoW, autoH };
      return z;
    };
    const rzHot  = resolveZone('rz_hot',  zAutoH1, rec.top + zHdr);
    const rzCool = resolveZone('rz_cool', zAutoH2, rzHot.bot + zGap);
    const rzCold = resolveZone('rz_cold', zAutoH3, rzCool.bot + zGap);

    // Resolve the 3 horizontal HRS sub-passes inside eq_hrs (Left=Pass3, Center=Pass2, Right=Pass1)
    const hrsBox = B.eq_hrs, hrsSink = B.eq_hrs_sink;
    const hrsPadX = 12, hrsGapX = 12, hrsHdrH = 26;
    const hrsInnerW = Math.max(360, hrsBox.w - hrsPadX * 2 - hrsGapX * 2);
    const p3AutoW = Math.round(hrsInnerW * 0.27);
    const p2AutoW = Math.round(hrsInnerW * 0.39);
    const p1AutoW = Math.max(130, hrsInnerW - p3AutoW - p2AutoW);
    const passAutoH = Math.max(46, Math.round(hrsBox.h - hrsHdrH - 10));
    const passBaseY = hrsBox.top + hrsHdrH;

    const resolveHrsPass = (id, autoX, autoW) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || autoW;
      const h = ov.h || passAutoH;
      const cx = autoX + autoW / 2;
      const x = cx - w / 2;
      const y = passBaseY + (passAutoH - h) / 2;
      const pObj = { id, x, y, w, h, cx, cy: y + h / 2, top: y, bot: y + h, autoW, autoH: passAutoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
      boxMap[id] = { x: pObj.x, y: pObj.y, w: Math.round(pObj.w), h: Math.round(pObj.h), autoW, autoH: passAutoH };
      return pObj;
    };
    const p3BaseX = hrsBox.left + hrsPadX;
    const p2BaseX = p3BaseX + p3AutoW + hrsGapX;
    const p1BaseX = p2BaseX + p2AutoW + hrsGapX;
    const hrsP3 = resolveHrsPass('hrs_p3', p3BaseX, p3AutoW);
    const hrsP2 = resolveHrsPass('hrs_p2', p2BaseX, p2AutoW);
    const hrsP1 = resolveHrsPass('hrs_p1', p1BaseX, p1AutoW);

    out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
    out.push(buildMarkers(th));
    out.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`);

    // Top Editable Regime Badge & Metrics Pill Strip
    if (!compact && showTopBanner) {
      const hudReg = B.hud_regime, hudMet = B.hud_metrics;
      const autoTag = isP0 ? 'P0 · Zero-Fuel Motoring (η_is = 0)' : (pIdx === 1 ? 'P1 · FSNL Ignition' : (pIdx === 9 ? 'P9 · Base Load (ASU Decoupled)' : (isP10 ? 'P10 · Design Point (ASU Integrated)' : `P${pIdx} · Part-Load Ramp (${d.cond})`)));
      const regTxt = getLbl(state, 'hud_regime', autoTag, pIdx);
      const regFs = fitFontSize(regTxt, 11.2 * th.fontBump * gFs * hudReg.fsMul, hudReg.w - 20, false);
      out.push(editableWrap('hud_regime', state, exportMode, hudReg.x, hudReg.y, hudReg.w, hudReg.h,
        `<rect x="${f(hudReg.x)}" y="${f(hudReg.y)}" width="${f(hudReg.w)}" height="${f(hudReg.h)}" rx="7" fill="#f8fafc" stroke="${isP10 ? th.cold : (pIdx === 9 ? th.warm : th.boxStroke)}" stroke-width="1.3"/>` +
        `<text x="${f(hudReg.cx)}" y="${f(hudReg.cy)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(regFs)}" font-weight="800" fill="${th.text}">${esc(regTxt)}</text>`
      ));

      const qAsuSummary = isP10 ? ` · Q_ASU: ${qAsuStr} MWth` : '';
      const powerLead = isP0 ? `Motoring: ${d.compMW.toFixed(1)} MW` : `W_elec: ${d.grossMW.toFixed(1)} MW`;
      const autoMet = `${powerLead} · Eff: ${d.eff === null ? 'N/A' : d.eff.toFixed(1) + '%'} · Q_HRS: ${hrs.hrsTot.toFixed(1)} MWth${qAsuSummary}`;
      const metTxt = getLbl(state, 'hud_metrics', autoMet, pIdx);
      const metFs = fitFontSize(metTxt, 9.3 * th.fontBump * gFs * hudMet.fsMul, hudMet.w - 18, true);
      out.push(editableWrap('hud_metrics', state, exportMode, hudMet.x, hudMet.y, hudMet.w, hudMet.h,
        `<rect x="${f(hudMet.x)}" y="${f(hudMet.y)}" width="${f(hudMet.w)}" height="${f(hudMet.h)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>` +
        `<text x="${f(hudMet.cx)}" y="${f(hudMet.cy)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(metFs)}" font-weight="600" fill="${th.sub}">${esc(metTxt)}</text>`
      ));
    }

    // ---- DYNAMICALLY ANCHORED PIPES & MECHANICAL SHAFTS ----
    const pipe = (pathD, col, mEnd, dash = '', wMul = 1) =>
      `<path d="${pathD}" fill="none" stroke="${col}" stroke-width="${f(sw * wMul)}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${mEnd ? ` marker-end="url(#${mEnd})"` : ''}/>`;

    const comb = B.eq_comb, turb = B.eq_turb, diff = B.eq_diff, gen = B.eq_gen;
    const sep = B.eq_cooler, pump = B.eq_pump;
    const fuel = B.eq_fuel, lox = B.eq_lox, preheat = B.eq_preheat, asu = B.eq_asu, bleed = B.eq_bleed;

    // 1. HORIZONTAL SINGLE-SHAFT BRAYTON COUPLING (Generator === Turbine === Main CO2 Compressor)
    // At P0: Generator segment is unloaded (dashed idle), while Startup Motor drives Compressor & Turbine
    const shaftY = turb.cy;
    const drawCoupling = (xPos, yPos, active = true) =>
      `<rect x="${f(xPos - 4)}" y="${f(yPos - 7.5)}" width="8" height="15" rx="2" fill="${active ? '#e2e8f0' : '#f8fafc'}" stroke="${active ? th.shaft : th.idleStroke}" stroke-width="1.3"/>`;

    // Left shaft segment: Generator <-> Turbine
    if (isP0) {
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="${th.idleStroke}" stroke-width="4.2" stroke-dasharray="6 4"/>`);
    } else {
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="${th.shaft}" stroke-width="6.0"/>`);
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    }
    out.push(drawCoupling((gen.right + turb.left) / 2, shaftY, !isP0));

    // Right shaft segment: Turbine <-> Main CO2 Compressor (always mechanically coupled)
    out.push(`<line x1="${f(turb.right)}" y1="${f(shaftY)}" x2="${f(comp.left)}" y2="${f(shaftY)}" stroke="${th.shaft}" stroke-width="6.0"/>`);
    out.push(`<line x1="${f(turb.right)}" y1="${f(shaftY)}" x2="${f(comp.left)}" y2="${f(shaftY)}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    out.push(drawCoupling((turb.right + comp.left) / 2, shaftY, true));

    // Vertical Startup Motor Drive Shaft: Startup Motor <-> Bottom Center of Main CO2 Compressor
    const cInset = Math.round(comp.h * 0.14);
    const compBotAtX = xPos => {
      const frac = clampRange((xPos - comp.left) / Math.max(1, comp.w), 0, 1);
      return (comp.bot - cInset) + cInset * frac;
    };
    const motorShaftTopY = compBotAtX(comp.cx);
    if (isP0) {
      out.push(`<line x1="${f(comp.cx)}" y1="${f(motorShaftTopY)}" x2="${f(motor.cx)}" y2="${f(motor.top)}" stroke="${th.heat}" stroke-width="5.2"/>`);
      out.push(`<line x1="${f(comp.cx)}" y1="${f(motorShaftTopY)}" x2="${f(motor.cx)}" y2="${f(motor.top)}" stroke="#ffffff" stroke-width="1.3" stroke-dasharray="4 3"/>`);
    } else {
      out.push(`<line x1="${f(comp.cx)}" y1="${f(motorShaftTopY)}" x2="${f(motor.cx)}" y2="${f(motor.top)}" stroke="${th.idleStroke}" stroke-width="3.6" stroke-dasharray="4 3"/>`);
    }
    const motorCplY = (motorShaftTopY + motor.top) / 2;
    out.push(`<rect x="${f(comp.cx - 7)}" y="${f(motorCplY - 3.5)}" width="14" height="7" rx="2" fill="${isP0 ? '#ffedd5' : '#f8fafc'}" stroke="${isP0 ? th.heat : th.idleStroke}" stroke-width="1.2"/>`);

    // 2. Feeds into Combustor (Left): Fuel, LOX, External Preheat
    const feedMidX = Math.round((Math.max(fuel.right, lox.right, preheat.right) + comb.left) / 2);
    out.push(pipe(`M ${f(fuel.right)} ${f(fuel.cy)} L ${feedMidX} ${f(fuel.cy)} L ${feedMidX} ${f(comb.top + comb.h * 0.24)} L ${f(comb.left - 2)} ${f(comb.top + comb.h * 0.24)}`, isFired ? th.fuel : th.idleStroke, isFired ? 'aFuel' : 'aIdle', isFired ? '' : '5 3'));
    out.push(pipe(`M ${f(lox.right)} ${f(lox.cy)} L ${f(comb.left - 2)} ${f(lox.cy)}`, (isFired && !isP10) ? th.o2 : th.idleStroke, (isFired && !isP10) ? 'aO2' : 'aIdle', (isFired && !isP10) ? '' : '5 3'));
    out.push(pipe(`M ${f(preheat.right)} ${f(preheat.cy)} L ${feedMidX} ${f(preheat.cy)} L ${feedMidX} ${f(comb.bot - comb.h * 0.22)} L ${f(comb.left - 2)} ${f(comb.bot - comb.h * 0.22)}`, isP0 ? th.heat : th.idleStroke, isP0 ? 'aHeat' : 'aIdle', isP0 ? '' : '5 3'));

    // 3. Integrated ASU -> Online O2 along clean top lane to Combustor top
    const o2LaneY = Math.max(58, Math.min(asu.bot - 12, comb.top - 24));
    out.push(pipe(`M ${f(asu.left)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(comb.top - 2)}`, isP10 ? th.o2 : th.idleStroke, isP10 ? 'aO2' : 'aIdle', isP10 ? '' : '6 4'));

    // 4. Hot Gas Spine: Combustor -> Turbine -> Diffuser -> Recuperator Hot Pass (zone-anchored!)
    const tInX = Math.round(turb.left + turb.w * 0.28);
    const tInY = Math.round(turb.top + turb.h * 0.14);
    const tExX = Math.round(turb.right - turb.w * 0.16);
    const tExY = Math.round(turb.top + turb.h * 0.04);
    out.push(pipe(`M ${f(comb.right)} ${f(comb.cy + 14)} L ${tInX} ${f(comb.cy + 14)} L ${tInX} ${f(tInY - 2)}`, isFired ? th.hot : th.warm, 'aHot', '', 1.25));
    out.push(pipe(`M ${tExX} ${f(tExY)} L ${tExX} ${f(diff.cy)} L ${f(diff.left - 2)} ${f(diff.cy)}`, th.diffuser, 'aDiff', '', 1.2));

    const diffDogX = Math.round(diff.right + 28);
    const hotPortY = rzHot.cy;
    out.push(pipe(buildHorizDogleg(diff.right, diff.cy, rec.left - 2, hotPortY, diffDogX), isFired ? th.warm : th.cold, 'aWarm', '', 1.2));

    // 5. Diluent CO2: Recuperator Top-Left -> Combustor Right
    const dilLaneY = Math.max(o2LaneY + 42, Math.min(comb.top + 16, diff.top - 32));
    const recDilX = Math.round(rec.left + 26);
    out.push(pipe(`M ${recDilX} ${f(rec.top)} L ${recDilX} ${f(dilLaneY)} L ${f(comb.right + 2)} ${f(dilLaneY)}`, th.warm, 'aWarm', '', 1.15));

    // 6. 400 °C Turbine Blade Coolant: Recuperator Zone 2 Upper Port -> Turbine Top
    const coolPortY = Math.round(rzCool.top + Math.min(14, rzCool.h * 0.25));
    const coolLaneY = Math.round((diff.bot + comp.top) / 2);
    const coolStepX = Math.round(rec.left - 20);
    const tCoolX = Math.round(turb.cx + 12);
    const tCoolY = Math.round(turb.top + turb.h * 0.10);
    const coolPath = Math.abs(coolPortY - coolLaneY) <= 3
      ? `M ${f(rec.left)} ${f(coolLaneY)} L ${tCoolX} ${f(coolLaneY)} L ${tCoolX} ${f(tCoolY - 2)}`
      : `M ${f(rec.left)} ${f(coolPortY)} L ${f(coolStepX)} ${f(coolPortY)} L ${f(coolStepX)} ${f(coolLaneY)} L ${tCoolX} ${f(coolLaneY)} L ${tCoolX} ${f(tCoolY - 2)}`;
    out.push(pipe(coolPath, th.cold, 'aCold', '5 3', 1.0));

    // 7. Exclusive Thermal Integration -> Multi-Stream Recuperator (STRICTLY NOT IN HRS)
    const compHeatPortY = Math.round(rzCool.top + rzCool.h * 0.72);
    const compHeatMidX = Math.round((comp.right + rec.left) / 2);
    if (vis.thermalInt !== false) {
      out.push(pipe(`M ${f(asu.cx)} ${f(asu.bot)} L ${f(rec.cx)} ${f(rec.top - 2)}`, isP10 ? th.heat : th.idleStroke, isP10 ? 'aHeat' : 'aIdle', '5 3', 1.2));
      out.push(pipe(buildHorizDogleg(comp.right, comp.cy, rec.left - 2, compHeatPortY, compHeatMidX), th.heat, 'aHeat', '5 3', 1.1));
    }

    // 8. Recuperator Bottom -> Water Separator -> V-CUS Bleed
    const recSepX = clampRange(sep.cx, rec.left + 26, rec.right - 22);
    out.push(pipe(`M ${f(recSepX)} ${f(rec.bot)} L ${f(recSepX)} ${f(sep.top - 2)}`, th.cold, 'aCold', '', 1.15));
    out.push(pipe(`M ${f(sep.right)} ${f(sep.cy)} L ${f(bleed.left - 2)} ${f(bleed.cy)}`, isBleed ? th.bleed : th.idleStroke, isBleed ? 'aBleed' : 'aIdle', isBleed ? '' : '5 3'));

    // 9. Bottom Cold-End Routing: Cleared neatly around Startup Motor (left = compDropX, right = compSucX)
    let sepDropX = sep.cx, p1UpX = 810, p2UpX = 544, p3DropX = pump.cx - 22, p3RetX = pump.cx + 22;
    let compDropX = clampRange(Math.min(comp.left + 16, motor.left - 14), hrsP2.x + 36, hrsP2.x + hrsP2.w - 18);
    const compSucX = clampRange(Math.max(comp.right - 14, motor.right + 14), motor.right + 12, Math.min(comp.right - 6, 772));
    const compDropStartY = compBotAtX(compDropX);
    const compSucEndY = compBotAtX(compSucX);
    const compSucTurnY = Math.round(Math.min(motor.top - 14, comp.bot + 20));

    if (showHrs) {
      // Pass 1 (Right): Water Separator -> HRS Pass 1 -> Main CO2 Compressor Suction (clears right of Startup Motor!)
      sepDropX = clampRange(sep.cx, hrsP1.x + 28, hrsP1.x + hrsP1.w - 18);
      p1UpX = clampRange(810, hrsP1.x + 14, Math.min(sep.left - 22, sepDropX - 30));
      out.push(pipe(`M ${f(sepDropX)} ${f(sep.bot)} L ${f(sepDropX)} ${f(hrsP1.top - 2)}`, th.cold, 'aCold', '', 1.15));
      out.push(pipe(`M ${f(p1UpX)} ${f(hrsP1.top)} L ${f(p1UpX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucEndY + 2)}`, th.cold, 'aCold', '', 1.15));

      // Pass 2 (Center): Main CO2 Compressor Discharge (clears left of Startup Motor!) -> HRS Pass 2 -> Pump Suction
      p2UpX = clampRange(544, hrsP2.x + 14, Math.min(compDropX - 36, hrsP2.x + hrsP2.w - 60));
      out.push(pipe(`M ${f(compDropX)} ${f(compDropStartY)} L ${f(compDropX)} ${f(hrsP2.top - 2)}`, th.warm, 'aWarm', '', 1.18));
      out.push(pipe(`M ${f(p2UpX)} ${f(hrsP2.top)} L ${f(p2UpX)} ${f(pump.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.22));

      // Pass 3 (Left): sCO2 Pump Intercooling Loop
      p3DropX = clampRange(pump.cx - 22, hrsP3.x + 16, hrsP3.x + hrsP3.w - 38);
      p3RetX = clampRange(pump.cx + 22, p3DropX + 26, hrsP3.x + hrsP3.w - 16);
      out.push(pipe(`M ${f(p3DropX)} ${f(pump.bot)} L ${f(p3DropX)} ${f(hrsP3.top - 2)}`, isPass3Active ? th.dense : th.idleStroke, isPass3Active ? 'aDense' : 'aIdle', isPass3Active ? '' : '4 3', 1.05));
      out.push(pipe(`M ${f(p3RetX)} ${f(hrsP3.top)} L ${f(p3RetX)} ${f(pump.bot + 2)}`, isPass3Active ? th.cold : th.idleStroke, isPass3Active ? 'aCold' : 'aIdle', isPass3Active ? '' : '4 3', 1.05));

      // Total HRS Heat Sink Header Arrow
      out.push(pipe(`M ${f(hrsBox.right)} ${f(hrsBox.cy)} L ${f(hrsSink.left - 2)} ${f(hrsSink.cy)}`, th.hrs, 'aHrs', '', 1.35));
    } else {
      p1UpX = 810;
      out.push(pipe(`M ${f(sep.left)} ${f(sep.cy)} L ${f(p1UpX)} ${f(sep.cy)} L ${f(p1UpX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucEndY + 2)}`, th.cold, 'aCold', '', 1.15));
      out.push(pipe(`M ${f(compDropX)} ${f(compDropStartY)} L ${f(compDropX)} ${f(pump.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.2));
    }

    // 10. Pump Discharge (HP CO2) -> Clean Mid-Corridor below Startup Motor -> Recuperator Cold Pass
    const hpTurnX = Math.min(242, Math.round(pump.left - 44));
    const upperFloorY = Math.max(turb.bot, motor.bot);
    const hpLaneY = Math.round((upperFloorY + pump.top) / 2);
    const hpEnterX = Math.round(rec.left - 22);
    const recColdInY = rzCold.cy;
    const hpPathD = `M ${f(pump.left)} ${f(pump.cy)} L ${f(hpTurnX)} ${f(pump.cy)} L ${f(hpTurnX)} ${f(hpLaneY)}` +
      buildHoppedHorizontalSegment(hpTurnX, hpEnterX, hpLaneY, [compDropX, p1UpX], 7) +
      ` L ${f(hpEnterX)} ${f(recColdInY)} L ${f(rec.left - 2)} ${f(recColdInY)}`;
    out.push(`<path d="${hpPathD}" fill="none" stroke="${th.bg}" stroke-width="${f(sw * 2.4)}" stroke-linejoin="round"/>`);
    out.push(pipe(hpPathD, isPump ? th.dense : th.cold, isPump ? 'aDense' : 'aCold', '', 1.2));

    // ---- EQUIPMENT BOXES (SYMMETRICALLY CENTERED, AUTO-FIT & EDITABLE FINE PRINT) ----
    const drawBox = (id, box, titleTxt, autoSubTxt, fill, stroke, tCol, active = true) => {
      const fCol = active ? fill : th.idleFill, sCol = active ? stroke : th.idleStroke, txtC = active ? tCol : th.idleText;
      const subTxt = getSubText(state, id, autoSubTxt, pIdx);
      const maxW = Math.max(30, box.w - 14);
      const rawFT = fitFontSize(titleTxt, 10.8 * th.fontBump * gFs * box.fsMul, maxW, false);
      const rawFS = subTxt ? fitFontSize(subTxt, 8.7 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, maxW, true) : 0;
      const lay = layoutTwoLines(box.cy, box.h, rawFT, rawFS, Boolean(subTxt));
      const body = `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(box.h)}" rx="${f(rBox)}" fill="${fCol}" stroke="${sCol}" stroke-width="${f(active ? sw : 1.4)}"${active ? '' : ' stroke-dasharray="5 3"'}/>` +
        `<text x="${f(box.cx)}" y="${f(lay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(lay.fT)}" font-weight="700" fill="${txtC}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(box.cx)}" y="${f(lay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(lay.fS)}" font-weight="500" fill="${active ? th.sub : th.idleText}">${esc(subTxt)}</text>` : '');
      return editableWrap(id, state, exportMode, box.x, box.y, box.w, box.h, body, rBox + 2);
    };

    // Combustor
    out.push(drawBox('eq_comb', comb, getLbl(state, 'eq_comb', undefined, pIdx), DEFAULT_LABELS.eq_comb_sub, isFired ? '#fef2f2' : '#f8fafc', isFired ? th.hot : th.boxStroke, th.text, true));

    // Generator (Greyed out & OFF at P0; Active P1-P10)
    const genAutoSub = isP0 ? 'OFF (Unloaded)' : (pIdx === 1 ? '0.0 MW (FSNL)' : `${d.grossMW.toFixed(1)} MW Elec.`);
    out.push(drawBox('eq_gen', gen, getLbl(state, 'eq_gen', undefined, pIdx), genAutoSub, '#eff6ff', th.cold, th.text, !isP0));

    // 6-Stage sCO2 Turbine (Center of Brayton Shaft — Expanding Trapezoid)
    const tInset = Math.round(turb.h * 0.20);
    const tTitle = getLbl(state, 'eq_turb', undefined, pIdx);
    const tSub = getSubText(state, 'eq_turb', `η_is=${d.turbineStages[0].eta.toFixed(2)} · ΣW=${d.turbMechMW.toFixed(1)} MW`, pIdx);
    const tMaxW = Math.max(40, turb.w - 18);
    const tLay = layoutTwoLines(turb.cy, turb.h - tInset * 1.4, fitFontSize(tTitle, 11.0 * th.fontBump * gFs * turb.fsMul, tMaxW, false), tSub ? fitFontSize(tSub, 8.9 * th.fontBump * gFs * gSubFs * turb.fsMul * turb.subFsMul, tMaxW, true) : 0, Boolean(tSub));
    out.push(editableWrap('eq_turb', state, exportMode, turb.x, turb.y, turb.w, turb.h,
      `<polygon points="${f(turb.left)},${f(turb.top + tInset)} ${f(turb.right)},${f(turb.top)} ${f(turb.right)},${f(turb.bot)} ${f(turb.left)},${f(turb.bot - tInset)}" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(turb.cx)}" y="${f(tLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(tLay.fT)}" font-weight="800" fill="${th.text}">${esc(tTitle)}</text>` +
      (tSub ? `<text x="${f(turb.cx)}" y="${f(tLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(tLay.fS)}" font-weight="600" fill="${th.sub}">${esc(tSub)}</text>` : '')
    ));

    // Main CO2 Compressor (Right of Turbine on Brayton Shaft — Clean label without duplicate Q)
    const cTitle = getLbl(state, 'eq_comp', undefined, pIdx);
    const cSub = getSubText(state, 'eq_comp', `${d.activeCompStages} Stg · ${d.compMW.toFixed(1)} MW`, pIdx);
    const cMaxW = Math.max(40, comp.w - 16);
    const cLay = layoutTwoLines(comp.cy, comp.h - cInset * 1.4, fitFontSize(cTitle, 10.6 * th.fontBump * gFs * comp.fsMul, cMaxW, false), cSub ? fitFontSize(cSub, 8.6 * th.fontBump * gFs * gSubFs * comp.fsMul * comp.subFsMul, cMaxW, true) : 0, Boolean(cSub));
    out.push(editableWrap('eq_comp', state, exportMode, comp.x, comp.y, comp.w, comp.h,
      `<polygon points="${f(comp.left)},${f(comp.top + cInset)} ${f(comp.right)},${f(comp.top)} ${f(comp.right)},${f(comp.bot)} ${f(comp.left)},${f(comp.bot - cInset)}" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(comp.cx)}" y="${f(cLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(cLay.fT)}" font-weight="800" fill="${th.text}">${esc(cTitle)}</text>` +
      (cSub ? `<text x="${f(comp.cx)}" y="${f(cLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(cLay.fS)}" font-weight="600" fill="${th.sub}">${esc(cSub)}</text>` : '')
    ));

    // Startup Motor (Active at P0 with no values; greyed out P1-P10)
    out.push(drawBox('eq_motor', motor, getLbl(state, 'eq_motor', undefined, pIdx), '', '#fff7ed', th.heat, th.text, isP0));

    // Diffuser (Diverging Recovery Duct above shaft)
    const dInset = Math.round(diff.h * 0.16);
    const dTitle = getLbl(state, 'eq_diff', undefined, pIdx);
    const dSub = getSubText(state, 'eq_diff', DEFAULT_LABELS.eq_diff_sub, pIdx);
    const dMaxW = Math.max(30, diff.w - 14);
    const dLay = layoutTwoLines(diff.cy, diff.h - dInset * 1.3, fitFontSize(dTitle, 10.4 * th.fontBump * gFs * diff.fsMul, dMaxW, false), dSub ? fitFontSize(dSub, 8.4 * th.fontBump * gFs * gSubFs * diff.fsMul * diff.subFsMul, dMaxW, true) : 0, Boolean(dSub));
    out.push(editableWrap('eq_diff', state, exportMode, diff.x, diff.y, diff.w, diff.h,
      `<polygon points="${f(diff.left)},${f(diff.top + dInset)} ${f(diff.right)},${f(diff.top)} ${f(diff.right)},${f(diff.bot)} ${f(diff.left)},${f(diff.bot - dInset)}" fill="#f5f3ff" stroke="${th.diffuser}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(diff.cx)}" y="${f(dLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(dLay.fT)}" font-weight="800" fill="${th.diffuser}">${esc(dTitle)}</text>` +
      (dSub ? `<text x="${f(diff.cx)}" y="${f(dLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(dLay.fS)}" fill="${th.sub}">${esc(dSub)}</text>` : '')
    ));

    // Multi-Stream Recuperator + 3 Editable & Resizable Sub-Zones
    const recTitle = getLbl(state, 'eq_recup', undefined, pIdx);
    const recFs = fitFontSize(recTitle, 11.0 * th.fontBump * gFs * rec.fsMul, rec.w - 18, false);
    out.push(editableWrap('eq_recup', state, exportMode, rec.x, rec.y, rec.w, rec.h,
      `<rect x="${f(rec.x)}" y="${f(rec.y)}" width="${f(rec.w)}" height="${f(rec.h)}" rx="${f(Math.min(14, rBox + 2))}" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(rec.cx)}" y="${f(rec.top + 16)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(recFs)}" font-weight="800" fill="${th.text}">${esc(recTitle)}</text>`
    , rBox + 3));

    const drawZone = (z, titleTxt, autoSubTxt, fill, stroke, dash = '') => {
      const subTxt = getSubText(state, z.id, autoSubTxt, pIdx);
      const maxW = Math.max(30, z.w - 12);
      const zLay = layoutTwoLines(z.cy, z.h, fitFontSize(titleTxt, 9.4 * th.fontBump * gFs * z.fsMul, maxW, false), subTxt ? fitFontSize(subTxt, 8.4 * th.fontBump * gFs * gSubFs * z.fsMul * z.subFsMul, maxW, true) : 0, Boolean(subTxt));
      return editableWrap(z.id, state, exportMode, z.x, z.y, z.w, z.h,
        `<rect x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` +
        `<text x="${f(z.cx)}" y="${f(zLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(zLay.fT)}" font-weight="700" fill="${th.text}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(z.cx)}" y="${f(zLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(zLay.fS)}" fill="${th.sub}">${esc(subTxt)}</text>` : '')
      );
    };
    out.push(drawZone(rzHot,  getLbl(state, 'rz_hot', undefined, pIdx),  `In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar`, th.zoneHot, th.warm));
    out.push(drawZone(rzCool, getLbl(state, 'rz_cool', undefined, pIdx), isP10 ? `Coolant ${d.tCoolSupply.toFixed(0)} °C · Q_ASU ${qAsuStr} MWth` : `Coolant ${d.tCoolSupply.toFixed(0)} °C · Comp Q_rej`, th.zoneInt, th.heat, '4 2'));
    out.push(drawZone(rzCold, getLbl(state, 'rz_cold', undefined, pIdx), `T_dil Out: ${d.tDil.toFixed(1)} °C`, th.zoneCold, th.cold));

    // Water Separator (eq_cooler ID preserved) & 3-Stage sCO2 Pump
    out.push(drawBox('eq_cooler', sep, getLbl(state, 'eq_cooler', undefined, pIdx), DEFAULT_LABELS.eq_cooler_sub, '#f0f9ff', th.cold, th.text, true));
    out.push(drawBox('eq_pump', pump, getLbl(state, 'eq_pump', undefined, pIdx), isPump ? `${d.activePumpStages} Stg · ${d.pumpMW.toFixed(1)} MW` : 'IDLE (P_in < 80 bar)', '#f0fdfa', th.dense, th.text, isPump));

    // Horizontal 3-Pass External Heat Rejection System (HRS) Manifold + External Heat Sink Header
    if (showHrs) {
      const hrsTitle = getLbl(state, 'eq_hrs', undefined, pIdx);
      const hrsFs = fitFontSize(hrsTitle, 10.6 * th.fontBump * gFs * hrsBox.fsMul, hrsBox.w - 24, false);
      out.push(editableWrap('eq_hrs', state, exportMode, hrsBox.x, hrsBox.y, hrsBox.w, hrsBox.h,
        `<rect x="${f(hrsBox.x)}" y="${f(hrsBox.y)}" width="${f(hrsBox.w)}" height="${f(hrsBox.h)}" rx="${f(Math.min(12, rBox + 2))}" fill="${th.hrsFill}" stroke="${th.hrs}" stroke-width="${f(sw)}"/>` +
        `<text x="${f(hrsBox.cx)}" y="${f(hrsBox.top + 14)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(hrsFs)}" font-weight="800" fill="${th.hrs}">${esc(hrsTitle)}</text>`
      , rBox + 3));

      const drawHrsPass = (pObj, titleTxt, autoSubTxt, active, strokeCol, fillCol) => {
        const subTxt = getSubText(state, pObj.id, autoSubTxt, pIdx);
        const fC = active ? fillCol : th.idleFill;
        const sC = active ? strokeCol : th.idleStroke;
        const tC = active ? th.text : th.idleText;
        const subC = active ? strokeCol : th.idleText;
        const maxW = Math.max(30, pObj.w - 12);
        const pLay = layoutTwoLines(pObj.cy, pObj.h, fitFontSize(titleTxt, 9.4 * th.fontBump * gFs * pObj.fsMul, maxW, false), subTxt ? fitFontSize(subTxt, 8.5 * th.fontBump * gFs * gSubFs * pObj.fsMul * pObj.subFsMul, maxW, true) : 0, Boolean(subTxt));
        return editableWrap(pObj.id, state, exportMode, pObj.x, pObj.y, pObj.w, pObj.h,
          `<rect x="${f(pObj.x)}" y="${f(pObj.y)}" width="${f(pObj.w)}" height="${f(pObj.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fC}" stroke="${sC}" stroke-width="${active ? '1.4' : '1.1'}"${active ? '' : ' stroke-dasharray="4 3"'}/>` +
          `<text x="${f(pObj.cx)}" y="${f(pLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(pLay.fT)}" font-weight="700" fill="${tC}">${esc(titleTxt)}</text>` +
          (subTxt ? `<text x="${f(pObj.cx)}" y="${f(pLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(pLay.fS)}" font-weight="700" fill="${subC}">${esc(subTxt)}</text>` : '')
        );
      };

      const p3Sub = isPass3Active
        ? `${hrs.icTot.toFixed(1)} MWth · ${activePumpICCount} IC${activePumpICCount > 1 ? 's' : ''} (→15°C)`
        : '0.0 MWth · Idle (0P)';
      const p2Sub = `${hrs.n191.toFixed(1)} MWth · ${hrs.n188.toFixed(1)}→15.0 °C`;
      const p1Sub = isPass1Active
        ? `${hrs.n184.toFixed(1)} MWth · Pre-Cool Active`
        : '0.0 MWth · Bypass (P0–P8)';

      out.push(drawHrsPass(hrsP3, getLbl(state, 'hrs_p3', undefined, pIdx), p3Sub, isPass3Active, th.dense, th.hrsPassFill));
      out.push(drawHrsPass(hrsP2, getLbl(state, 'hrs_p2', undefined, pIdx), p2Sub, true, th.hrs, th.hrsPassFill));
      out.push(drawHrsPass(hrsP1, getLbl(state, 'hrs_p1', undefined, pIdx), p1Sub, isPass1Active, th.cold, th.hrsPassFill));

      // External Heat Sink Header Box
      out.push(drawBox('eq_hrs_sink', hrsSink, getLbl(state, 'eq_hrs_sink', undefined, pIdx), `ΣQ_HRS = ${hrs.hrsTot.toFixed(1)} MWth`, '#e0f2fe', th.hrs, th.hrs, true));
    }

    // External Utilities: Fuel Comp, LOX, Preheat, Integrated ASU, Bleed
    out.push(drawBox('eq_fuel', fuel, getLbl(state, 'eq_fuel', undefined, pIdx), isFired ? `${d.fuel.toFixed(2)} kg/s · ${d.wFuelCompMW.toFixed(1)} MW` : 'OFF (0 kg/s)', '#fffbeb', th.fuel, th.text, isFired));
    out.push(drawBox('eq_lox', lox, getLbl(state, 'eq_lox', undefined, pIdx), (isFired && !isP10) ? `${d.o2.toFixed(2)} kg/s LOX` : (isP10 ? 'STANDBY (ASU ON)' : 'OFF'), '#f0fdfa', th.o2, th.text, isFired && !isP10));
    out.push(drawBox('eq_preheat', preheat, getLbl(state, 'eq_preheat', undefined, pIdx), isP0 ? `ACTIVE · ${d.qPreheatMW.toFixed(2)} MW` : 'OFF (Fired)', '#fff7ed', th.heat, th.text, isP0));
    out.push(drawBox('eq_asu', asu, getLbl(state, 'eq_asu', undefined, pIdx), isP10 ? `ONLINE · O₂ ${d.o2.toFixed(1)} kg/s · Q_ASU ${qAsuStr} MWth` : 'DECOUPLED / STANDBY', '#f0f9ff', th.cold, th.text, isP10));
    out.push(drawBox('eq_bleed', bleed, getLbl(state, 'eq_bleed', undefined, pIdx), isBleed ? `OPEN · ${d.extraction.toFixed(1)} kg/s` : 'CLOSED (0 kg/s)', '#fff1f2', th.bleed, th.text, isBleed));

    // ---- STREAM TELEMETRY PILLS (ALL DYNAMICALLY ANCHORED & FINE-PRINT EDITABLE) ----
    if (vis.telemetryPills !== false) {
      out.push(drawPill('st_shaft', state, exportMode, (turb.right + comp.left) / 2, shaftY + 28, isP0 ? 'Motoring Shaft' : 'Common Shaft', `W_c: ${d.compMW.toFixed(1)} MW`, th.shaft, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_tit', state, exportMode, tInX, Math.round((comb.cy + 14 + tInY) / 2), `${d.tin.toFixed(1)} °C`, `${d.pin.toFixed(1)} bar`, th.hot, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_s6', state, exportMode, Math.round((tExX + diff.left) / 2), diff.cy, `S6: ${d.s6OutT.toFixed(0)} °C`, `${d.s6OutP.toFixed(1)} bar`, th.diffuser, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_exh', state, exportMode, Math.round((diffDogX + rec.left) / 2), Math.round(hotPortY - 10), `Diff: ${d.texh.toFixed(0)} °C`, `${d.pexh.toFixed(1)} bar · ${d.exhFlow.toFixed(0)} kg/s`, th.warm, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_dil', state, exportMode, 526, dilLaneY, `Diluent: ${d.tDil.toFixed(1)} °C`, `${d.dilFlow.toFixed(0)} kg/s CO₂`, th.warm, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_blade', state, exportMode, Math.round((diff.right + rec.left) / 2), coolLaneY, `Coolant: ${d.tCoolSupply.toFixed(0)} °C`, `${d.coolFlow.toFixed(1)} kg/s`, th.cold, th, boxMap, gFs, gSubFs, pIdx));
      out.push(drawPill('st_hp_cold', state, exportMode, 472, hpLaneY, `HP CO₂: ${d.hpFlow.toFixed(0)} kg/s`, `${d.pMax.toFixed(1)} bar`, th.dense, th, boxMap, gFs, gSubFs, pIdx));

      if (showHrs) {
        const hrsGapY = Math.round((Math.max(pump.bot, sep.bot) + hrsBox.top) / 2);
        out.push(drawPill('st_80bar', state, exportMode, Math.round((p2UpX + compDropX) / 2), hrsGapY, '80 bar · 15 °C Liq.', `Exit ${hrs.n188.toFixed(1)} °C · ${hrs.n191.toFixed(1)} MW`, th.dense, th, boxMap, gFs, gSubFs, pIdx));
        out.push(drawPill('st_pump_ic', state, exportMode, Math.round((p3DropX + p3RetX) / 2), hrsGapY, isPass3Active ? `Pump IC: ${hrs.icTot.toFixed(1)} MW` : 'Pump IC: 0.0 MW', isPass3Active ? `${activePumpICCount} Active IC${activePumpICCount > 1 ? 's' : ''}` : 'Idle (0P)', isPass3Active ? th.dense : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx));
        out.push(drawPill('st_hrs_p1', state, exportMode, Math.round((p1UpX + sepDropX) / 2), hrsGapY, isPass1Active ? `Pre-Cool: ${hrs.n184.toFixed(1)} MW` : 'Pre-Cool: 0.0 MW', isPass1Active ? 'Pre-Cool Active' : 'Bypass (P0–P8)', isPass1Active ? th.cold : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx));
      } else {
        out.push(drawPill('st_80bar', state, exportMode, Math.round((pump.right + compDropX) / 2), pump.cy + 26, '80.0 bar / 15 °C', 'Pump Suction Split', th.dense, th, boxMap, gFs, gSubFs, pIdx));
      }

      if (vis.thermalInt !== false) {
        const qIntYPos = Math.round((comp.cy + compHeatPortY) / 2);
        out.push(drawPill('st_qint', state, exportMode, compHeatMidX, qIntYPos, `Comp Q: ${d.compQRejTotalMW.toFixed(1)} MW`, '→ Recup. Int.', th.heat, th, boxMap, gFs, gSubFs, pIdx));

        if (isP10) {
          const asuGap = rec.top - asu.bot;
          const qAsuCy = Math.round((asu.bot + rec.top) / 2);
          const qAsuCx = asuGap >= 40 ? rec.cx : (rec.cx + 96);
          out.push(drawPill('st_qasu', state, exportMode, qAsuCx, qAsuCy, `Q_ASU: ${qAsuStr} MWth`, 'ASU Heat Integration', th.heat, th, boxMap, gFs, gSubFs, pIdx));
        }
      }
      if (isBleed) out.push(drawPill('st_bleed', state, exportMode, bleed.cx, bleed.top - 26, `Bleed = ${d.extraction.toFixed(2)} kg/s`, 'Matches Fuel + O₂', th.bleed, th, boxMap, gFs, gSubFs, pIdx));
    }

    // Bottom Model Basis Bar (clickable & editable)
    if (vis.basisNote !== false && !compact) {
      const bBar = B.basis_bar;
      const footY = showHrs ? bBar.y : 596;
      const autoBasis = `Model Basis: Single-Shaft Brayton (Gen ══ Turb ══ Comp) · Recup. Heat Int.: Comp Q_rej + Q_ASU (${qAsuStr} MWth @ P10) · External HRS (3-Pass): ${hrs.hrsTot.toFixed(1)} MWth`;
      const basisTxt = getLbl(state, 'basis_bar', autoBasis, pIdx);
      const bFs = fitFontSize(basisTxt, 9.2 * th.fontBump * gFs * gSubFs * bBar.fsMul, bBar.w - 24, true);
      out.push(editableWrap('basis_bar', state, exportMode, bBar.x, footY, bBar.w, bBar.h,
        `<rect x="${f(bBar.x)}" y="${f(footY)}" width="${f(bBar.w)}" height="${f(bBar.h)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>` +
        `<text x="${f(bBar.cx)}" y="${f(footY + bBar.h / 2)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(bFs)}" font-weight="600" fill="${th.sub}">${esc(basisTxt)}</text>`
      ));
    }

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H, boxMap };
  }

  // =========================================================================
  // 2. 2×2 STARTUP PROGRESSION MATRIX (P0, P1, P9, P10)
  // =========================================================================
  function buildMatrix2x2(phases, state, { exportMode = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web;
    const qAsuStr = fmtQ(getQAsuMW(state));
    const showHrs = !state.vis || state.vis.heatRejection !== false;
    const W = 1280, H = showHrs ? 824 : 768, pw = 612, ph = showHrs ? 384 : 356;
    const row2Y = showHrs ? 422 : 394;
    const slots = [
      { d: phases[0],  x: 18,  y: 18,    title: 'A. P0 — Zero-Fuel Motoring (η_is = 0, Startup Motor & Preheat ON)' },
      { d: phases[1],  x: 650, y: 18,    title: 'B. P1 — FSNL Ignition (LOX + Pump ON, W_elec = 0)' },
      { d: phases[9],  x: 18,  y: row2Y, title: 'C. P9 — Base Load (ASU Decoupled, V-CUS Bleed OPEN)' },
      { d: phases[10], x: 650, y: row2Y, title: `D. P10 — Design Point (Q_ASU ${qAsuStr} MWth, 583.2 MW / 76.0%)` }
    ];
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    slots.forEach(s => {
      const inner = buildPlanarPFD(s.d, state, { exportMode: true, compact: true });
      const innerBody = inner.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const sx = (pw - 12) / inner.width;
      const sy = (ph - 36) / inner.height;
      const sc = Math.min(sx, sy);
      const dx = Math.round((pw - inner.width * sc) / 2);
      const dy = 31 + Math.round(((ph - 34) - inner.height * sc) / 2);
      out.push(`<g transform="translate(${s.x} ${s.y})">`);
      out.push(`<rect x="0" y="0" width="${pw}" height="${ph}" rx="10" fill="#ffffff" stroke="${s.d.p === 10 ? th.cold : (s.d.p === 9 ? th.warm : '#cbd5e1')}" stroke-width="1.6"/>`);
      out.push(`<rect x="0" y="0" width="${pw}" height="28" rx="10" fill="#f8fafc"/><line x1="0" y1="28" x2="${pw}" y2="28" stroke="#e2e8f0" stroke-width="1"/>`);
      out.push(`<text x="12" y="18.5" font-family="'Inter', sans-serif" font-size="11.2" font-weight="800" fill="${th.text}">${esc(s.title)}</text>`);
      out.push(`<g transform="translate(${dx} ${dy}) scale(${sc.toFixed(4)})">${innerBody}</g>`);
      out.push(`</g>`);
    });
    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H, boxMap: {} };
  }

  // =========================================================================
  // 3. RECUPERATOR & EXCLUSIVE THERMAL INTEGRATION CONTROL VOLUME (CV) + HRS
  // =========================================================================
  function buildRecupCV(d, phases, state, { exportMode = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, p9 = phases[9], p10 = phases[10];
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1140, H = 662, isP10 = d.p === 10, pIdx = d.p;
    const qAsu = getQAsuMW(state), qAsuStr = fmtQ(qAsu);
    const hrs = getPhaseHrs(d);
    const totalQInt = (d.compQRejTotalMW + (isP10 ? qAsu : 0)).toFixed(1);
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, buildMarkers(th), `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    out.push(`<text x="28" y="34" font-family="${sans}" font-size="15" font-weight="800" fill="${th.text}">Multi-Stream Recuperator &amp; Exclusive Thermal Integration Control Volume — P${d.p} (${esc(d.mode)})</text>`);
    out.push(`<text x="28" y="54" font-family="${mono}" font-size="11" fill="${th.sub}">Internal Recovery (Comp Q_rej + Q_ASU → Recup.) Strictly Separated from External 3-Pass Heat Rejection System (HRS)</text>`);

    // Dashed CV Boundary
    out.push(`<rect x="280" y="88" width="580" height="360" rx="14" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="2.2" stroke-dasharray="7 4"/>`);
    out.push(`<text x="570" y="116" text-anchor="middle" font-family="${sans}" font-size="13" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup', undefined, pIdx))} (Control Volume)</text>`);

    // 3 Internal Channels
    out.push(`<rect x="315" y="140" width="510" height="72" rx="8" fill="${th.zoneHot}" stroke="${th.warm}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="170" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_hot', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="192" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">Diffuser Exit In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(2)} bar · h = ${d.recup.hHotIn.toFixed(1)} kJ/kg (S6: ${d.s6OutT.toFixed(1)} °C / ${d.s6OutP.toFixed(2)} bar)</text>`);

    out.push(`<rect x="315" y="232" width="510" height="78" rx="8" fill="${th.zoneCold}" stroke="${th.cold}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="262" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cold', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="284" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">HP CO₂ In: ${d.hpFlow.toFixed(1)} kg/s (h = ${d.recup.hColdIn.toFixed(1)} kJ/kg) → Diluent Out: ${d.tDil.toFixed(1)} °C (${d.dilFlow.toFixed(1)} kg/s)</text>`);

    out.push(`<rect x="315" y="330" width="510" height="84" rx="8" fill="${th.zoneInt}" stroke="${th.heat}" stroke-width="1.5" stroke-dasharray="5 3"/>`);
    out.push(`<text x="570" y="357" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cool', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="377" text-anchor="middle" font-family="${mono}" font-size="10.2" fill="${th.sub}">Blade Coolant Bleed: ${d.coolFlow.toFixed(1)} kg/s @ ${d.tCoolSupply.toFixed(1)} °C</text>`);
    out.push(`<text x="570" y="397" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.heat}">${isP10 ? `Q_ASU: ${qAsuStr} MWth + Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW (Total R163: ${totalQInt} MWth)` : `Comp Intercooler Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW (R163) · Q_ASU: DECOUPLED (0 MWth)`}</text>`);

    // External Streams Entering/Leaving CV
    const arr = (p, col, m) => `<path d="${p}" fill="none" stroke="${col}" stroke-width="2.6" marker-end="url(#${m})"/>`;
    out.push(arr('M 36 176 L 311 176', th.warm, 'aWarm'));
    out.push(`<text x="170" y="164" text-anchor="middle" font-family="${mono}" font-size="10.3" font-weight="700" fill="${th.warm}">From Diffuser: ${d.texh.toFixed(1)} °C / ${d.pexh.toFixed(1)} bar</text>`);

    out.push(arr('M 825 176 L 1100 176', th.cold, 'aCold'));
    out.push(`<text x="965" y="164" text-anchor="middle" font-family="${mono}" font-size="10.3" font-weight="700" fill="${th.cold}">To Water Separator &amp; HRS (${d.exhFlow.toFixed(1)} kg/s)</text>`);

    out.push(arr('M 1100 271 L 829 271', th.dense, 'aDense'));
    out.push(`<text x="965" y="258" text-anchor="middle" font-family="${mono}" font-size="10.3" font-weight="700" fill="${th.dense}">From 3-Stage Pump (${d.pMax.toFixed(1)} bar · ${d.hpFlow.toFixed(1)} kg/s)</text>`);

    out.push(arr('M 315 271 L 40 271', th.hot, 'aHot'));
    out.push(`<text x="174" y="258" text-anchor="middle" font-family="${mono}" font-size="10.3" font-weight="700" fill="${th.hot}">To Combustor Diluent: ${d.tDil.toFixed(1)} °C</text>`);

    out.push(arr('M 315 372 L 40 372', th.cold, 'aCold'));
    out.push(`<text x="174" y="359" text-anchor="middle" font-family="${mono}" font-size="10.3" font-weight="700" fill="${th.cold}">To 6-Stage Turbine Cooling (${d.tCoolSupply.toFixed(0)} °C)</text>`);

    out.push(arr('M 1100 372 L 829 372', th.heat, 'aHeat'));
    out.push(`<text x="966" y="355" text-anchor="middle" font-family="${mono}" font-size="10.1" font-weight="700" fill="${th.heat}">${isP10 ? `Q_ASU: ${qAsuStr} MWth + Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW` : `Comp Intercooling Q_rej (${d.compQRejTotalMW.toFixed(1)} MW)`}</text>`);
    if (isP10) {
      out.push(`<text x="966" y="390" text-anchor="middle" font-family="${mono}" font-size="9.6" font-weight="600" fill="${th.sub}">Total Internal Heat Int. (R163): ${totalQInt} MWth</text>`);
    }

    // P9 -> P10 Thermal Integration Benchmark Strip
    out.push(`<rect x="28" y="472" width="${W - 56}" height="62" rx="9" fill="#fff7ed" stroke="${th.heat}" stroke-width="1.3"/>`);
    out.push(`<text x="48" y="495" font-family="${sans}" font-size="11.3" font-weight="800" fill="${th.heat}">Internal Heat Recovery Benchmark — P9 → P10 ASU Thermal Integration (Q_ASU = ${qAsuStr} MWth)</text>`);
    out.push(`<text x="48" y="518" font-family="${mono}" font-size="10.3" fill="${th.text}">Q_ASU: ${qAsuStr} MWth · T_dil: ${p9.tDil.toFixed(1)} → ${p10.tDil.toFixed(1)} °C (+${(p10.tDil - p9.tDil).toFixed(1)} °C) · Fuel Q_in: ${p9.qInMW.toFixed(1)} → ${p10.qInMW.toFixed(1)} MW (−${(p9.qInMW - p10.qInMW).toFixed(1)} MW) · Gross: ${p9.grossMW.toFixed(1)} → ${p10.grossMW.toFixed(1)} MW</text>`);

    // Cold-End External Heat Rejection System (HRS) 4-Column Breakdown Strip (Active Phase)
    out.push(`<rect x="28" y="548" width="${W - 56}" height="94" rx="9" fill="${th.hrsFill}" stroke="${th.hrs}" stroke-width="1.4"/>`);
    out.push(`<text x="48" y="570" font-family="${sans}" font-size="11.3" font-weight="800" fill="${th.hrs}">Cold-End External Heat Rejection System (HRS) Breakdown — P${d.p} (Excludes Comp Q_rej &amp; Q_ASU)</text>`);

    const cards = [
      { title: 'Pass 1 · Exhaust Pre-Cool / Knockout', val: `${hrs.n184.toFixed(2)} MWth`, sub: hrs.n184 > 0.01 ? 'Pre-Cool Active' : 'Inactive / Bypass (P0–P8)', stroke: hrs.n184 > 0.01 ? th.cold : th.idleStroke },
      { title: 'Pass 2 · 80-bar CO₂ Liquefaction', val: `${hrs.n191.toFixed(2)} MWth`, sub: `Comp Exit ${hrs.n188.toFixed(2)} → 15.0 °C`, stroke: th.hrs },
      { title: 'Pass 3 · sCO₂ Pump Intercooling', val: `${hrs.icTot.toFixed(2)} MWth`, sub: `IC 1→2: ${hrs.ic12.toFixed(1)} · IC 2→3: ${hrs.ic23.toFixed(1)} MW`, stroke: hrs.icTot > 0.01 ? th.dense : th.idleStroke },
      { title: 'Total External HRS Q_rej (ΣQ_HRS)', val: `${hrs.hrsTot.toFixed(2)} MWth`, sub: 'Pass 1 + Pass 2 + Pass 3', stroke: th.hrs, boldBg: true }
    ];
    const cw = 250, cGap = 14, cStartX = 48, cY = 580, cH = 50;
    cards.forEach((cd, idx) => {
      const cx = cStartX + idx * (cw + cGap);
      out.push(`<rect x="${cx}" y="${cY}" width="${cw}" height="${cH}" rx="6" fill="${cd.boldBg ? '#e0f2fe' : '#ffffff'}" stroke="${cd.stroke}" stroke-width="${cd.boldBg ? '1.6' : '1.1'}"/>`);
      out.push(`<text x="${cx + 10}" y="${cY + 15}" font-family="${sans}" font-size="9.4" font-weight="700" fill="${th.sub}">${esc(cd.title)}</text>`);
      out.push(`<text x="${cx + 10}" y="${cY + 31}" font-family="${mono}" font-size="11.5" font-weight="800" fill="${cd.boldBg ? th.hrs : th.text}">${esc(cd.val)}</text>`);
      out.push(`<text x="${cx + 10}" y="${cY + 44}" font-family="${mono}" font-size="8.7" fill="${th.sub}">${esc(cd.sub)}</text>`);
    });

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H, boxMap: {} };
  }

  global.ALLAM_PFD = {
    ENGINE_VERSION: '2026.12.19',
    THEMES,
    DEFAULT_Q_ASU_MW,
    DEFAULT_BOXES,
    LABEL_CATALOG,
    DEFAULT_LABELS,
    SUBTITLE_PAIRS,
    fmtQ,
    getPhaseHrs,
    buildPlanarPFD,
    buildMatrix2x2,
    buildRecupCV
  };
})(window);