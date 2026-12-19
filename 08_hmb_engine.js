/**
 * Allam Cycle Suite — Studio 08 Moving HMB Startup Movie Engine
 * Mirrors Studio 07 Single-Shaft Brayton (+ P0 Startup Motor), Explicit Post-Recuperator Cold-End Bypass (P0-P8),
 * Post-Cooling Water & CO2 Separator (P9-P10), Horizontal 3-Pass HRS Cooling Coils + Cooling Tower,
 * 17 Numbered Boundary Streams, and Legend.
 * Continuous interpolation across t in [0, 10], 60 FPS particle animation with smooth t in [8, 9] bypass cross-fade,
 * and full Admin box-content editing.
 */
(function (global) {
  'use strict';

  const THEMES = {
    web: {
      name: 'Web Academic', bg: '#ffffff', text: '#0f172a', sub: '#475569', muted: '#94a3b8',
      hot: '#dc2626', warm: '#d97706', diffuser: '#7c3aed', cold: '#0284c7', dense: '#0f766e',
      fuel: '#b45309', o2: '#0d9488', heat: '#ea580c', bleed: '#be123c', shaft: '#1e293b',
      air: '#2563eb', n2: '#64748b',
      hrs: '#0369a1', hrsFill: '#f0f9ff', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#334155', recupFill: '#f8fafc', zoneHot: '#fef2f2', zoneCold: '#f0f9ff', zoneInt: '#fff7ed',
      idleFill: '#f8fafc', idleStroke: '#cbd5e1', idleText: '#94a3b8', pillBg: '#ffffff', strokeW: 2.2, fontBump: 1.0
    },
    viva: {
      name: 'Viva Slide', bg: '#ffffff', text: '#0f172a', sub: '#334155', muted: '#64748b',
      hot: '#b91c1c', warm: '#b45309', diffuser: '#6d28d9', cold: '#0369a1', dense: '#0f766e',
      fuel: '#92400e', o2: '#0d9488', heat: '#c2410c', bleed: '#9f1239', shaft: '#0f172a',
      air: '#1d4ed8', n2: '#475569',
      hrs: '#075985', hrsFill: '#e0f2fe', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#0f172a', recupFill: '#f1f5f9', zoneHot: '#fee2e2', zoneCold: '#e0f2fe', zoneInt: '#ffedd5',
      idleFill: '#f1f5f9', idleStroke: '#94a3b8', idleText: '#64748b', pillBg: '#ffffff', strokeW: 2.6, fontBump: 1.06
    },
    journal: {
      name: 'Journal Print (Okabe-Ito)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#D55E00', warm: '#E69F00', diffuser: '#332288', cold: '#0072B2', dense: '#009E73',
      fuel: '#E69F00', o2: '#009E73', heat: '#D55E00', bleed: '#CC79A7', shaft: '#000000',
      air: '#0072B2', n2: '#595959',
      hrs: '#0072B2', hrsFill: '#f0f7fc', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#fff7ed', zoneCold: '#f0f7fc', zoneInt: '#fefce8',
      idleFill: '#fafafa', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    },
    bw: {
      name: 'B&W Print (Monochrome)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#000000', warm: '#262626', diffuser: '#000000', cold: '#404040', dense: '#171717',
      fuel: '#262626', o2: '#404040', heat: '#000000', bleed: '#000000', shaft: '#000000',
      air: '#262626', n2: '#525252',
      hrs: '#262626', hrsFill: '#f5f5f5', hrsPassFill: '#ffffff',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#f5f5f5', zoneCold: '#ffffff', zoneInt: '#f5f5f5',
      idleFill: '#ffffff', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    }
  };

  const DEFAULT_Q_ASU_MW = 123;
  const W = 1320;
  const H = 844;

  // Preserves all existing Studio 08 IDs + adds editable Cold-End Bypass pill (st_bypass / st_bypass_sub)
  const LABEL_CATALOG = [
    { id: 'hud_regime',      group: 'Header & Footer',      label: 'Top Phase Regime Badge',        def: '' },
    { id: 'hud_metrics',     group: 'Header & Footer',      label: 'Top Metrics Summary Strip',     def: '' },
    { id: 'eq_legend',       group: 'Header & Footer',      label: 'Legend Card Title',             def: 'Process & Symbol Legend' },
    { id: 'basis_bar',       group: 'Header & Footer',      label: 'Bottom Model Basis Footnote',   def: '' },

    { id: 'eq_comb',         group: 'Equipment Boxes',      label: 'Combustor Title',               def: 'Oxy-Fuel Combustor' },
    { id: 'eq_comb_sub',     group: 'Equipment Boxes',      label: 'Combustor Fine Print',          def: '', isSub: true },
    { id: 'eq_turb',         group: 'Equipment Boxes',      label: 'Turbine Title',                 def: '6-Stage sCO₂ Turbine' },
    { id: 'eq_turb_sub',     group: 'Equipment Boxes',      label: 'Turbine Fine Print',            def: '', isSub: true },
    { id: 'eq_diff',         group: 'Equipment Boxes',      label: 'Diffuser Title',                def: 'Diffuser' },
    { id: 'eq_diff_sub',     group: 'Equipment Boxes',      label: 'Diffuser Fine Print',           def: '', isSub: true },
    { id: 'eq_gen',          group: 'Equipment Boxes',      label: 'Generator Title',               def: 'Generator (η=98%)' },
    { id: 'eq_gen_sub',      group: 'Equipment Boxes',      label: 'Generator Fine Print',          def: '', isSub: true },
    { id: 'eq_comp',         group: 'Equipment Boxes',      label: 'Main CO₂ Compressor Title',     def: 'Main CO₂ Compressor' },
    { id: 'eq_comp_sub',     group: 'Equipment Boxes',      label: 'Compressor Fine Print',         def: '', isSub: true },
    { id: 'eq_motor',        group: 'Equipment Boxes',      label: 'Startup Motor Title',           def: 'Startup Motor' },
    { id: 'eq_motor_sub',    group: 'Equipment Boxes',      label: 'Startup Motor Fine Print',      def: '', isSub: true },
    { id: 'eq_cooler',       group: 'Equipment Boxes',      label: 'Water & CO₂ Separator Title',   def: 'Water & CO₂ Separator' },
    { id: 'eq_cooler_sub',   group: 'Equipment Boxes',      label: 'Separator Fine Print',          def: '', isSub: true },
    { id: 'eq_pump',         group: 'Equipment Boxes',      label: '3-Stage sCO₂ Pump Title',       def: '3-Stage sCO₂ Pump' },
    { id: 'eq_pump_sub',     group: 'Equipment Boxes',      label: 'sCO₂ Pump Fine Print',          def: '', isSub: true },

    { id: 'eq_recup',        group: 'Recuperator Zones',    label: 'Recuperator Title',             def: 'Multi-Stream Recuperator' },
    { id: 'rz_hot',          group: 'Recuperator Zones',    label: 'Zone 1 Title (Hot Exhaust)',    def: 'Hot Exhaust Pass (LP CO₂)' },
    { id: 'rz_hot_sub',      group: 'Recuperator Zones',    label: 'Zone 1 Fine Print',             def: '', isSub: true },
    { id: 'rz_cool',         group: 'Recuperator Zones',    label: 'Zone 2 Title (Coolant / Heat)', def: 'Blade Coolant + ASU/Comp Heat' },
    { id: 'rz_cool_sub',     group: 'Recuperator Zones',    label: 'Zone 2 Fine Print',             def: '', isSub: true },
    { id: 'rz_cold',         group: 'Recuperator Zones',    label: 'Zone 3 Title (HP Recycle)',     def: 'HP Recycle & Diluent Pass' },
    { id: 'rz_cold_sub',     group: 'Recuperator Zones',    label: 'Zone 3 Fine Print',             def: '', isSub: true },

    { id: 'eq_hrs',          group: 'Heat Rejection (HRS)', label: 'HRS Manifold Title',            def: 'External Heat Rejection System (HRS) — 3-Pass Cooling Manifold' },
    { id: 'hrs_p1',          group: 'Heat Rejection (HRS)', label: 'HRS Pass 1 Title (Pre-Cool)',   def: 'Pass 1 · Exhaust Cooling' },
    { id: 'hrs_p1_sub',      group: 'Heat Rejection (HRS)', label: 'HRS Pass 1 Fine Print',         def: '', isSub: true },
    { id: 'hrs_p2',          group: 'Heat Rejection (HRS)', label: 'HRS Pass 2 Title (80-bar Liq)', def: 'Pass 2 · 80-bar Liquefaction' },
    { id: 'hrs_p2_sub',      group: 'Heat Rejection (HRS)', label: 'HRS Pass 2 Fine Print',         def: '', isSub: true },
    { id: 'hrs_p3',          group: 'Heat Rejection (HRS)', label: 'HRS Pass 3 Title (Pump IC)',    def: 'Pass 3 · Pump Intercooling' },
    { id: 'hrs_p3_sub',      group: 'Heat Rejection (HRS)', label: 'HRS Pass 3 Fine Print',         def: '', isSub: true },
    { id: 'eq_hrs_sink',     group: 'Heat Rejection (HRS)', label: 'Cooling Tower / Heat Sink',     def: 'Ambient Heat Rejection' },
    { id: 'eq_hrs_sink_sub', group: 'Heat Rejection (HRS)', label: 'Heat Sink Fine Print',          def: '', isSub: true },

    { id: 'eq_fuel',         group: 'Utilities & Feeds',    label: 'Fuel Supply / Comp. Title',     def: 'CH₄ Fuel Compressor' },
    { id: 'eq_fuel_sub',     group: 'Utilities & Feeds',    label: 'Fuel Supply Fine Print',        def: '', isSub: true },
    { id: 'eq_lox',          group: 'Utilities & Feeds',    label: 'Stored LOX / Backup O₂ Title',  def: 'Stored LOX / Backup O₂' },
    { id: 'eq_lox_sub',      group: 'Utilities & Feeds',    label: 'Stored LOX Fine Print',         def: '', isSub: true },
    { id: 'eq_preheat',      group: 'Utilities & Feeds',    label: 'External Preheat Title',        def: 'External Preheat Source' },
    { id: 'eq_preheat_sub',  group: 'Utilities & Feeds',    label: 'External Preheat Fine Print',   def: '', isSub: true },
    { id: 'eq_asu',          group: 'Utilities & Feeds',    label: 'Integrated ASU Title',          def: 'Integrated ASU + Heat Recovery' },
    { id: 'eq_asu_sub',      group: 'Utilities & Feeds',    label: 'Integrated ASU Fine Print',     def: '', isSub: true },
    { id: 'eq_bleed',        group: 'Utilities & Feeds',    label: 'V-CUS Separation Export Title', def: 'CO₂ + H₂O Export (V-CUS)' },
    { id: 'eq_bleed_sub',    group: 'Utilities & Feeds',    label: 'V-CUS Export Fine Print',       def: '', isSub: true },

    { id: 'st_air',          group: 'Stream Pills',         label: 'Stream 1: Ambient Air (ASU)',   def: '' },
    { id: 'st_air_sub',      group: 'Stream Pills',         label: 'Stream 1 Fine Print',           def: '', isSub: true },
    { id: 'st_n2',           group: 'Stream Pills',         label: 'Stream 2: N₂ Vent (ASU)',       def: '' },
    { id: 'st_n2_sub',       group: 'Stream Pills',         label: 'Stream 2 Fine Print',           def: '', isSub: true },
    { id: 'st_o2',           group: 'Stream Pills',         label: 'Stream 5: O₂ Oxidizer',         def: '' },
    { id: 'st_o2_sub',       group: 'Stream Pills',         label: 'Stream 5 Fine Print',           def: '', isSub: true },
    { id: 'st_dil',          group: 'Stream Pills',         label: 'Stream 6: Diluent CO₂',         def: '' },
    { id: 'st_dil_sub',      group: 'Stream Pills',         label: 'Stream 6 Fine Print',           def: '', isSub: true },
    { id: 'st_tit',          group: 'Stream Pills',         label: 'Stream 7: Turbine Inlet',       def: '' },
    { id: 'st_tit_sub',      group: 'Stream Pills',         label: 'Stream 7 Fine Print',           def: '', isSub: true },
    { id: 'st_blade',        group: 'Stream Pills',         label: 'Stream 8: Blade Coolant',       def: '' },
    { id: 'st_blade_sub',    group: 'Stream Pills',         label: 'Stream 8 Fine Print',           def: '', isSub: true },
    { id: 'st_s6',           group: 'Stream Pills',         label: 'Stream 9: S6 Exit',             def: '' },
    { id: 'st_s6_sub',       group: 'Stream Pills',         label: 'Stream 9 Fine Print',           def: '', isSub: true },
    { id: 'st_exh',          group: 'Stream Pills',         label: 'Stream 10: Diffuser Exit',      def: '' },
    { id: 'st_exh_sub',      group: 'Stream Pills',         label: 'Stream 10 Fine Print',          def: '', isSub: true },
    { id: 'st_rec_exh',      group: 'Stream Pills',         label: 'Stream 11: Recup. Cold Exit',   def: '' },
    { id: 'st_rec_exh_sub',  group: 'Stream Pills',         label: 'Stream 11 Fine Print',          def: '', isSub: true },
    { id: 'st_bypass',       group: 'Stream Pills',         label: 'Cold-End Bypass Line (P0–P8)',  def: '' },
    { id: 'st_bypass_sub',   group: 'Stream Pills',         label: 'Cold-End Bypass Fine Print',    def: '', isSub: true },
    { id: 'st_hrs_p1',       group: 'Stream Pills',         label: 'Stream 12: Cooled Exhaust',     def: '' },
    { id: 'st_hrs_p1_sub',   group: 'Stream Pills',         label: 'Stream 12 Fine Print',          def: '', isSub: true },
    { id: 'st_bleed',        group: 'Stream Pills',         label: 'Stream 13: Separation Export',  def: '' },
    { id: 'st_bleed_sub',    group: 'Stream Pills',         label: 'Stream 13 Fine Print',          def: '', isSub: true },
    { id: 'st_comp_suc',     group: 'Stream Pills',         label: 'Stream 14: Comp. Suction',      def: '' },
    { id: 'st_comp_suc_sub', group: 'Stream Pills',         label: 'Stream 14 Fine Print',          def: '', isSub: true },
    { id: 'st_comp_dis',     group: 'Stream Pills',         label: 'Stream 15: Comp. Discharge',    def: '' },
    { id: 'st_comp_dis_sub', group: 'Stream Pills',         label: 'Stream 15 Fine Print',          def: '', isSub: true },
    { id: 'st_80bar',        group: 'Stream Pills',         label: 'Stream 16: Pump Suction',       def: '' },
    { id: 'st_80bar_sub',    group: 'Stream Pills',         label: 'Stream 16 Fine Print',          def: '', isSub: true },
    { id: 'st_hp_cold',      group: 'Stream Pills',         label: 'Stream 17: Pump Discharge',     def: '' },
    { id: 'st_hp_cold_sub',  group: 'Stream Pills',         label: 'Stream 17 Fine Print',          def: '', isSub: true },
    { id: 'st_shaft',        group: 'Stream Pills',         label: 'Brayton Shaft Tag',             def: '' },
    { id: 'st_shaft_sub',    group: 'Stream Pills',         label: 'Brayton Shaft Fine Print',      def: '', isSub: true },
    { id: 'st_qasu',         group: 'Stream Pills',         label: 'ASU Heat Int. (Q_ASU)',         def: '' },
    { id: 'st_qasu_sub',     group: 'Stream Pills',         label: 'ASU Heat Fine Print',           def: '', isSub: true },
    { id: 'st_qint',         group: 'Stream Pills',         label: 'Comp. Heat Int. (Q_rej)',       def: '' },
    { id: 'st_qint_sub',     group: 'Stream Pills',         label: 'Comp. Heat Fine Print',         def: '', isSub: true },
    { id: 'st_pump_ic',      group: 'Stream Pills',         label: 'Pump Intercooling Loop',        def: '' },
    { id: 'st_pump_ic_sub',  group: 'Stream Pills',         label: 'Pump IC Fine Print',            def: '', isSub: true }
  ];

  const DEFAULT_LABELS = Object.fromEntries(LABEL_CATALOG.map(x => [x.id, x.def]));
  const SUBTITLE_PAIRS = {};
  LABEL_CATALOG.forEach(item => {
    if (item.isSub && item.id.endsWith('_sub')) SUBTITLE_PAIRS[item.id.slice(0, -4)] = item.id;
  });

  // Identical base geometry to Studio 07 (1320 x 844)
  const DEFAULT_BOXES = {
    hud_regime:  { cx: 204,  cy: 24,  w: 372, h: 28  },
    hud_metrics: { cx: 636,  cy: 24,  w: 468, h: 28  },
    eq_fuel:     { cx: 122,  cy: 96,  w: 130, h: 46  },
    eq_lox:      { cx: 122,  cy: 150, w: 130, h: 46  },
    eq_preheat:  { cx: 122,  cy: 204, w: 130, h: 46  },
    eq_comb:     { cx: 312,  cy: 142, w: 148, h: 84  },
    eq_gen:      { cx: 140,  cy: 298, w: 136, h: 58  },
    eq_turb:     { cx: 416,  cy: 298, w: 168, h: 106 },
    eq_comp:     { cx: 688,  cy: 298, w: 168, h: 76  },
    eq_motor:    { cx: 688,  cy: 388, w: 106, h: 34  },
    eq_diff:     { cx: 648,  cy: 182, w: 106, h: 54  },
    eq_asu:      { cx: 1014, cy: 44,  w: 218, h: 56  },
    eq_recup:    { cx: 1036, cy: 270, w: 226, h: 236 },
    eq_pump:     { cx: 398,  cy: 534, w: 166, h: 72  },
    eq_cooler:   { cx: 928,  cy: 534, w: 158, h: 72  },
    eq_bleed:    { cx: 1210, cy: 534, w: 164, h: 68  },
    eq_hrs:      { cx: 702,  cy: 716, w: 784, h: 144 },
    eq_hrs_sink: { cx: 1210, cy: 716, w: 164, h: 140 },
    eq_legend:   { cx: 126,  cy: 584, w: 216, h: 396 },
    basis_bar:   { cx: 660,  cy: 816, w: 1284, h: 34 }
  };

  const lerp = (a, b, f) => a + (b - a) * f;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clampNum = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v)) ? Math.max(lo, Math.min(hi, v)) : null;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f1 = n => Number(n.toFixed(1));
  const smoothstep = x => x * x * (3 - 2 * x);

  function fmtQ(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return String(DEFAULT_Q_ASU_MW);
    return Math.abs(num - Math.round(num)) < 0.05 ? String(Math.round(num)) : num.toFixed(1);
  }

  function getLbl(state, id, autoVal, phaseP) {
    const pKey = (phaseP !== undefined && phaseP !== null) ? String(phaseP) : null;
    if (pKey && state.phaseLabels && state.phaseLabels[pKey]) {
      const pOv = state.phaseLabels[pKey][id];
      if (pOv !== undefined && pOv !== '') return pOv;
    }
    const custom = state.labels && state.labels[id];
    if (custom !== undefined && custom !== '') return custom;
    return autoVal !== undefined ? autoVal : (DEFAULT_LABELS[id] || '');
  }

  function getSizeOverride(state, id) {
    const c = state && state.boxSizes && state.boxSizes[id];
    if (!c || typeof c !== 'object') return { w: null, h: null, fsMul: 1, subFsMul: 1, hideSub: false };
    const maxW = id === 'eq_hrs' ? 920 : (id === 'basis_bar' ? 1300 : (id === 'hud_metrics' ? 660 : 440));
    const maxH = id === 'eq_legend' ? 460 : 360;
    const w = (c.w !== null && c.w !== undefined && c.w !== '') ? clampNum(Number(c.w), 60, maxW) : null;
    const h = (c.h !== null && c.h !== undefined && c.h !== '') ? clampNum(Number(c.h), 18, maxH) : null;
    const fPct = (c.fontScale !== null && c.fontScale !== undefined && c.fontScale !== '') ? clampNum(Number(c.fontScale), 65, 155) : null;
    const subPct = (c.subFontScale !== null && c.subFontScale !== undefined && c.subFontScale !== '') ? clampNum(Number(c.subFontScale), 55, 155) : null;
    return {
      w, h,
      fsMul: fPct ? (fPct / 100) : 1,
      subFsMul: subPct ? (subPct / 100) : 1,
      hideSub: Boolean(c.hideSub)
    };
  }

  function getSubText(state, id, autoSub, phaseP) {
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
      if (autoSub !== undefined) return autoSub;
      return DEFAULT_LABELS[subId] || '';
    }
    return autoSub || '';
  }

  function resolveBox(state, id) {
    const base = DEFAULT_BOXES[id];
    const ov = getSizeOverride(state, id);
    const w = ov.w || base.w, h = ov.h || base.h;
    const x = base.cx - w / 2, y = base.cy - h / 2;
    return {
      id, cx: base.cx, cy: base.cy, w, h, autoW: base.w, autoH: base.h,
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

  function layoutTwoLines(cy, availH, rawFT, rawFS, hasSub) {
    if (!hasSub) {
      return { yT: cy, yS: cy, fT: Math.min(rawFT, Math.max(7, availH - 6)), fS: 0 };
    }
    const gap = Math.max(3, Math.min(6, availH * 0.10));
    const totalH = rawFT + gap + rawFS;
    const maxH = Math.max(14, availH - 8);
    const vScale = totalH > maxH ? (maxH / totalH) : 1;
    const fT = rawFT * vScale, fS = rawFS * vScale, g = gap * vScale;
    return { yT: cy - (fS + g) / 2, yS: cy + (fT + g) / 2, fT, fS };
  }

  // Extract phase boundary temperatures & HRS values safely for interpolation
  function phaseExtraMetrics(d) {
    const firstComp = (d.compStages && d.compStages[0]) ? d.compStages[0] : null;
    const lastComp = (d.compStages && d.compStages.length) ? d.compStages[d.compStages.length - 1] : null;
    const lastPump = (d.pumpStages && d.pumpStages.length) ? d.pumpStages[d.pumpStages.length - 1] : null;
    const fc = d.fuelComp || { pin: 70.0, pout: d.pMax, tin: 15.0, tout: 15.0 };
    const n184 = Number(d.qCoolerKnockoutMW || 0);
    const n188 = Number(d.compExitTempC || (lastComp ? lastComp.tout : 35.8));
    const n191 = Number(d.qCoolerLiquefyMW || 0);
    const ic12 = Number(d.qPumpIC12MW || 0);
    const ic23 = Number(d.qPumpIC23MW || 0);
    const icTot = Number(d.qPumpICTotalMW !== undefined ? d.qPumpICTotalMW : (ic12 + ic23));
    const hrsTot = Number(d.qHrsTotalMW !== undefined ? d.qHrsTotalMW : (n184 + n191 + icTot));
    const tCompSucC = firstComp ? Number(firstComp.tin) : 15.0;
    const tRecupExhC = n184 > 0.01 ? 45.34 : tCompSucC;
    const tPumpOutC = lastPump ? Number(lastPump.tout) : 15.0;
    const pCombBar = Math.max(d.pin, Number((d.pMax - 2.0).toFixed(1)));
    const mTurbIn = (d.turbineStages && d.turbineStages[0]) ? d.turbineStages[0].mass : (d.dilFlow + d.fuel + d.o2);
    const airFlow = d.p === 10 ? (d.asuAirFlow || 267.006) : 0.0;
    const n2Flow = d.p === 10 ? Math.max(0, airFlow - d.o2) : 0.0;
    return { n184, n188, n191, ic12, ic23, icTot, hrsTot, tCompSucC, tRecupExhC, tPumpOutC, pCombBar, mTurbIn, airFlow, n2Flow, fcTout: fc.tout, fcPin: fc.pin, fcTin: fc.tin };
  }

  function getRegimeStory(t, qAsuMW) {
    const qStr = fmtQ(qAsuMW);
    const stories = [
      { min: 0,    max: 0.45, badge: 'P0 · Zero-Fuel Motoring',       story: 'Startup Motor drives Main CO₂ Compressor (0.90 MW) with Cold-End Bypass OPEN (HRS Pass 1 & Separator bypassed); external preheat (3.18 MW) warms 224.4 kg/s sCO₂ while HRS Pass 2 rejects 30.6 MWth.' },
      { min: 0.45, max: 1.55, badge: 'P1 · FSNL Ignition',            story: 'Combustor ignites CH₄ + stored LOX; Startup Motor disengages as Turbine drives Compressor (0.0 MW net); Cold-End Bypass remains OPEN while sCO₂ Pump engages (2 stages, 15.8 MWth IC; HRS 203.5 MWth).' },
      { min: 1.55, max: 5.5,  badge: 'P2–P5 · Pump-Led Lift',         story: 'Fuel ramps 35% → 65% with Cold-End Bypass OPEN (HRS Pass 1 & Separator bypassed, V-CUS CLOSED); Pump lifts pressure (179 → 266 bar) adding a 2nd intercooler at P5 (37.6 MWth Pump IC; HRS 250.9 MWth).' },
      { min: 5.5,  max: 8.2,  badge: 'P6–P8 · Backpressure Step-Down',story: 'Multi-stage CO₂ Compressor scales 3 → 6 stages, lowering diffuser exit (56.0 → 40.0 bar) with Cold-End Bypass OPEN; 80-bar Liquefaction peaks at 226.7 MWth (P8, total HRS 265.4 MWth).' },
      { min: 8.2,  max: 9.45, badge: 'P9 · Base Load (ASU Decoupled)',story: 'TIT reaches 1,150 °C ceiling (530.4 MW); Cold-End Bypass CLOSES as 3W-V diverts 45.3 °C exhaust through HRS Pass 1 (49.2 MWth → 15.0 °C) and Water & CO₂ Separator (V-CUS opens at 81.18 kg/s).' },
      { min: 9.45, max: 10.1, badge: 'P10 · Design Point (ASU ON)',   story: `Integrated ASU (267.0 kg/s Air) injects Q_ASU = ${qStr} MWth into Recuperator (+40.5 °C T_dil → 720 °C), lifting output to 583.2 MW (76.0% eff.) with full cooling/separation (V-CUS 76.76 kg/s, HRS 298.3 MWth).` }
    ];
    return stories.find(r => t >= r.min && t <= r.max) || stories[stories.length - 1];
  }

  function getInterpolatedState(phases, t, qAsuMW) {
    const tc = clamp(t, 0, 10);
    const i0 = Math.floor(tc);
    const i1 = Math.min(10, i0 + 1);
    const rawF = tc - i0;
    const isKeyTransition = (i0 === 0 && i1 === 1) || (i0 === 8 && i1 === 9) || (i0 === 9 && i1 === 10);
    const f = isKeyTransition ? smoothstep(rawF) : lerp(rawF, smoothstep(rawF), 0.35);
    const a = phases[i0], b = phases[i1];
    const ea = phaseExtraMetrics(a), eb = phaseExtraMetrics(b);

    const numFields = [
      'fuelRatio', 'fuel', 'o2', 'qInMW', 'tin', 'pin', 'pMax',
      's6OutT', 's6OutP', 'texh', 'pexh', 'turbMechMW', 'compMW',
      'grossMW', 'pumpShaftMW', 'pumpMW', 'wFuelCompMW',
      'exhFlow', 'hpFlow', 'coolFlow', 'dilFlow', 'tDil', 'tCoolSupply',
      'qPreheatMW', 'asuAirFlow', 'extraction', 'compQRejTotalMW', 'totalCompMW'
    ];
    const out = { t: tc, pNearest: Math.round(tc), i0, i1, frac: f };
    numFields.forEach(k => { out[k] = lerp(a[k] || 0, b[k] || 0, f); });

    // Interpolate all HRS & boundary temperature fields continuously across t in [0, 10]
    out.qCoolerKnockoutMW = lerp(ea.n184, eb.n184, f);
    out.compExitTempC     = lerp(ea.n188, eb.n188, f);
    out.qCoolerLiquefyMW  = lerp(ea.n191, eb.n191, f);
    out.qPumpIC12MW       = lerp(ea.ic12, eb.ic12, f);
    out.qPumpIC23MW       = lerp(ea.ic23, eb.ic23, f);
    out.qPumpICTotalMW    = out.qPumpIC12MW + out.qPumpIC23MW;
    out.qHrsTotalMW       = out.qCoolerKnockoutMW + out.qCoolerLiquefyMW + out.qPumpICTotalMW;

    out.tCompSucC   = lerp(ea.tCompSucC, eb.tCompSucC, f);
    out.tRecupExhC  = lerp(ea.tRecupExhC, eb.tRecupExhC, f);
    out.tPumpOutC   = lerp(ea.tPumpOutC, eb.tPumpOutC, f);
    out.pCombBar    = lerp(ea.pCombBar, eb.pCombBar, f);
    out.mTurbIn     = lerp(ea.mTurbIn, eb.mTurbIn, f);
    out.airFlow     = lerp(ea.airFlow, eb.airFlow, f);
    out.n2Flow      = lerp(ea.n2Flow, eb.n2Flow, f);
    out.fcTout      = lerp(ea.fcTout, eb.fcTout, f);
    out.fcPin       = ea.fcPin;
    out.fcTin       = ea.fcTin;

    const effA = a.eff === null ? 0 : a.eff;
    const effB = b.eff === null ? 0 : b.eff;
    out.eff = tc < 0.25 ? null : lerp(effA, effB, f);

    const bwrA = a.bwrPct === null ? 0 : a.bwrPct;
    const bwrB = b.bwrPct === null ? 0 : b.bwrPct;
    out.bwrPct = tc < 1.5 ? null : lerp(bwrA, bwrB, f);

    out.etaTurb = tc < 0.35 ? 0.00 : 0.92;
    out.activeCompStages = f < 0.5 ? a.activeCompStages : b.activeCompStages;
    out.activePumpStages = f < 0.5 ? a.activePumpStages : b.activePumpStages;
    out.activePumpICCount = out.activePumpStages >= 3 ? 2 : (out.activePumpStages === 2 ? 1 : 0);

    out.wPreheat = smoothstep(clamp(1 - tc / 0.92, 0, 1));
    out.wFired   = smoothstep(clamp((tc - 0.08) / 0.82, 0, 1));
    out.wAsu     = smoothstep(clamp((tc - 8.95) / 1.0, 0, 1));
    out.wLox     = out.wFired * (1 - out.wAsu);
    // Smooth cold-end regime cross-fade strictly across t in [8, 9]:
    // P0-P8 (t <= 8): wBypass = 1, wColdEnd = 0 (zero particles in HRS P1, Separator, V-CUS)
    // P9-P10 (t >= 9): wBypass = 0, wColdEnd = 1 (zero particles in Bypass)
    out.wColdEnd = smoothstep(clamp((tc - 8.0) / 1.0, 0, 1));
    out.wBypass  = 1 - out.wColdEnd;
    out.wBleed   = out.wColdEnd;
    out.wPass1   = out.wColdEnd;
    out.wPump    = smoothstep(clamp(out.pumpMW / 10.0, 0, 1));
    out.wPass3   = smoothstep(clamp(out.qPumpICTotalMW / 15.0, 0, 1));

    out.qAsuLiveMW = (Number(qAsuMW) || 0) * out.wAsu;
    out.modeLabel = f < 0.5 ? a.mode : b.mode;
    out.condLabel = `${(out.fuelRatio * 100).toFixed(1)}%`;
    return out;
  }

  function tempToColor(tempC, fallbackCol, thermalColor, theme) {
    if (!thermalColor || theme === 'bw') return fallbackCol;
    const stops = [
      { t: 15,   c: [2, 132, 199] },
      { t: 120,  c: [13, 148, 136] },
      { t: 380,  c: [217, 119, 6] },
      { t: 750,  c: [234, 88, 12] },
      { t: 1150, c: [220, 38, 38] }
    ];
    const tc = clamp(tempC, 15, 1150);
    for (let i = 1; i < stops.length; i++) {
      if (tc <= stops[i].t) {
        const u = (tc - stops[i - 1].t) / (stops[i].t - stops[i - 1].t);
        const r = Math.round(lerp(stops[i - 1].c[0], stops[i].c[0], u));
        const g = Math.round(lerp(stops[i - 1].c[1], stops[i].c[1], u));
        const b = Math.round(lerp(stops[i - 1].c[2], stops[i].c[2], u));
        return `rgb(${r}, ${g}, ${b})`;
      }
    }
    return fallbackCol;
  }

  function buildCoilPts(xIn, xOut, yTop, yMid, amp, turns) {
    const pts = [[xIn, yTop], [xIn, yMid]];
    const span = xOut - xIn;
    const nPts = Math.max(3, turns);
    for (let i = 1; i < nPts; i++) {
      const frac = i / nPts;
      pts.push([xIn + span * frac, yMid + (i % 2 === 1 ? -amp : amp)]);
    }
    pts.push([xOut, yMid], [xOut, yTop]);
    return pts;
  }

  function ptsToPathD(pts) {
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${f1(p[0])} ${f1(p[1])}`).join(' ');
  }

  function buildHoppedHorizontalSegment(xStart, xEnd, y, hopXs, r = 7) {
    const valid = (hopXs || [])
      .filter(hx => hx > xStart + r + 4 && hx < xEnd - r - 4)
      .sort((a, b) => a - b);
    let seg = '';
    valid.forEach(hx => {
      seg += ` L ${f1(hx - r)} ${f1(y)} A ${r} ${r} 0 0 1 ${f1(hx + r)} ${f1(y)}`;
    });
    seg += ` L ${f1(xEnd)} ${f1(y)}`;
    return seg;
  }

  function buildHorizDoglegPts(x1, y1, x2, y2, midX) {
    if (Math.abs(y1 - y2) <= 2.5) return [[x1, y2], [x2, y2]];
    const mx = midX !== undefined ? midX : Math.round((x1 + x2) / 2);
    return [[x1, y1], [mx, y1], [mx, y2], [x2, y2]];
  }

  function rebuildStreamSegments(st, pts) {
    st.pts = pts;
    st.segs = [];
    st.totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const len = Math.hypot(x2 - x1, y2 - y1);
      st.segs.push({ x1, y1, x2, y2, len, start: st.totalLen });
      st.totalLen += len;
    }
  }

  function pointOnStream(st, dist) {
    if (!st.totalLen || !st.segs || !st.segs.length) return st.pts[0];
    const d = ((dist % st.totalLen) + st.totalLen) % st.totalLen;
    for (let i = 0; i < st.segs.length; i++) {
      const s = st.segs[i];
      if (d <= s.start + s.len || i === st.segs.length - 1) {
        const u = s.len > 0 ? (d - s.start) / s.len : 0;
        return [s.x1 + (s.x2 - s.x1) * u, s.y1 + (s.y2 - s.y1) * u];
      }
    }
    return st.pts[0];
  }

  function drawStreamBadgeMarkup(num, cx, cy, col, active = true) {
    const r = num >= 10 ? 8.6 : 7.8;
    const fill = active ? col : '#94a3b8';
    return `<g pointer-events="none">` +
      `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${fill}" stroke="#ffffff" stroke-width="1.6"/>` +
      `<text x="${f1(cx)}" y="${f1(cy + 0.3)}" text-anchor="middle" dominant-baseline="central" font-family="'Inter', system-ui, sans-serif" font-size="${num >= 10 ? '7.8' : '8.4'}" font-weight="800" fill="#ffffff">${num}</text>` +
      `</g>`;
  }

  function drawWavyHeatDown(x, yTop, yBot, col) {
    const m1 = yTop + (yBot - yTop) * 0.33, m2 = yTop + (yBot - yTop) * 0.67;
    return `<path d="M ${f1(x)} ${f1(yTop)} Q ${f1(x + 4.2)} ${f1((yTop + m1) / 2)} ${f1(x)} ${f1(m1)} Q ${f1(x - 4.2)} ${f1((m1 + m2) / 2)} ${f1(x)} ${f1(m2)} L ${f1(x)} ${f1(yBot - 2)}" fill="none" stroke="${col}" stroke-width="1.6" marker-end="url(#arrHeatSm)"/>`;
  }

  // =========================================================================
  // INTERACTIVE 60 FPS RENDERER INSTANCE
  // =========================================================================
  function createRenderer(hostEl) {
    const STREAMS = [
      { id: 'air_in',      r: 3.4, count: 3 },
      { id: 'n2_out',      r: 3.2, count: 3 },
      { id: 'ng_in',       r: 3.2, count: 2 },
      { id: 'fuel_line',   r: 3.3, count: 3 },
      { id: 'lox_line',    r: 3.5, count: 3 },
      { id: 'pre_line',    r: 3.5, count: 3 },
      { id: 'asu_o2',      r: 3.6, count: 7 },
      { id: 'asu_heat',    r: 3.4, count: 3 },
      { id: 'comb_turb',   r: 4.3, count: 4 },
      { id: 'turb_diff',   r: 4.2, count: 3 },
      { id: 'diff_rec',    r: 4.2, count: 4 },
      { id: 'dil_comb',    r: 4.0, count: 7 },
      { id: 'blade_cool',  r: 3.3, count: 6 },
      { id: 'comp_heat',   r: 3.3, count: 4 },
      { id: 'rec_div',     r: 4.0, count: 3 },
      { id: 'cold_bypass', r: 4.0, count: 7 },
      { id: 'rec_hrs1',    r: 4.0, count: 5 },
      { id: 'hrs1_pass',   r: 3.4, count: 4 },
      { id: 'hrs1_sep',    r: 3.8, count: 3 },
      { id: 'bleed_out',   r: 3.6, count: 3 },
      { id: 'sep_tee',     r: 4.0, count: 3 },
      { id: 'tee_comp',    r: 4.0, count: 4 },
      { id: 'comp_hrs2',   r: 4.0, count: 6 },
      { id: 'hrs2_pass',   r: 3.6, count: 6 },
      { id: 'hrs2_pump',   r: 4.0, count: 4 },
      { id: 'pump_hrs3',   r: 3.4, count: 3 },
      { id: 'hrs3_pass',   r: 3.2, count: 4 },
      { id: 'hrs3_pump',   r: 3.4, count: 3 },
      { id: 'pump_rec',    r: 4.0, count: 12 },
      { id: 'hrs_bus',     r: 3.5, count: 6 }
    ];

    let layout = null;
    let lastBoxMap = {};
    let lastPillsMarkup = '';
    let lastLegendMarkup = '';
    let lastTowerMarkup = '';
    let lastHrsWavyMarkup = '';

    // Build initial persistent SVG scaffold
    hostEl.innerHTML = `
      <svg id="hmbMovieSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
        <defs>
          <marker id="arrDyn" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
            <path d="M 0 1.4 L 9.2 5 L 0 8.6 z" fill="context-stroke"/>
          </marker>
          <marker id="arrHeatSm" viewBox="0 0 10 10" refX="8.4" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9.0 5 L 0 8.5 z" fill="#ea580c"/>
          </marker>
          <linearGradient id="hmbGradLiq" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#d97706"/>
            <stop offset="50%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#0f766e"/>
          </linearGradient>
          <linearGradient id="hmbGradPlume" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#ea580c" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#d97706" stop-opacity="0.18"/>
          </linearGradient>
        </defs>
        <rect id="svgBgRect" x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>

        <!-- Top Editable HUD Badges -->
        <g class="pfd-editable" data-edit-id="hud_regime">
          <rect id="box_hud_regime" rx="7" fill="#f8fafc" stroke="#334155" stroke-width="1.3"/>
          <text id="txt_hud_regime" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
          <rect id="hov_hud_regime" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
          <rect id="sel_hud_regime" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
        </g>
        <g class="pfd-editable" data-edit-id="hud_metrics">
          <rect id="box_hud_metrics" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
          <text id="txt_hud_metrics" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="600" fill="#475569"></text>
          <rect id="hov_hud_metrics" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
          <rect id="sel_hud_metrics" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
        </g>

        <!-- Single-Shaft Brayton Mechanical Couplings + P0 Startup Motor Shaft -->
        <g id="shaftsLayer">
          <line id="shaftGenBase" stroke="#1e293b" stroke-width="6.0"/>
          <line id="shaftGenSpin" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>
          <rect id="cplGenTurb" width="8" height="15" rx="2" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.3"/>

          <line id="shaftCompBase" stroke="#1e293b" stroke-width="6.0"/>
          <line id="shaftCompSpin" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>
          <rect id="cplTurbComp" width="8" height="15" rx="2" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.3"/>

          <line id="shaftMotorBase" stroke="#ea580c" stroke-width="5.0"/>
          <line id="shaftMotorSpin" stroke="#ffffff" stroke-width="1.3" stroke-dasharray="4 3"/>
          <rect id="cplMotor" width="14" height="7" rx="2" fill="#ffedd5" stroke="#ea580c" stroke-width="1.2"/>
        </g>

        <!-- HRS Manifold Shell & Pass Chambers (drawn underneath internal coils & particles) -->
        <g id="hrsShellLayer">
          <g class="pfd-editable" data-edit-id="eq_hrs">
            <rect id="box_hrs" fill="#f0f9ff" stroke="#0369a1" stroke-width="2.2"/>
            <text id="txt_hrs" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0369a1"></text>
            <rect id="hov_eq_hrs" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_hrs" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="hrs_p3">
            <rect id="box_hrs_p3" fill="#ffffff" stroke="#0f766e" stroke-width="1.4"/>
            <line id="div_hrs_p3" stroke="#e2e8f0" stroke-width="0.9"/>
            <text id="txt_hrs_p3" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_hrs_p3" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="700" fill="#0f766e"></text>
            <rect id="hov_hrs_p3" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_hrs_p3" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="hrs_p2">
            <rect id="box_hrs_p2" fill="#ffffff" stroke="#0369a1" stroke-width="1.4"/>
            <line id="div_hrs_p2" stroke="#e2e8f0" stroke-width="0.9"/>
            <text id="txt_hrs_p2" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_hrs_p2" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="700" fill="#0369a1"></text>
            <rect id="hov_hrs_p2" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_hrs_p2" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="hrs_p1">
            <rect id="box_hrs_p1" fill="#ffffff" stroke="#0284c7" stroke-width="1.4"/>
            <line id="div_hrs_p1" stroke="#e2e8f0" stroke-width="0.9"/>
            <text id="txt_hrs_p1" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_hrs_p1" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="700" fill="#0284c7"></text>
            <rect id="hov_hrs_p1" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_hrs_p1" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g id="hrsWavyLayer"></g>
        </g>

        <!-- Process Pipes & Coils Layer -->
        <g id="pipesLayer" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path id="pipe_air_in"      stroke-width="2.5" marker-end="url(#arrDyn)"/>
          <path id="pipe_n2_out"      stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_ng_in"       stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_fuel_line"   stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_lox_line"    stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_pre_line"    stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_asu_o2"      stroke-width="2.4" marker-end="url(#arrDyn)"/>
          <path id="pipe_asu_heat"    stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#arrDyn)"/>
          <path id="pipe_comb_turb"   stroke-width="2.9" marker-end="url(#arrDyn)"/>
          <path id="pipe_turb_diff"   stroke-width="2.7" marker-end="url(#arrDyn)"/>
          <path id="pipe_diff_rec"    stroke-width="2.7" marker-end="url(#arrDyn)"/>
          <path id="pipe_dil_comb"    stroke-width="2.6" marker-end="url(#arrDyn)"/>
          <path id="pipe_blade_cool"  stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#arrDyn)"/>
          <path id="pipe_comp_heat"   stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#arrDyn)"/>
          <path id="pipe_rec_div"     stroke-width="2.6"/>
          <path id="pipe_cold_bypass" stroke-width="2.6" marker-end="url(#arrDyn)"/>
          <path id="pipe_rec_hrs1"    stroke-width="2.5" marker-end="url(#arrDyn)"/>
          <path id="pipe_hrs1_pass"   stroke-width="2.3"/>
          <path id="pipe_hrs1_sep"    stroke-width="2.5" marker-end="url(#arrDyn)"/>
          <path id="pipe_bleed_halo"  stroke="#ffffff" stroke-width="5.2"/>
          <path id="pipe_bleed_out"   stroke-width="2.5" marker-end="url(#arrDyn)"/>
          <path id="pipe_sep_tee"     stroke-width="2.5"/>
          <path id="pipe_tee_comp"    stroke-width="2.6" marker-end="url(#arrDyn)"/>
          <path id="pipe_comp_hrs2"   stroke-width="2.6" marker-end="url(#arrDyn)"/>
          <path id="pipe_hrs2_pass"   stroke-width="2.5"/>
          <path id="pipe_hrs2_pump"   stroke-width="2.7" marker-end="url(#arrDyn)"/>
          <path id="pipe_pump_hrs3"   stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_hrs3_pass"   stroke-width="2.3"/>
          <path id="pipe_hrs3_pump"   stroke-width="2.3" marker-end="url(#arrDyn)"/>
          <path id="pipe_pump_halo"   stroke="#ffffff" stroke-width="5.4"/>
          <path id="pipe_pump_rec"    stroke-width="2.7" marker-end="url(#arrDyn)"/>
          <path id="pipe_hrs_bus"     stroke-width="2.7" marker-end="url(#arrDyn)"/>
        </g>

        <!-- 3-Way Cold-End Diverter Valve & T-Junction Node -->
        <g id="valveLayer" pointer-events="none">
          <circle id="valveHalo" r="10.5" fill="#ffffff" fill-opacity="0.92"/>
          <polygon id="valveTop" stroke-width="1.2" stroke-linejoin="round"/>
          <polygon id="valveLeftIdle" stroke-width="1.2" stroke-linejoin="round"/>
          <polygon id="valveLeftAct" stroke-width="1.2" stroke-linejoin="round"/>
          <polygon id="valveBotIdle" stroke-width="1.2" stroke-linejoin="round"/>
          <polygon id="valveBotAct" stroke-width="1.2" stroke-linejoin="round"/>
          <circle id="valveHub" r="2.7" fill="#ffffff" stroke-width="1.5"/>
          <text id="valveLabel" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-size="7.4" font-weight="700" fill="#475569">3W-V</text>
          <circle id="teeMergeNode" r="4.0" stroke="#ffffff" stroke-width="1.4"/>
        </g>

        <!-- 60 FPS Animated Fluid & Heat Particles -->
        <g id="particlesLayer"></g>

        <!-- Equipment Boxes Layer -->
        <g id="equipLayer">
          <g class="pfd-editable" data-edit-id="eq_comb">
            <rect id="box_comb" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>
            <text id="txt_comb" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
            <text id="sub_comb" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="600" fill="#475569"></text>
            <rect id="hov_eq_comb" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_comb" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_gen">
            <rect id="box_gen" fill="#eff6ff" stroke="#0284c7" stroke-width="2.2"/>
            <text id="txt_gen" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
            <text id="sub_gen" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="700" fill="#0284c7"></text>
            <rect id="hov_eq_gen" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_gen" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_turb">
            <polygon id="box_turb" fill="#eef2ff" stroke="#334155" stroke-width="2.2"/>
            <text id="txt_turb" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
            <text id="sub_turb" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="600" fill="#475569"></text>
            <rect id="hov_eq_turb" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_turb" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_comp">
            <polygon id="box_comp" fill="#eef2ff" stroke="#334155" stroke-width="2.2"/>
            <text id="txt_comp" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
            <text id="sub_comp" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="600" fill="#475569"></text>
            <rect id="hov_eq_comp" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_comp" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_motor">
            <rect id="box_motor" fill="#fff7ed" stroke="#ea580c" stroke-width="2.0"/>
            <text id="txt_motor" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_motor" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#475569"></text>
            <rect id="hov_eq_motor" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_motor" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_diff">
            <polygon id="box_diff" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.2"/>
            <text id="txt_diff" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#7c3aed"></text>
            <text id="sub_diff" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#475569"></text>
            <rect id="hov_eq_diff" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_diff" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_recup">
            <rect id="box_recup" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>
            <text id="txt_recup" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#0f172a"></text>
            <rect id="hov_eq_recup" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_recup" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="rz_hot">
            <rect id="box_rz_hot" fill="#fef2f2" stroke="#d97706" stroke-width="1.1"/>
            <text id="txt_rz_hot" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_rz_hot" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#475569"></text>
            <rect id="hov_rz_hot" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_rz_hot" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="rz_cool">
            <rect id="box_rz_cool" fill="#fff7ed" stroke="#ea580c" stroke-width="1.1" stroke-dasharray="4 2"/>
            <text id="txt_rz_cool" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_rz_cool" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#475569"></text>
            <rect id="hov_rz_cool" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_rz_cool" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>
          <g class="pfd-editable" data-edit-id="rz_cold">
            <rect id="box_rz_cold" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.1"/>
            <text id="txt_rz_cold" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_rz_cold" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#475569"></text>
            <rect id="hov_rz_cold" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_rz_cold" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_cooler">
            <rect id="box_cooler" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text id="txt_cooler" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#94a3b8"></text>
            <text id="sub_cooler" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_cooler" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_cooler" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_pump">
            <rect id="box_pump" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="5 3"/>
            <text id="txt_pump" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#94a3b8"></text>
            <text id="sub_pump" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_pump" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_pump" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_fuel">
            <rect id="box_fuel" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text id="txt_fuel" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#94a3b8"></text>
            <text id="sub_fuel" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_fuel" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_fuel" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_lox">
            <rect id="box_lox" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text id="txt_lox" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#94a3b8"></text>
            <text id="sub_lox" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_lox" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_lox" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_preheat">
            <rect id="box_preheat" fill="#fff7ed" stroke="#ea580c" stroke-width="2.0"/>
            <text id="txt_preheat" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="700" fill="#0f172a"></text>
            <text id="sub_preheat" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#ea580c"></text>
            <rect id="hov_eq_preheat" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_preheat" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_asu">
            <rect id="box_asu" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text id="txt_asu" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#94a3b8"></text>
            <text id="sub_asu" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_asu" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_asu" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <g class="pfd-editable" data-edit-id="eq_bleed">
            <rect id="box_bleed" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text id="txt_bleed" text-anchor="middle" dominant-baseline="central" font-family="'Inter', sans-serif" font-weight="800" fill="#94a3b8"></text>
            <text id="sub_bleed" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" fill="#94a3b8"></text>
            <rect id="hov_eq_bleed" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
            <rect id="sel_eq_bleed" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
          </g>

          <!-- Cooling Tower / Ambient Heat Rejection Graphic -->
          <g id="towerLayer"></g>
          <!-- Upgraded Process & Symbol Legend Card -->
          <g id="legendLayer"></g>
        </g>

        <!-- Live Numbered Telemetry Pills Layer -->
        <g id="pillsLayer"></g>

        <!-- Bottom Model Basis Bar -->
        <g class="pfd-editable" data-edit-id="basis_bar">
          <rect id="box_basis_bar" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
          <text id="txt_basis_bar" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-weight="600" fill="#475569"></text>
          <rect id="hov_basis_bar" class="pfd-hover" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>
          <rect id="sel_basis_bar" class="pfd-sel-ring" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" opacity="0" pointer-events="none"/>
        </g>
      </svg>
    `;

    const svgRoot = hostEl.querySelector('#hmbMovieSvg');
    const qEl = id => svgRoot.querySelector(`#${id}`);

    const pLayer = qEl('particlesLayer');
    STREAMS.forEach(st => {
      st.domDots = [];
      for (let i = 0; i < st.count; i++) {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('r', st.r);
        c.setAttribute('stroke', '#ffffff');
        c.setAttribute('stroke-width', '1.1');
        pLayer.appendChild(c);
        st.domDots.push(c);
      }
    });

    function setRectAttrs(id, x, y, w, h, rx) {
      const el = qEl(id);
      if (!el) return;
      el.setAttribute('x', f1(x)); el.setAttribute('y', f1(y));
      el.setAttribute('width', f1(w)); el.setAttribute('height', f1(h));
      if (rx !== undefined) el.setAttribute('rx', f1(rx));
    }

    function setRingBox(id, x, y, w, h, rx) {
      setRectAttrs(`hov_${id}`, x - 3, y - 3, w + 6, h + 6, rx + 2);
      setRectAttrs(`sel_${id}`, x - 3, y - 3, w + 6, h + 6, rx + 2);
    }

    function applyGeometry(state) {
      const rBox = state.cornerRadius;
      const B = {};
      const bMap = {};

      Object.keys(DEFAULT_BOXES).forEach(id => {
        B[id] = resolveBox(state, id);
        bMap[id] = { x: B[id].x, y: B[id].y, w: Math.round(B[id].w), h: Math.round(B[id].h), autoW: B[id].autoW, autoH: B[id].autoH };
      });

      const comp = B.eq_comp, motor = B.eq_motor;
      const minMotorTop = comp.bot + 24;
      if (motor.top < minMotorTop) {
        motor.top = minMotorTop; motor.y = minMotorTop; motor.bot = motor.top + motor.h; motor.cy = motor.top + motor.h / 2;
        bMap.eq_motor = { x: motor.x, y: motor.y, w: Math.round(motor.w), h: Math.round(motor.h), autoW: motor.autoW, autoH: motor.autoH };
      }

      const rec = B.eq_recup;
      const zGap = 8, zHdr = 30;
      const zAvailH = Math.max(108, rec.h - zHdr - 12);
      const zAutoW = Math.max(100, Math.round(rec.w - 22));
      const zAutoH1 = Math.round((zAvailH - zGap * 2) * 0.31);
      const zAutoH2 = Math.round((zAvailH - zGap * 2) * 0.35);
      const zAutoH3 = Math.max(36, Math.round(zAvailH - zGap * 2 - zAutoH1 - zAutoH2));

      const makeZone = (id, autoH, yStart) => {
        const ov = getSizeOverride(state, id);
        const w = ov.w || zAutoW, h = ov.h || autoH, x = rec.cx - w / 2;
        const z = { id, x, y: yStart, w, h, cx: rec.cx, cy: yStart + h / 2, top: yStart, bot: yStart + h, autoW: zAutoW, autoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
        bMap[id] = { x: z.x, y: z.y, w: Math.round(z.w), h: Math.round(z.h), autoW: zAutoW, autoH };
        return z;
      };
      const rzHot  = makeZone('rz_hot',  zAutoH1, rec.top + zHdr);
      const rzCool = makeZone('rz_cool', zAutoH2, rzHot.bot + zGap);
      const rzCold = makeZone('rz_cold', zAutoH3, rzCool.bot + zGap);

      // 3 Horizontal HRS Pass Chambers
      const hrsBox = B.eq_hrs, hrsSink = B.eq_hrs_sink;
      const hrsPadX = 12, hrsGapX = 12, hrsHdrH = 24, hrsBusH = 28;
      const hrsInnerW = Math.max(360, hrsBox.w - hrsPadX * 2 - hrsGapX * 2);
      const p3AutoW = Math.round(hrsInnerW * 0.26);
      const p2AutoW = Math.round(hrsInnerW * 0.39);
      const p1AutoW = Math.max(140, hrsInnerW - p3AutoW - p2AutoW);
      const passAutoH = Math.max(70, Math.round(hrsBox.h - hrsHdrH - hrsBusH - 4));
      const passBaseY = hrsBox.top + hrsHdrH;

      const makeHrsPass = (id, autoX, autoW) => {
        const ov = getSizeOverride(state, id);
        const w = ov.w || autoW, h = ov.h || passAutoH, cx = autoX + autoW / 2, x = cx - w / 2, y = passBaseY + (passAutoH - h) / 2;
        const pObj = { id, x, y, w, h, cx, cy: y + h / 2, top: y, bot: y + h, left: x, right: x + w, autoW, autoH: passAutoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
        bMap[id] = { x: pObj.x, y: pObj.y, w: Math.round(pObj.w), h: Math.round(pObj.h), autoW, autoH: passAutoH };
        return pObj;
      };
      const p3BaseX = hrsBox.left + hrsPadX;
      const p2BaseX = p3BaseX + p3AutoW + hrsGapX;
      const p1BaseX = p2BaseX + p2AutoW + hrsGapX;
      const hrsP3 = makeHrsPass('hrs_p3', p3BaseX, p3AutoW);
      const hrsP2 = makeHrsPass('hrs_p2', p2BaseX, p2AutoW);
      const hrsP1 = makeHrsPass('hrs_p1', p1BaseX, p1AutoW);

      // Position rectangles & selection rings
      const placeRect = (id, box, rxVal = rBox) => {
        const sk = id.replace(/^eq_/, '');
        setRectAttrs(`box_${sk}`, box.x, box.y, box.w, box.h, rxVal);
        setRingBox(id, box.x, box.y, box.w, box.h, rxVal);
      };
      placeRect('hud_regime', B.hud_regime, 7);
      placeRect('hud_metrics', B.hud_metrics, 7);
      placeRect('eq_comb', B.eq_comb);
      placeRect('eq_gen', B.eq_gen);
      placeRect('eq_motor', motor);
      placeRect('eq_cooler', B.eq_cooler);
      placeRect('eq_pump', B.eq_pump);
      placeRect('eq_fuel', B.eq_fuel);
      placeRect('eq_lox', B.eq_lox);
      placeRect('eq_preheat', B.eq_preheat);
      placeRect('eq_asu', B.eq_asu);
      placeRect('eq_bleed', B.eq_bleed);
      placeRect('eq_recup', rec, Math.min(14, rBox + 2));
      placeRect('eq_hrs', hrsBox, Math.min(12, rBox + 2));
      placeRect('basis_bar', B.basis_bar, 7);

      [rzHot, rzCool, rzCold].forEach(z => {
        setRectAttrs(`box_${z.id}`, z.x, z.y, z.w, z.h, Math.max(4, rBox - 2));
        setRingBox(z.id, z.x, z.y, z.w, z.h, Math.max(4, rBox - 2));
      });
      [hrsP3, hrsP2, hrsP1].forEach(pObj => {
        setRectAttrs(`box_${pObj.id}`, pObj.x, pObj.y, pObj.w, pObj.h, Math.max(4, rBox - 2));
        setRingBox(pObj.id, pObj.x, pObj.y, pObj.w, pObj.h, Math.max(4, rBox - 2));
        const coilAreaH = Math.min(34, Math.round(pObj.h * 0.44));
        const div = qEl(`div_${pObj.id}`);
        if (div) {
          div.setAttribute('x1', f1(pObj.left + 8)); div.setAttribute('y1', f1(pObj.top + coilAreaH + 1));
          div.setAttribute('x2', f1(pObj.right - 8)); div.setAttribute('y2', f1(pObj.top + coilAreaH + 1));
        }
      });

      // Trapezoids: Turbine, Compressor, Diffuser
      const turb = B.eq_turb, diff = B.eq_diff;
      const tInset = Math.round(turb.h * 0.20);
      qEl('box_turb').setAttribute('points', `${f1(turb.left)},${f1(turb.top + tInset)} ${f1(turb.right)},${f1(turb.top)} ${f1(turb.right)},${f1(turb.bot)} ${f1(turb.left)},${f1(turb.bot - tInset)}`);
      setRingBox('eq_turb', turb.x, turb.y, turb.w, turb.h, rBox);

      const cInset = Math.round(comp.h * 0.14);
      qEl('box_comp').setAttribute('points', `${f1(comp.left)},${f1(comp.top + cInset)} ${f1(comp.right)},${f1(comp.top)} ${f1(comp.right)},${f1(comp.bot)} ${f1(comp.left)},${f1(comp.bot - cInset)}`);
      setRingBox('eq_comp', comp.x, comp.y, comp.w, comp.h, rBox);

      const dInset = Math.round(diff.h * 0.16);
      qEl('box_diff').setAttribute('points', `${f1(diff.left)},${f1(diff.top + dInset)} ${f1(diff.right)},${f1(diff.top)} ${f1(diff.right)},${f1(diff.bot)} ${f1(diff.left)},${f1(diff.bot - dInset)}`);
      setRingBox('eq_diff', diff.x, diff.y, diff.w, diff.h, rBox);

      // Mechanical Shaft Coordinates
      const shaftY = turb.cy;
      const setLine = (id, x1, y1, x2, y2) => {
        const el = qEl(id); if (!el) return;
        el.setAttribute('x1', f1(x1)); el.setAttribute('y1', f1(y1));
        el.setAttribute('x2', f1(x2)); el.setAttribute('y2', f1(y2));
      };
      setLine('shaftGenBase', B.eq_gen.right, shaftY, turb.left, shaftY);
      setLine('shaftGenSpin', B.eq_gen.right, shaftY, turb.left, shaftY);
      qEl('cplGenTurb').setAttribute('x', f1((B.eq_gen.right + turb.left) / 2 - 4));
      qEl('cplGenTurb').setAttribute('y', f1(shaftY - 7.5));

      setLine('shaftCompBase', turb.right, shaftY, comp.left, shaftY);
      setLine('shaftCompSpin', turb.right, shaftY, comp.left, shaftY);
      qEl('cplTurbComp').setAttribute('x', f1((turb.right + comp.left) / 2 - 4));
      qEl('cplTurbComp').setAttribute('y', f1(shaftY - 7.5));

      const compBotAtX = xPos => (comp.bot - cInset) + cInset * clamp((xPos - comp.left) / Math.max(1, comp.w), 0, 1);
      const motorShaftTopY = compBotAtX(comp.cx);
      setLine('shaftMotorBase', comp.cx, motorShaftTopY, motor.cx, motor.top);
      setLine('shaftMotorSpin', comp.cx, motorShaftTopY, motor.cx, motor.top);
      qEl('cplMotor').setAttribute('x', f1(comp.cx - 7));
      qEl('cplMotor').setAttribute('y', f1((motorShaftTopY + motor.top) / 2 - 3.5));

      // Compute Dynamic Zone-Anchored Pipe & Particle Polylines (mirroring Studio 07)
      const comb = B.eq_comb, sep = B.eq_cooler, pump = B.eq_pump;
      const fuel = B.eq_fuel, lox = B.eq_lox, preheat = B.eq_preheat, asu = B.eq_asu, bleed = B.eq_bleed;

      const airInY = Math.round(asu.top + asu.h * 0.28);
      const n2OutY = Math.round(asu.top + asu.h * 0.78);
      const feedMidX = Math.round((Math.max(fuel.right, lox.right, preheat.right) + comb.left) / 2);
      const o2LaneY = Math.max(60, Math.min(asu.bot - 10, comb.top - 26));
      const tInX = Math.max(Math.round(comb.right + 16), Math.round(turb.left + turb.w * 0.34));
      const tInY = Math.round(turb.top + turb.h * 0.14);
      const tExX = Math.round(turb.right - turb.w * 0.16);
      const tExY = Math.round(turb.top + turb.h * 0.04);
      const diffDogX = Math.round(diff.right + 28);
      const hotPortY = rzHot.cy;
      const dilLaneY = Math.max(o2LaneY + 42, Math.min(comb.top + 16, diff.top - 30));
      const recDilX = Math.round(rec.left + 26);
      const coolPortY = Math.round(rzCool.top + Math.min(14, rzCool.h * 0.25));
      const coolLaneY = Math.round((diff.bot + comp.top) / 2) + 4;
      const coolStepX = Math.round(rec.left - 20);
      const tCoolX = Math.round(turb.cx + 14);
      const tCoolY = Math.round(turb.top + turb.h * 0.10);
      const compHeatPortY = Math.round(rzCool.top + rzCool.h * 0.72);
      const compHeatMidX = Math.round((comp.right + rec.left) / 2);

      // Cold-end coordinates with clean post-Recuperator bypass corridor (y ~ 472)
      const upperFloorY = Math.max(turb.bot, motor.bot);
      const hpLaneY = Math.round(upperFloorY + (pump.top - upperFloorY) * 0.44);
      const hpTurnX = Math.min(256, Math.round(pump.left - 44));
      const hpEnterX = Math.round(rec.left - 22);
      const recColdInY = rzCold.cy;

      const recDropX = clamp(Math.round((sep.right + bleed.left) / 2), Math.max(rec.left + 40, hrsP1.left + 72), Math.min(rec.right - 18, hrsP1.right - 16));
      const p1OutX = clamp(sep.cx, hrsP1.left + 18, recDropX - 54);
      const bypassY = Math.round((Math.max(hpLaneY, rec.bot + 16) + sep.top) / 2);

      const compSucX = clamp(Math.max(comp.right - 14, motor.right + 14), motor.right + 12, Math.min(comp.right - 6, 766));
      const compSucRiseX = Math.min(Math.round(sep.left - 62), 786);
      const compSucTurnY = Math.round(Math.min(motor.top - 14, comp.bot + 20));
      const compSucEndY = compBotAtX(compSucX);

      const compDropX = clamp(Math.min(comp.left + 26, motor.left - 12), hrsP2.left + 84, hrsP2.right - 22);
      const compDropStartY = compBotAtX(compDropX);
      const p2UpX = clamp(548, hrsP2.left + 18, Math.min(compDropX - 56, hrsP2.right - 68));
      const p3DropX = clamp(pump.cx - 34, hrsP3.left + 16, hrsP3.right - 54);
      const p3RetX = clamp(pump.cx + 34, p3DropX + 42, hrsP3.right - 16);
      const busY = hrsBox.bot - 11;

      // Position 3-Way Diverter Valve (3W-V) and T-Junction Merge Node
      const vx = recDropX, vy = bypassY, vs = 8.5, vhw = 5.0;
      qEl('valveHalo').setAttribute('cx', f1(vx));
      qEl('valveHalo').setAttribute('cy', f1(vy));
      qEl('valveTop').setAttribute('points', `${f1(vx)},${f1(vy)} ${f1(vx - vhw)},${f1(vy - vs)} ${f1(vx + vhw)},${f1(vy - vs)}`);
      const leftPts = `${f1(vx)},${f1(vy)} ${f1(vx - vs)},${f1(vy - vhw)} ${f1(vx - vs)},${f1(vy + vhw)}`;
      const botPts  = `${f1(vx)},${f1(vy)} ${f1(vx - vhw)},${f1(vy + vs)} ${f1(vx + vhw)},${f1(vy + vs)}`;
      qEl('valveLeftIdle').setAttribute('points', leftPts);
      qEl('valveLeftAct').setAttribute('points', leftPts);
      qEl('valveBotIdle').setAttribute('points', botPts);
      qEl('valveBotAct').setAttribute('points', botPts);
      qEl('valveHub').setAttribute('cx', f1(vx));
      qEl('valveHub').setAttribute('cy', f1(vy));
      qEl('valveLabel').setAttribute('x', f1(vx + 11));
      qEl('valveLabel').setAttribute('y', f1(vy + 0.5));
      qEl('teeMergeNode').setAttribute('cx', f1(compSucRiseX));
      qEl('teeMergeNode').setAttribute('cy', f1(bypassY));

      const coilGeom = (pObj, xIn, xOut, turns) => {
        const cH = Math.min(34, Math.round(pObj.h * 0.44));
        const yMid = pObj.top + Math.round(cH * 0.56);
        const amp = Math.max(6, Math.round(cH * 0.27));
        return buildCoilPts(clamp(xIn, pObj.left + 10, pObj.right - 10), clamp(xOut, pObj.left + 10, pObj.right - 10), pObj.top, yMid, amp, turns);
      };
      const p1CoilPts = coilGeom(hrsP1, recDropX, p1OutX, 5);
      const p2CoilPts = coilGeom(hrsP2, compDropX, p2UpX, 6);
      const p3CoilPts = coilGeom(hrsP3, p3DropX, p3RetX, 4);

      const coolPts = Math.abs(coolPortY - coolLaneY) <= 3
        ? [[rec.left, coolLaneY], [tCoolX, coolLaneY], [tCoolX, tCoolY - 2]]
        : [[rec.left, coolPortY], [coolStepX, coolPortY], [coolStepX, coolLaneY], [tCoolX, coolLaneY], [tCoolX, tCoolY - 2]];

      const streamPaths = {
        air_in:      [[1304, airInY], [asu.right + 2, airInY]],
        n2_out:      [[asu.right, n2OutY], [1302, n2OutY]],
        ng_in:       [[14, fuel.cy], [fuel.left - 2, fuel.cy]],
        fuel_line:   [[fuel.right, fuel.cy], [feedMidX, fuel.cy], [feedMidX, comb.top + comb.h * 0.24], [comb.left - 2, comb.top + comb.h * 0.24]],
        lox_line:    [[lox.right, lox.cy], [comb.left - 2, lox.cy]],
        pre_line:    [[preheat.right, preheat.cy], [feedMidX, preheat.cy], [feedMidX, comb.bot - comb.h * 0.22], [comb.left - 2, comb.bot - comb.h * 0.22]],
        asu_o2:      [[asu.left, o2LaneY], [comb.cx, o2LaneY], [comb.cx, comb.top - 2]],
        asu_heat:    [[asu.cx, asu.bot], [asu.cx, rec.top - 2]],
        comb_turb:   [[comb.right, comb.cy + 14], [tInX, comb.cy + 14], [tInX, tInY - 2]],
        turb_diff:   [[tExX, tExY], [tExX, diff.cy], [diff.left - 2, diff.cy]],
        diff_rec:    buildHorizDoglegPts(diff.right, diff.cy, rec.left - 2, hotPortY, diffDogX),
        dil_comb:    [[recDilX, rec.top], [recDilX, dilLaneY], [comb.right + 2, dilLaneY]],
        blade_cool:  coolPts,
        comp_heat:   buildHorizDoglegPts(comp.right, comp.cy, rec.left - 2, compHeatPortY, compHeatMidX),
        rec_div:     [[recDropX, rec.bot], [recDropX, bypassY - 8.5]],
        cold_bypass: [[recDropX - 8.5, bypassY], [compSucRiseX + 5, bypassY]],
        rec_hrs1:    [[recDropX, bypassY + 8.5], [recDropX, hrsP1.top]],
        hrs1_pass:   p1CoilPts,
        hrs1_sep:    [[p1OutX, hrsP1.top], [p1OutX, sep.bot + 2]],
        bleed_out:   [[sep.right, sep.cy], [bleed.left - 2, bleed.cy]],
        sep_tee:     [[sep.left, sep.cy], [compSucRiseX, sep.cy], [compSucRiseX, bypassY + 4]],
        tee_comp:    [[compSucRiseX, bypassY], [compSucRiseX, compSucTurnY], [compSucX, compSucTurnY], [compSucX, compSucEndY + 2]],
        comp_hrs2:   [[compDropX, compDropStartY], [compDropX, hrsP2.top]],
        hrs2_pass:   p2CoilPts,
        hrs2_pump:   [[p2UpX, hrsP2.top], [p2UpX, pump.cy], [pump.right + 2, pump.cy]],
        pump_hrs3:   [[p3DropX, pump.bot], [p3DropX, hrsP3.top]],
        hrs3_pass:   p3CoilPts,
        hrs3_pump:   [[p3RetX, hrsP3.top], [p3RetX, pump.bot + 2]],
        pump_rec:    [[pump.left, pump.cy], [hpTurnX, pump.cy], [hpTurnX, hpLaneY], [hpEnterX, hpLaneY], [hpEnterX, recColdInY], [rec.left - 2, recColdInY]],
        hrs_bus:     [[hrsP3.cx, busY], [hrsSink.left - 3, busY]]
      };

      STREAMS.forEach(st => {
        const pts = streamPaths[st.id];
        if (!pts) return;
        rebuildStreamSegments(st, pts);
        const pEl = qEl(`pipe_${st.id}`);
        if (pEl) pEl.setAttribute('d', ptsToPathD(pts));
      });

      // Apply crisp ASME bridge-hops to bleed_out (over recDropX) and pump_rec (over compDropX & compSucRiseX)
      const bleedHopD = `M ${f1(sep.right)} ${f1(sep.cy)}` + buildHoppedHorizontalSegment(sep.right, bleed.left - 2, sep.cy, [recDropX], 7);
      qEl('pipe_bleed_halo').setAttribute('d', bleedHopD);
      qEl('pipe_bleed_out').setAttribute('d', bleedHopD);

      const pumpHopD = `M ${f1(pump.left)} ${f1(pump.cy)} L ${f1(hpTurnX)} ${f1(pump.cy)} L ${f1(hpTurnX)} ${f1(hpLaneY)}` +
        buildHoppedHorizontalSegment(hpTurnX, hpEnterX, hpLaneY, [compDropX, compSucRiseX], 7) +
        ` L ${f1(hpEnterX)} ${f1(recColdInY)} L ${f1(rec.left - 2)} ${f1(recColdInY)}`;
      qEl('pipe_pump_halo').setAttribute('d', pumpHopD);
      qEl('pipe_pump_rec').setAttribute('d', pumpHopD);

      layout = {
        B, rzHot, rzCool, rzCold, hrsP1, hrsP2, hrsP3,
        tInset, cInset, dInset, shaftY, feedMidX, o2LaneY, tInX, tInY, tExX, diffDogX, hotPortY,
        dilLaneY, coolLaneY, compHeatPortY, compHeatMidX, recDropX, p1OutX, bypassY,
        compSucRiseX, compSucTurnY, compDropX, p2UpX, p3DropX, p3RetX, hpLaneY, hpEnterX, busY
      };
      lastBoxMap = { ...lastBoxMap, ...bMap };
      lastPillsMarkup = '';
      lastLegendMarkup = '';
      lastTowerMarkup = '';
      lastHrsWavyMarkup = '';
    }

    function applyBoxText(id, box, titleTxt, subTxt, state, th, availHOverride = null, maxWOverride = null, yOffset = 0, isMonoSub = true) {
      const sk = id.replace(/^eq_/, '');
      const gFs = state.fontScale / 100;
      const gSubFs = state.subFontScale / 100;
      const maxW = maxWOverride !== null ? maxWOverride : Math.max(30, box.w - 14);
      const availH = availHOverride !== null ? availHOverride : box.h;
      const baseT = id.startsWith('rz_') || id.startsWith('hrs_p') ? 9.3 : 10.6;
      const baseS = id.startsWith('rz_') || id.startsWith('hrs_p') ? 8.3 : 8.5;
      const rawFT = fitFontSize(titleTxt, baseT * th.fontBump * gFs * box.fsMul, maxW, false);
      const rawFS = subTxt ? fitFontSize(subTxt, baseS * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, maxW, isMonoSub) : 0;
      const lay = layoutTwoLines(box.cy + yOffset, availH, rawFT, rawFS, Boolean(subTxt));

      const tEl = qEl(`txt_${sk}`);
      if (tEl) {
        tEl.setAttribute('x', f1(box.cx)); tEl.setAttribute('y', f1(lay.yT));
        tEl.setAttribute('font-size', f1(lay.fT)); tEl.textContent = titleTxt;
      }
      const sEl = qEl(`sub_${sk}`);
      if (sEl) {
        if (subTxt) {
          sEl.setAttribute('x', f1(box.cx)); sEl.setAttribute('y', f1(lay.yS));
          sEl.setAttribute('font-size', f1(lay.fS)); sEl.textContent = subTxt;
          sEl.setAttribute('display', '');
        } else {
          sEl.textContent = '';
          sEl.setAttribute('display', 'none');
        }
      }
    }

    function setBoxStyle(id, active, fill, stroke, tCol, subCol, th) {
      const sk = id.replace(/^eq_/, '');
      const boxEl = qEl(`box_${sk}`), tEl = qEl(`txt_${sk}`), sEl = qEl(`sub_${sk}`);
      if (boxEl) {
        boxEl.setAttribute('fill', active ? fill : th.idleFill);
        boxEl.setAttribute('stroke', active ? stroke : th.idleStroke);
        boxEl.setAttribute('stroke-width', active ? '2.2' : '1.4');
        if (active) boxEl.removeAttribute('stroke-dasharray');
        else boxEl.setAttribute('stroke-dasharray', '5 3');
      }
      if (tEl) tEl.setAttribute('fill', active ? tCol : th.idleText);
      if (sEl) sEl.setAttribute('fill', active ? subCol : th.idleText);
    }

    function makePillMarkup(id, cx, cy, autoL1, autoL2, col, state, th, pIdx, streamNum = null, active = true) {
      const line1 = getLbl(state, id, autoL1, pIdx);
      const line2 = getSubText(state, id, autoL2, pIdx);
      if (!line1 && !line2) return '';
      const gFs = state.fontScale / 100, gSubFs = state.subFontScale / 100;
      const ov = getSizeOverride(state, id);
      const f1Base = 8.5 * gFs * th.fontBump * ov.fsMul;
      const f2Base = 7.8 * gFs * gSubFs * th.fontBump * ov.fsMul * ov.subFsMul;
      const autoW = Math.round(Math.max(84, Math.max((line1 || '').length * f1Base * 0.62, (line2 || '').length * f2Base * 0.62) + (streamNum ? 22 : 14)));
      const autoH = line2 ? Math.max(28, Math.round(f1Base + f2Base + 10)) : Math.max(18, Math.round(f1Base + 8));
      const w = ov.w || autoW;
      const h = ov.h ? (line2 ? Math.max(ov.h, 28) : ov.h) : autoH;
      const x = cx - w / 2, y = cy - h / 2;
      lastBoxMap[id] = { x, y, w: Math.round(w), h: Math.round(h), autoW, autoH };

      const shiftX = streamNum ? 5 : 0;
      const maxW = Math.max(24, w - (streamNum ? 18 : 10));
      const lay = layoutTwoLines(cy, h, fitFontSize(line1, f1Base, maxW, true), line2 ? fitFontSize(line2, f2Base, maxW, true) : 0, Boolean(line2));
      const isSel = state.adminMode && state.selectedId === id;
      const dashAttr = active ? '' : ' stroke-dasharray="4 2"';

      return `<g class="pfd-editable" data-edit-id="${id}">` +
        `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="5" fill="${active ? th.pillBg : th.idleFill}" fill-opacity="0.97" stroke="${col}" stroke-width="1.2"${dashAttr}/>` +
        `<text x="${f1(cx + shiftX)}" y="${f1(lay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-size="${f1(lay.fT)}" font-weight="700" fill="${active ? col : th.idleText}">${esc(line1)}</text>` +
        (line2 ? `<text x="${f1(cx + shiftX)}" y="${f1(lay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="'JetBrains Mono', monospace" font-size="${f1(lay.fS)}" font-weight="500" fill="${active ? th.sub : th.idleText}">${esc(line2)}</text>` : '') +
        (streamNum ? drawStreamBadgeMarkup(streamNum, x + 2, y + 2, col, active) : '') +
        `<rect class="pfd-hover" x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(w + 6)}" height="${f1(h + 6)}" rx="7" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>` +
        (isSel ? `<rect class="pfd-sel-ring" x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(w + 6)}" height="${f1(h + 6)}" rx="7" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>` : '') +
      `</g>`;
    }

    function buildTowerMarkup(box, state, th, titleTxt, subTxt) {
      const gFs = state.fontScale / 100, gSubFs = state.subFontScale / 100, rBox = state.cornerRadius;
      const sans = "'Inter', sans-serif", mono = "'JetBrains Mono', monospace";
      const maxW = Math.max(40, box.w - 14);
      const fT = fitFontSize(titleTxt, 9.6 * th.fontBump * gFs * box.fsMul, maxW, false);
      const fS = subTxt ? fitFontSize(subTxt, 9.0 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, maxW, true) : 0;

      const iconCx = box.cx, plumeTopY = box.top + 8, towerTopY = box.top + 28;
      const towerBotY = box.top + Math.min(box.h - 46, Math.round(box.h * 0.64));
      const tH = Math.max(30, towerBotY - towerTopY), waistY = towerTopY + tH * 0.42;
      const topHalf = Math.min(20, box.w * 0.14), waistHalf = topHalf * 0.72, botHalf = topHalf * 1.48;

      const towerD = `M ${f1(iconCx - topHalf)} ${f1(towerTopY)} Q ${f1(iconCx - waistHalf)} ${f1(waistY)} ${f1(iconCx - botHalf)} ${f1(towerBotY)} L ${f1(iconCx + botHalf)} ${f1(towerBotY)} Q ${f1(iconCx + waistHalf)} ${f1(waistY)} ${f1(iconCx + topHalf)} ${f1(towerTopY)} Z`;
      const drawPlume = (px, hOff) => {
        const y0 = towerTopY - 3, y1 = plumeTopY + hOff, ym = (y0 + y1) / 2;
        return `<path d="M ${f1(px)} ${f1(y0)} Q ${f1(px - 4)} ${f1((y0 + ym) / 2)} ${f1(px)} ${f1(ym)} Q ${f1(px + 4)} ${f1((ym + y1) / 2)} ${f1(px)} ${f1(y1)}" fill="none" stroke="url(#hmbGradPlume)" stroke-width="2.0" stroke-linecap="round"/>` +
          `<polygon points="${f1(px)},${f1(y1 - 3)} ${f1(px - 3)},${f1(y1 + 2.5)} ${f1(px + 3)},${f1(y1 + 2.5)}" fill="${th.heat}" fill-opacity="0.82"/>`;
      };
      const louverY = towerBotY - Math.min(7, tH * 0.18);
      const tLay = layoutTwoLines((towerBotY + 8 + box.bot - 4) / 2, Math.max(24, box.bot - (towerBotY + 10)), fT, fS, Boolean(subTxt));
      const isSel = state.adminMode && state.selectedId === 'eq_hrs_sink';

      return `<g class="pfd-editable" data-edit-id="eq_hrs_sink">` +
        `<rect x="${f1(box.x)}" y="${f1(box.y)}" width="${f1(box.w)}" height="${f1(box.h)}" rx="${f1(rBox)}" fill="#e0f2fe" stroke="${th.hrs}" stroke-width="2.0"/>` +
        drawPlume(iconCx - 11, 2) + drawPlume(iconCx, 0) + drawPlume(iconCx + 11, 2) +
        `<path d="${towerD}" fill="#ffffff" stroke="${th.hrs}" stroke-width="1.7" stroke-linejoin="round"/>` +
        `<ellipse cx="${f1(iconCx)}" cy="${f1(towerTopY)}" rx="${f1(topHalf)}" ry="3.2" fill="#fff7ed" stroke="${th.heat}" stroke-width="1.1"/>` +
        `<path d="M ${f1(iconCx - 7)} ${f1(louverY - 3)} L ${f1(iconCx - 5)} ${f1(towerTopY + 7)}" stroke="${th.heat}" stroke-width="1.1" stroke-dasharray="2 2"/>` +
        `<path d="M ${f1(iconCx + 7)} ${f1(louverY - 3)} L ${f1(iconCx + 5)} ${f1(towerTopY + 7)}" stroke="${th.heat}" stroke-width="1.1" stroke-dasharray="2 2"/>` +
        `<line x1="${f1(iconCx - botHalf + 3)}" y1="${f1(louverY)}" x2="${f1(iconCx + botHalf - 3)}" y2="${f1(louverY)}" stroke="${th.hrs}" stroke-width="1.0" stroke-dasharray="3 2"/>` +
        `<rect x="${f1(iconCx - botHalf - 4)}" y="${f1(towerBotY)}" width="${f1((botHalf + 4) * 2)}" height="5" rx="2" fill="${th.cold}" fill-opacity="0.35" stroke="${th.hrs}" stroke-width="1.0"/>` +
        `<text x="${f1(box.cx)}" y="${f1(tLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f1(tLay.fT)}" font-weight="800" fill="${th.hrs}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f1(box.cx)}" y="${f1(tLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f1(tLay.fS)}" font-weight="700" fill="${th.text}">${esc(subTxt)}</text>` : '') +
        `<rect class="pfd-hover" x="${f1(box.x - 3)}" y="${f1(box.y - 3)}" width="${f1(box.w + 6)}" height="${f1(box.h + 6)}" rx="${f1(rBox + 2)}" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>` +
        (isSel ? `<rect class="pfd-sel-ring" x="${f1(box.x - 3)}" y="${f1(box.y - 3)}" width="${f1(box.w + 6)}" height="${f1(box.h + 6)}" rx="${f1(rBox + 2)}" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" pointer-events="none"/>` : '') +
      `</g>`;
    }

    function buildLegendMarkup(box, state, th, pIdx) {
      const gFs = state.fontScale / 100, gSubFs = state.subFontScale / 100, rBox = state.cornerRadius;
      const sans = "'Inter', sans-serif";
      const titleTxt = getLbl(state, 'eq_legend', DEFAULT_LABELS.eq_legend, pIdx);
      const items = [
        { kind: 'sec',   label: 'STREAM LINES & NUMBERING' },
        { kind: 'badge', col: th.hot,        label: 'Stream ID ①–⑰ (Live HMB)' },
        { kind: 'line',  col: th.hot,        dash: '',    label: '⑦ Hot Combustor / TIT' },
        { kind: 'line',  col: th.diffuser,   dash: '',    label: '⑨ Turbine S6 → Diffuser' },
        { kind: 'line',  col: th.warm,       dash: '',    label: '⑥⑩⑮ Warm CO₂ / Diluent' },
        { kind: 'line',  col: th.cold,       dash: '',    label: '⑪⑫⑭ Cold LP CO₂ / Bypass' },
        { kind: 'line',  col: th.dense,      dash: '',    label: '⑯⑰ Dense Liquid / HP CO₂' },
        { kind: 'line',  col: th.cold,       dash: '4 3', label: '⑧ Blade Coolant (400 °C)' },
        { kind: 'dual',  col1: th.air, col2: th.o2,       label: '①② Air/N₂  ·  ⑤ O₂ Supply' },
        { kind: 'dual',  col1: th.fuel, col2: th.bleed,   label: '③④ CH₄ Fuel · ⑬ V-CUS Bleed' },
        { kind: 'sec',   label: 'ENERGY, SHAFT & HRS SYMBOLS' },
        { kind: 'line',  col: th.heat,       dash: '4 3', label: 'Internal Heat Int. (→ Recup.)' },
        { kind: 'shaft', col: th.shaft,                   label: 'Single-Shaft Brayton Coupling' },
        { kind: 'valve', col: th.cold,                    label: '3-Way Cold-End Bypass Valve' },
        { kind: 'hrs',   col: th.heat, col2: th.hrs,      label: 'HRS Cooling Coil & Q_rej' },
        { kind: 'idle',  col: th.idleStroke,              label: 'Standby / Bypassed Mode' }
      ];

      const hdrH = 24, padX = 10, availH = Math.max(150, box.h - hdrH - 8), rowH = availH / items.length;
      const fTitle = fitFontSize(titleTxt, 9.5 * th.fontBump * gFs * box.fsMul, box.w - 16, false);
      const fItem = Math.min(8.4 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, Math.max(6.8, rowH * 0.56));
      const symX1 = box.left + padX, symX2 = symX1 + 28, txtX = symX2 + 8, maxLblW = Math.max(40, box.right - txtX - 6);
      const isSel = state.adminMode && state.selectedId === 'eq_legend';

      const parts = [
        `<g class="pfd-editable" data-edit-id="eq_legend">`,
        `<rect x="${f1(box.x)}" y="${f1(box.y)}" width="${f1(box.w)}" height="${f1(box.h)}" rx="${f1(rBox)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/>`,
        `<rect x="${f1(box.x)}" y="${f1(box.y)}" width="${f1(box.w)}" height="${f1(hdrH)}" rx="${f1(rBox)}" fill="#e2e8f0"/>`,
        `<line x1="${f1(box.left)}" y1="${f1(box.top + hdrH)}" x2="${f1(box.right)}" y2="${f1(box.top + hdrH)}" stroke="#cbd5e1" stroke-width="1.0"/>`,
        `<text x="${f1(box.cx)}" y="${f1(box.top + hdrH / 2)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f1(fTitle)}" font-weight="800" fill="${th.text}">${esc(titleTxt)}</text>`
      ];

      items.forEach((it, idx) => {
        const cy = box.top + hdrH + 4 + rowH * (idx + 0.5);
        if (it.kind === 'sec') {
          if (idx > 0) parts.push(`<line x1="${f1(box.left + 8)}" y1="${f1(cy - rowH * 0.46)}" x2="${f1(box.right - 8)}" y2="${f1(cy - rowH * 0.46)}" stroke="#cbd5e1" stroke-width="0.9"/>`);
          parts.push(`<text x="${f1(box.left + padX)}" y="${f1(cy + 1)}" dominant-baseline="central" font-family="${sans}" font-size="${f1(Math.max(6.8, fItem * 0.86))}" font-weight="800" fill="${th.muted}" letter-spacing="0.4">${esc(it.label)}</text>`);
          return;
        }
        const fsFit = fitFontSize(it.label, fItem, maxLblW, false);
        if (it.kind === 'badge') {
          parts.push(drawStreamBadgeMarkup(1, (symX1 + symX2) / 2, cy, it.col, true));
        } else if (it.kind === 'line') {
          parts.push(`<line x1="${f1(symX1)}" y1="${f1(cy)}" x2="${f1(symX2 - 4)}" y2="${f1(cy)}" stroke="${it.col}" stroke-width="2.1"${it.dash ? ` stroke-dasharray="${it.dash}"` : ''}/>`);
          parts.push(`<polygon points="${f1(symX2)},${f1(cy)} ${f1(symX2 - 5.5)},${f1(cy - 3)} ${f1(symX2 - 5.5)},${f1(cy + 3)}" fill="${it.col}"/>`);
        } else if (it.kind === 'dual') {
          parts.push(`<line x1="${f1(symX1)}" y1="${f1(cy - 3.2)}" x2="${f1(symX2 - 3)}" y2="${f1(cy - 3.2)}" stroke="${it.col1}" stroke-width="1.9"/>`);
          parts.push(`<polygon points="${f1(symX2)},${f1(cy - 3.2)} ${f1(symX2 - 4.5)},${f1(cy - 5.5)} ${f1(symX2 - 4.5)},${f1(cy - 0.8)}" fill="${it.col1}"/>`);
          parts.push(`<line x1="${f1(symX1)}" y1="${f1(cy + 3.4)}" x2="${f1(symX2 - 3)}" y2="${f1(cy + 3.4)}" stroke="${it.col2}" stroke-width="1.9"/>`);
          parts.push(`<polygon points="${f1(symX2)},${f1(cy + 3.4)} ${f1(symX2 - 4.5)},${f1(cy + 1.0)} ${f1(symX2 - 4.5)},${f1(cy + 5.7)}" fill="${it.col2}"/>`);
        } else if (it.kind === 'shaft') {
          parts.push(`<line x1="${f1(symX1)}" y1="${f1(cy)}" x2="${f1(symX2)}" y2="${f1(cy)}" stroke="${it.col}" stroke-width="4.4"/>`);
          parts.push(`<line x1="${f1(symX1)}" y1="${f1(cy)}" x2="${f1(symX2)}" y2="${f1(cy)}" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="4 3"/>`);
        } else if (it.kind === 'valve') {
          const vx = (symX1 + symX2) / 2;
          parts.push(`<polygon points="${f1(vx)},${f1(cy)} ${f1(vx - 3.5)},${f1(cy - 5.5)} ${f1(vx + 3.5)},${f1(cy - 5.5)}" fill="${it.col}" stroke="${it.col}" stroke-width="0.9"/>`);
          parts.push(`<polygon points="${f1(vx)},${f1(cy)} ${f1(vx - 6)},${f1(cy - 3.2)} ${f1(vx - 6)},${f1(cy + 3.2)}" fill="${it.col}" stroke="${it.col}" stroke-width="0.9"/>`);
          parts.push(`<polygon points="${f1(vx)},${f1(cy)} ${f1(vx - 3.5)},${f1(cy + 5.5)} ${f1(vx + 3.5)},${f1(cy + 5.5)}" fill="${th.idleFill}" stroke="${th.idleStroke}" stroke-width="0.9"/>`);
          parts.push(`<circle cx="${f1(vx)}" cy="${f1(cy)}" r="1.9" fill="#ffffff" stroke="${it.col}" stroke-width="1.1"/>`);
        } else if (it.kind === 'hrs') {
          parts.push(`<path d="M ${f1(symX1)} ${f1(cy)} L ${f1(symX1 + 4)} ${f1(cy - 4)} L ${f1(symX1 + 9)} ${f1(cy + 4)} L ${f1(symX1 + 14)} ${f1(cy - 4)} L ${f1(symX1 + 19)} ${f1(cy)}" fill="none" stroke="${it.col2}" stroke-width="1.8"/>`);
          parts.push(`<path d="M ${f1(symX2 - 4)} ${f1(cy + 4)} Q ${f1(symX2 - 7)} ${f1(cy)} ${f1(symX2 - 4)} ${f1(cy - 4)}" fill="none" stroke="${it.col}" stroke-width="1.6"/>`);
          parts.push(`<polygon points="${f1(symX2 - 4)},${f1(cy - 6)} ${f1(symX2 - 6.5)},${f1(cy - 2)} ${f1(symX2 - 1.5)},${f1(cy - 2)}" fill="${it.col}"/>`);
        } else if (it.kind === 'idle') {
          parts.push(`<rect x="${f1(symX1 + 1)}" y="${f1(cy - 5)}" width="24" height="10" rx="2.5" fill="${th.idleFill}" stroke="${it.col}" stroke-width="1.2" stroke-dasharray="3 2"/>`);
        }
        parts.push(`<text x="${f1(txtX)}" y="${f1(cy)}" dominant-baseline="central" font-family="${sans}" font-size="${f1(fsFit)}" font-weight="600" fill="${th.sub}">${esc(it.label)}</text>`);
      });

      parts.push(`<rect class="pfd-hover" x="${f1(box.x - 3)}" y="${f1(box.y - 3)}" width="${f1(box.w + 6)}" height="${f1(box.h + 6)}" rx="${f1(rBox + 2)}" fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>`);
      if (isSel) parts.push(`<rect class="pfd-sel-ring" x="${f1(box.x - 3)}" y="${f1(box.y - 3)}" width="${f1(box.w + 6)}" height="${f1(box.h + 6)}" rx="${f1(rBox + 2)}" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" pointer-events="none"/>`);
      parts.push(`</g>`);
      return parts.join('');
    }

    function renderFrame(s, state, flowPhase) {
      if (!layout) return;
      const th = THEMES[state.theme] || THEMES.web;
      const L = layout, B = L.B;
      const pIdx = s.pNearest;
      const isP0Mode = s.wPreheat > 0.5;
      const isFired = s.wFired > 0.05;
      const isAsu = s.wAsu > 0.03;
      const isLox = s.wLox > 0.05;
      const isColdEndActive = s.wColdEnd > 0.02;  // >0 across t in (8, 10], strictly 0 for P0-P8 (t <= 8)
      const isColdBypassOpen = s.wBypass > 0.02;  // 1 across P0-P8, cross-fades 1->0 across t in [8, 9], 0 for P9-P10
      const isBleed = isColdEndActive;
      const isPass1 = isColdEndActive;
      const isPump = s.wPump > 0.05;
      const isPass3 = s.qPumpICTotalMW > 0.15;
      const qAsuStr = fmtQ(state.qAsuMW);
      const qLiveStr = fmtQ(s.qAsuLiveMW);
      const pBadge = Math.abs(s.t - Math.round(s.t)) < 0.01 ? `P${Math.round(s.t)}` : `P${s.t.toFixed(2)}`;
      const gFs = state.fontScale / 100, gSubFs = state.subFontScale / 100;

      // 1. Update Top HUD Banners
      const autoTag = `${pBadge} · ${s.modeLabel}`;
      const regTxt = getLbl(state, 'hud_regime', autoTag, pIdx);
      qEl('box_hud_regime').setAttribute('stroke', isAsu ? th.cold : (pIdx === 9 ? th.warm : th.boxStroke));
      const regEl = qEl('txt_hud_regime');
      regEl.setAttribute('x', f1(B.hud_regime.cx)); regEl.setAttribute('y', f1(B.hud_regime.cy));
      regEl.setAttribute('font-size', f1(fitFontSize(regTxt, 11.1 * th.fontBump * gFs * B.hud_regime.fsMul, B.hud_regime.w - 18, false)));
      regEl.textContent = regTxt;

      const powerLead = isP0Mode ? `Motoring: ${s.compMW.toFixed(1)} MW` : `W_elec: ${s.grossMW.toFixed(1)} MW`;
      const qHudTag = isAsu ? ` · Q_ASU: ${qLiveStr} MWth` : '';
      const autoMet = `${powerLead} · Eff: ${s.eff === null ? 'N/A' : s.eff.toFixed(1) + '%'} · Q_HRS: ${s.qHrsTotalMW.toFixed(1)} MWth${qHudTag}`;
      const metTxt = getLbl(state, 'hud_metrics', autoMet, pIdx);
      const metEl = qEl('txt_hud_metrics');
      metEl.setAttribute('x', f1(B.hud_metrics.cx)); metEl.setAttribute('y', f1(B.hud_metrics.cy));
      metEl.setAttribute('font-size', f1(fitFontSize(metTxt, 9.1 * th.fontBump * gFs * B.hud_metrics.fsMul, B.hud_metrics.w - 16, true)));
      metEl.textContent = metTxt;

      // 2. Spin Active Mechanical Shafts
      const spinOff = (-flowPhase * 30).toFixed(1);
      const genShaftActive = !isP0Mode;
      qEl('shaftGenBase').setAttribute('stroke', genShaftActive ? th.shaft : th.idleStroke);
      qEl('shaftGenBase').setAttribute('stroke-width', genShaftActive ? '6.0' : '4.0');
      if (genShaftActive) qEl('shaftGenBase').removeAttribute('stroke-dasharray');
      else qEl('shaftGenBase').setAttribute('stroke-dasharray', '6 4');
      qEl('shaftGenSpin').setAttribute('opacity', genShaftActive ? '1' : '0');
      qEl('shaftGenSpin').setAttribute('stroke-dashoffset', spinOff);
      qEl('cplGenTurb').setAttribute('stroke', genShaftActive ? th.shaft : th.idleStroke);

      qEl('shaftCompBase').setAttribute('stroke', th.shaft);
      qEl('shaftCompSpin').setAttribute('stroke-dashoffset', spinOff);
      qEl('cplTurbComp').setAttribute('stroke', th.shaft);

      qEl('shaftMotorBase').setAttribute('stroke', isP0Mode ? th.heat : th.idleStroke);
      qEl('shaftMotorBase').setAttribute('stroke-width', isP0Mode ? '5.0' : '3.4');
      if (isP0Mode) qEl('shaftMotorBase').removeAttribute('stroke-dasharray');
      else qEl('shaftMotorBase').setAttribute('stroke-dasharray', '4 3');
      qEl('shaftMotorSpin').setAttribute('opacity', isP0Mode ? '1' : '0');
      qEl('shaftMotorSpin').setAttribute('stroke-dashoffset', spinOff);
      qEl('cplMotor').setAttribute('fill', isP0Mode ? '#ffedd5' : '#f8fafc');
      qEl('cplMotor').setAttribute('stroke', isP0Mode ? th.heat : th.idleStroke);

      // 3. Pipe Colors, Smooth t in [8, 9] Cross-Fade & 60 FPS Moving Fluid / Heat Particles
      const tc = (temp, fb) => tempToColor(temp, fb, state.thermalColor, state.theme);
      const cTit    = tc(s.tin, th.hot);
      const cS6     = tc(s.s6OutT, th.diffuser);
      const cExh    = tc(s.texh, th.warm);
      const cDil    = tc(s.tDil, th.warm);
      const cCool   = tc(s.tCoolSupply, th.cold);
      const cRecOut = tc(s.tRecupExhC, th.cold);
      const cCold   = tc(s.tCompSucC, th.cold);
      const cCompD  = tc(s.compExitTempC, th.warm);
      const cDense  = tc(s.tPumpOutC, th.dense);

      // Update 3-Way Diverter Valve (3W-V) and T-Junction Node with smooth cross-fade across t in [8, 9]
      qEl('valveHalo').setAttribute('fill', th.bg);
      qEl('valveTop').setAttribute('fill', cRecOut);
      qEl('valveTop').setAttribute('stroke', cRecOut);
      qEl('valveLeftIdle').setAttribute('fill', th.idleFill);
      qEl('valveLeftIdle').setAttribute('stroke', th.idleStroke);
      qEl('valveLeftAct').setAttribute('fill', cRecOut);
      qEl('valveLeftAct').setAttribute('stroke', cRecOut);
      qEl('valveLeftAct').setAttribute('opacity', s.wBypass.toFixed(3));
      qEl('valveBotIdle').setAttribute('fill', th.idleFill);
      qEl('valveBotIdle').setAttribute('stroke', th.idleStroke);
      qEl('valveBotAct').setAttribute('fill', cRecOut);
      qEl('valveBotAct').setAttribute('stroke', cRecOut);
      qEl('valveBotAct').setAttribute('opacity', s.wColdEnd.toFixed(3));
      qEl('valveHub').setAttribute('stroke', cRecOut);
      qEl('valveLabel').setAttribute('fill', th.sub);
      qEl('teeMergeNode').setAttribute('fill', cCold);

      const pipeSpecs = {
        air_in:      { col: isAsu ? th.air : th.idleStroke, active: isAsu, weight: s.wAsu, flow: s.airFlow * 3.5, dash: isAsu ? '' : '5 3' },
        n2_out:      { col: isAsu ? th.n2 : th.idleStroke, active: isAsu, weight: s.wAsu, flow: s.n2Flow * 3.5, dash: isAsu ? '' : '5 3' },
        ng_in:       { col: isFired ? th.fuel : th.idleStroke, active: isFired, weight: s.wFired, flow: s.fuel * 40, dash: isFired ? '' : '5 3' },
        fuel_line:   { col: isFired ? th.fuel : th.idleStroke, active: isFired, weight: s.wFired, flow: s.fuel * 40, dash: isFired ? '' : '5 3' },
        lox_line:    { col: isLox ? th.o2 : th.idleStroke, active: isLox, weight: s.wLox, flow: s.o2 * 10 * s.wLox, dash: isLox ? '' : '5 3' },
        pre_line:    { col: s.wPreheat > 0.05 ? th.heat : th.idleStroke, active: s.wPreheat > 0.05, weight: s.wPreheat, flow: s.qPreheatMW * 140 * s.wPreheat, dash: s.wPreheat > 0.05 ? '' : '5 3' },
        asu_o2:      { col: isAsu ? th.o2 : th.idleStroke, active: isAsu, weight: s.wAsu, flow: s.o2 * 10 * s.wAsu, dash: isAsu ? '' : '6 4' },
        asu_heat:    { col: isAsu ? th.heat : th.idleStroke, active: isAsu, weight: s.wAsu, flow: Math.max(120, s.qAsuLiveMW * 6), dash: '5 3' },
        comb_turb:   { col: cTit, active: true, weight: 1, flow: s.mTurbIn, dash: '' },
        turb_diff:   { col: cS6, active: true, weight: 1, flow: s.exhFlow, dash: '' },
        diff_rec:    { col: cExh, active: true, weight: 1, flow: s.exhFlow, dash: '' },
        dil_comb:    { col: cDil, active: true, weight: 1, flow: s.dilFlow, dash: '' },
        blade_cool:  { col: cCool, active: true, weight: 1, flow: s.coolFlow * 3.5, dash: '5 3' },
        comp_heat:   { col: th.heat, active: s.compQRejTotalMW > 0.1, weight: 1, flow: s.compQRejTotalMW * 20, dash: '5 3' },
        // Cold-end post-Recuperator diverter & explicit P0-P8 bypass cross-fade
        rec_div:     { col: cRecOut, active: true, weight: 1, flow: s.exhFlow, dash: '' },
        cold_bypass: { col: isColdBypassOpen ? cRecOut : th.idleStroke, active: isColdBypassOpen, weight: s.wBypass, flow: s.exhFlow, dash: s.wBypass > 0.15 ? '' : '5 3' },
        rec_hrs1:    { col: isColdEndActive ? cRecOut : th.idleStroke, active: isColdEndActive, weight: s.wColdEnd, flow: s.exhFlow, dash: s.wColdEnd > 0.15 ? '' : '5 3' },
        hrs1_pass:   { col: isColdEndActive ? th.cold : th.idleStroke, dotCol: cCold, active: isColdEndActive, weight: s.wColdEnd, flow: s.exhFlow, dash: s.wColdEnd > 0.15 ? '' : '4 3' },
        hrs1_sep:    { col: isColdEndActive ? cCold : th.idleStroke, active: isColdEndActive, weight: s.wColdEnd, flow: s.exhFlow, dash: s.wColdEnd > 0.15 ? '' : '5 3' },
        bleed_out:   { col: isBleed ? th.bleed : th.idleStroke, active: isBleed, weight: s.wColdEnd, flow: Math.max(40, s.extraction * 9), dash: s.wColdEnd > 0.15 ? '' : '5 3' },
        sep_tee:     { col: isColdEndActive ? cCold : th.idleStroke, active: isColdEndActive, weight: s.wColdEnd, flow: s.hpFlow, dash: s.wColdEnd > 0.15 ? '' : '5 3' },
        tee_comp:    { col: cCold, active: true, weight: 1, flow: s.hpFlow, dash: '' },
        comp_hrs2:   { col: cCompD, active: true, weight: 1, flow: s.hpFlow, dash: '' },
        hrs2_pass:   { col: 'url(#hmbGradLiq)', dotCol: th.hrs, active: true, weight: 1, flow: Math.max(220, s.hpFlow), dash: '' },
        hrs2_pump:   { col: cDense, active: true, weight: 1, flow: s.hpFlow, dash: '' },
        pump_hrs3:   { col: isPass3 ? th.dense : th.idleStroke, active: isPass3, weight: s.wPass3, flow: s.hpFlow * (s.activePumpICCount >= 2 ? 1.0 : 0.65), dash: isPass3 ? '' : '4 3' },
        hrs3_pass:   { col: isPass3 ? th.dense : th.idleStroke, active: isPass3, weight: s.wPass3, flow: s.hpFlow * (s.activePumpICCount >= 2 ? 1.0 : 0.65), dash: isPass3 ? '' : '4 3' },
        hrs3_pump:   { col: isPass3 ? th.cold : th.idleStroke, active: isPass3, weight: s.wPass3, flow: s.hpFlow * (s.activePumpICCount >= 2 ? 1.0 : 0.65), dash: isPass3 ? '' : '4 3' },
        pump_rec:    { col: isPump ? cDense : cCold, active: true, weight: 1, flow: s.hpFlow, dash: '' },
        hrs_bus:     { col: th.heat, active: s.qHrsTotalMW > 1, weight: 1, flow: s.qHrsTotalMW * 4, dash: '' }
      };

      STREAMS.forEach(st => {
        const sp = pipeSpecs[st.id];
        if (!sp) return;
        const pathEl = qEl(`pipe_${st.id}`);
        const w = sp.weight !== undefined ? clamp(sp.weight, 0, 1) : (sp.active ? 1 : 0);
        if (pathEl) {
          pathEl.setAttribute('stroke', sp.col);
          pathEl.setAttribute('stroke-opacity', sp.active ? (0.45 + 0.55 * w).toFixed(3) : '0.45');
          if (sp.dash) pathEl.setAttribute('stroke-dasharray', sp.dash);
          else pathEl.removeAttribute('stroke-dasharray');
        }
        const speedPxPerSec = (sp.active && w > 0.02) ? clamp(22 + (sp.flow / 1350) * 135, 22, 165) : 0;
        const dotFill = sp.dotCol || sp.col;
        const dotOp = (0.95 * w).toFixed(3);
        st.domDots.forEach((dot, idx) => {
          if (!sp.active || speedPxPerSec <= 0 || w <= 0.02) {
            dot.setAttribute('opacity', '0');
          } else {
            const offset = (st.totalLen / st.count) * idx + flowPhase * speedPxPerSec;
            const [px, py] = pointOnStream(st, offset);
            dot.setAttribute('cx', f1(px));
            dot.setAttribute('cy', f1(py));
            dot.setAttribute('fill', dotFill);
            dot.setAttribute('opacity', dotOp);
          }
        });
      });

      // 4. Update Equipment Boxes, Recuperator Zones, and HRS Pass Labels
      const combAutoSub = isFired ? `Q_in: ${s.qInMW.toFixed(1)} MW (${s.condLabel})` : `Preheat: ${s.qPreheatMW.toFixed(2)} MW`;
      setBoxStyle('eq_comb', true, isFired ? '#fef2f2' : '#f8fafc', isFired ? cTit : th.boxStroke, th.text, isFired ? cTit : th.sub, th);
      applyBoxText('eq_comb', B.eq_comb, getLbl(state, 'eq_comb', undefined, pIdx), getSubText(state, 'eq_comb', combAutoSub, pIdx), state, th);

      const genAutoSub = isP0Mode ? 'OFF (Unloaded)' : (s.t < 1.25 && Math.abs(s.grossMW) < 1 ? '0.0 MW (FSNL)' : `${s.grossMW.toFixed(1)} MW Elec.`);
      setBoxStyle('eq_gen', !isP0Mode, '#eff6ff', th.cold, th.text, th.cold, th);
      applyBoxText('eq_gen', B.eq_gen, getLbl(state, 'eq_gen', undefined, pIdx), getSubText(state, 'eq_gen', genAutoSub, pIdx), state, th);

      setBoxStyle('eq_turb', true, '#eef2ff', th.boxStroke, th.text, th.sub, th);
      applyBoxText('eq_turb', B.eq_turb, getLbl(state, 'eq_turb', undefined, pIdx), getSubText(state, 'eq_turb', `η_is=${s.etaTurb.toFixed(2)} · ΣW=${s.turbMechMW.toFixed(1)} MW`, pIdx), state, th, B.eq_turb.h - L.tInset * 1.4, B.eq_turb.w - 18);

      setBoxStyle('eq_comp', true, '#eef2ff', th.boxStroke, th.text, th.sub, th);
      applyBoxText('eq_comp', B.eq_comp, getLbl(state, 'eq_comp', undefined, pIdx), getSubText(state, 'eq_comp', `${s.activeCompStages} Stg · ${s.compMW.toFixed(1)} MW`, pIdx), state, th, B.eq_comp.h - L.cInset * 1.4, B.eq_comp.w - 16);

      setBoxStyle('eq_motor', isP0Mode, '#fff7ed', th.heat, th.text, th.heat, th);
      applyBoxText('eq_motor', B.eq_motor, getLbl(state, 'eq_motor', undefined, pIdx), getSubText(state, 'eq_motor', '', pIdx), state, th);

      setBoxStyle('eq_diff', true, '#f5f3ff', th.diffuser, th.diffuser, th.sub, th);
      applyBoxText('eq_diff', B.eq_diff, getLbl(state, 'eq_diff', undefined, pIdx), getSubText(state, 'eq_diff', `+${(s.pexh - s.s6OutP).toFixed(1)} bar Recov.`, pIdx), state, th, B.eq_diff.h - L.dInset * 1.3, B.eq_diff.w - 14);

      // Recuperator + 3 Internal Zones
      const recTitle = getLbl(state, 'eq_recup', undefined, pIdx);
      const rEl = qEl('txt_recup');
      rEl.setAttribute('x', f1(B.eq_recup.cx)); rEl.setAttribute('y', f1(B.eq_recup.top + 16));
      rEl.setAttribute('font-size', f1(fitFontSize(recTitle, 11.0 * th.fontBump * gFs * B.eq_recup.fsMul, B.eq_recup.w - 18, false)));
      rEl.textContent = recTitle;

      applyBoxText('rz_hot', L.rzHot, getLbl(state, 'rz_hot', undefined, pIdx), getSubText(state, 'rz_hot', `In: ${s.texh.toFixed(1)} °C → Out: ${s.tRecupExhC.toFixed(1)} °C`, pIdx), state, th);
      applyBoxText('rz_cool', L.rzCool, getLbl(state, 'rz_cool', undefined, pIdx), getSubText(state, 'rz_cool', isAsu ? `Cool ${s.tCoolSupply.toFixed(0)} °C · Q_ASU ${qLiveStr} MWth` : `Cool ${s.tCoolSupply.toFixed(0)} °C · Comp Q_rej`, pIdx), state, th);
      applyBoxText('rz_cold', L.rzCold, getLbl(state, 'rz_cold', undefined, pIdx), getSubText(state, 'rz_cold', `In: ${s.tPumpOutC.toFixed(1)} °C → T_dil: ${s.tDil.toFixed(1)} °C`, pIdx), state, th);

      // Water & CO2 Separator (BYPASSED / GREYED OUT P0-P8, ACTIVE P9-P10), Pump & Utilities
      const sepSub = isColdEndActive ? `Split: ${s.extraction.toFixed(1)} / ${s.hpFlow.toFixed(0)} kg/s` : 'BYPASSED (P0–P8 · No Sep.)';
      setBoxStyle('eq_cooler', isColdEndActive, '#f0f9ff', th.cold, th.text, th.sub, th);
      applyBoxText('eq_cooler', B.eq_cooler, getLbl(state, 'eq_cooler', undefined, pIdx), getSubText(state, 'eq_cooler', sepSub, pIdx), state, th);

      setBoxStyle('eq_pump', isPump, '#f0fdfa', th.dense, th.text, th.dense, th);
      applyBoxText('eq_pump', B.eq_pump, getLbl(state, 'eq_pump', undefined, pIdx), getSubText(state, 'eq_pump', isPump ? `${s.activePumpStages} Stg · ${s.pumpMW.toFixed(1)} MW` : 'IDLE (P_in < 80 bar)', pIdx), state, th);

      setBoxStyle('eq_fuel', isFired, '#fffbeb', th.fuel, th.text, th.fuel, th);
      applyBoxText('eq_fuel', B.eq_fuel, getLbl(state, 'eq_fuel', undefined, pIdx), getSubText(state, 'eq_fuel', isFired ? `${s.fuel.toFixed(2)} kg/s · ${s.pMax.toFixed(0)} bar · ${s.fcTout.toFixed(0)} °C` : 'OFF (0.00 kg/s)', pIdx), state, th);

      setBoxStyle('eq_lox', isLox, '#f0fdfa', th.o2, th.text, th.o2, th);
      applyBoxText('eq_lox', B.eq_lox, getLbl(state, 'eq_lox', undefined, pIdx), getSubText(state, 'eq_lox', isLox ? `${s.o2.toFixed(1)} kg/s · ${s.pCombBar.toFixed(0)} bar · 15 °C` : (s.wAsu > 0.5 ? 'STANDBY (ASU ON)' : 'OFF'), pIdx), state, th);

      setBoxStyle('eq_preheat', s.wPreheat > 0.05, '#fff7ed', th.heat, th.text, th.heat, th);
      applyBoxText('eq_preheat', B.eq_preheat, getLbl(state, 'eq_preheat', undefined, pIdx), getSubText(state, 'eq_preheat', s.wPreheat > 0.05 ? `ACTIVE · ${s.qPreheatMW.toFixed(2)} MW` : 'OFF (Fired)', pIdx), state, th);

      setBoxStyle('eq_asu', isAsu, '#f0f9ff', th.cold, th.text, th.cold, th);
      applyBoxText('eq_asu', B.eq_asu, getLbl(state, 'eq_asu', undefined, pIdx), getSubText(state, 'eq_asu', isAsu ? `ONLINE · O₂ ${s.o2.toFixed(1)} kg/s · Q_ASU ${qLiveStr} MWth` : 'DECOUPLED / STANDBY', pIdx), state, th);

      setBoxStyle('eq_bleed', isBleed, '#fff1f2', th.bleed, th.text, th.bleed, th);
      applyBoxText('eq_bleed', B.eq_bleed, getLbl(state, 'eq_bleed', undefined, pIdx), getSubText(state, 'eq_bleed', isBleed ? `OPEN · ${s.extraction.toFixed(2)} kg/s (= CH₄+O₂)` : 'CLOSED (0.00 kg/s)', pIdx), state, th);

      // HRS Manifold Title & 3 Pass Chambers
      const hrsTitle = getLbl(state, 'eq_hrs', undefined, pIdx);
      const hEl = qEl('txt_hrs');
      hEl.setAttribute('x', f1(B.eq_hrs.cx)); hEl.setAttribute('y', f1(B.eq_hrs.top + 13));
      hEl.setAttribute('font-size', f1(fitFontSize(hrsTitle, 10.4 * th.fontBump * gFs * B.eq_hrs.fsMul, B.eq_hrs.w - 24, false)));
      hEl.textContent = hrsTitle;

      const updHrsPass = (id, pObj, active, col, autoSub) => {
        setBoxStyle(id, active, th.hrsPassFill, col, th.text, col, th);
        const boxEl = qEl(`box_${id}`);
        if (boxEl) boxEl.setAttribute('stroke-width', active ? '1.5' : '1.1');
        const cH = Math.min(34, Math.round(pObj.h * 0.44));
        const textH = Math.max(26, pObj.bot - (pObj.top + cH + 2) - 3);
        const yOff = (pObj.top + cH + 2 + textH / 2) - pObj.cy;
        applyBoxText(id, pObj, getLbl(state, id, undefined, pIdx), getSubText(state, id, autoSub, pIdx), state, th, textH, pObj.w - 14, yOff);
      };
      updHrsPass('hrs_p3', L.hrsP3, isPass3, th.dense, isPass3 ? `${s.qPumpICTotalMW.toFixed(1)} MWth · ${s.activePumpICCount} IC${s.activePumpICCount > 1 ? 's' : ''} (→15°C)` : '0.0 MWth · Idle (0P)');
      updHrsPass('hrs_p2', L.hrsP2, true, th.hrs, `${s.qCoolerLiquefyMW.toFixed(1)} MWth · ${s.compExitTempC.toFixed(1)}→15.0 °C`);
      updHrsPass('hrs_p1', L.hrsP1, isPass1, th.cold, isPass1 ? `${s.qCoolerKnockoutMW.toFixed(1)} MWth · ${s.tRecupExhC.toFixed(1)}→${s.tCompSucC.toFixed(1)} °C` : '0.00 MWth · BYPASSED (P0–P8)');

      // Wavy heat-rejection arrows into collector bus (memoized)
      const wavyParts = [];
      if (isPass3) wavyParts.push(drawWavyHeatDown(L.hrsP3.cx, L.hrsP3.bot + 1, L.busY - 1, th.heat));
      wavyParts.push(drawWavyHeatDown(L.hrsP2.cx - 14, L.hrsP2.bot + 1, L.busY - 1, th.heat));
      wavyParts.push(drawWavyHeatDown(L.hrsP2.cx + 14, L.hrsP2.bot + 1, L.busY - 1, th.heat));
      if (isPass1) wavyParts.push(drawWavyHeatDown(L.hrsP1.cx, L.hrsP1.bot + 1, L.busY - 1, th.heat));
      wavyParts.push(`<text x="${f1(B.eq_hrs.right - 8)}" y="${f1(L.busY - 6)}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8.0" font-weight="700" fill="${th.heat}">Q_rej →</text>`);
      const wavyMarkup = wavyParts.join('');
      if (wavyMarkup !== lastHrsWavyMarkup) {
        lastHrsWavyMarkup = wavyMarkup;
        qEl('hrsWavyLayer').innerHTML = wavyMarkup;
      }

      // Cooling Tower Graphic (memoized)
      const sinkTitle = getLbl(state, 'eq_hrs_sink', undefined, pIdx);
      const sinkSub = getSubText(state, 'eq_hrs_sink', `ΣQ_HRS = ${s.qHrsTotalMW.toFixed(1)} MWth`, pIdx);
      const towerMarkup = buildTowerMarkup(B.eq_hrs_sink, state, th, sinkTitle, sinkSub);
      if (towerMarkup !== lastTowerMarkup) {
        lastTowerMarkup = towerMarkup;
        qEl('towerLayer').innerHTML = towerMarkup;
      }

      // Legend Card (memoized)
      const legMarkup = buildLegendMarkup(B.eq_legend, state, th, pIdx);
      if (legMarkup !== lastLegendMarkup) {
        lastLegendMarkup = legMarkup;
        qEl('legendLayer').innerHTML = legMarkup;
      }

      // Bottom Basis Bar
      const coldEndBasis = isColdEndActive
        ? 'Post-Cool Separation (HRS P1 + V-CUS = CH₄+O₂)'
        : 'Cold-End Bypass OPEN (HRS P1 & Separator Bypassed)';
      const autoBasis = `Model Basis: Single-Shaft Brayton (Gen ══ Turb ══ Comp) · ${coldEndBasis} · Recup. Int.: Comp Q_rej + Q_ASU (${qAsuStr} MWth @ P10) · External HRS: ${s.qHrsTotalMW.toFixed(1)} MWth`;
      const basisTxt = getLbl(state, 'basis_bar', autoBasis, pIdx);
      const bEl = qEl('txt_basis_bar');
      bEl.setAttribute('x', f1(B.basis_bar.cx)); bEl.setAttribute('y', f1(B.basis_bar.cy));
      bEl.setAttribute('font-size', f1(fitFontSize(basisTxt, 9.1 * th.fontBump * gFs * gSubFs * B.basis_bar.fsMul, B.basis_bar.w - 24, true)));
      bEl.textContent = basisTxt;

      // 5. Numbered Live Stream Telemetry Pills + Cold-End Bypass Pill (Memoized so clicks/dblclicks never drop)
      const hrsGapY = Math.round((Math.max(B.eq_pump.bot, B.eq_cooler.bot) + B.eq_hrs.top) / 2);
      const recOutPillY = Math.round((B.eq_recup.bot + L.bypassY - 14) / 2);
      const bypassPillX = Math.round((L.compSucRiseX + L.recDropX) / 2);
      const sucPillX = Math.round((B.eq_motor.right + L.hpEnterX) / 2);
      const sucPillY = Math.round((L.compSucTurnY + L.hpLaneY) / 2);
      const bypassL1 = s.wBypass >= 0.98 ? 'Bypass OPEN · Direct' : (s.wBypass <= 0.02 ? 'Bypass CLOSED' : `Bypass Closing (${Math.round(s.wBypass * 100)}%)`);
      const bypassL2 = isColdBypassOpen
        ? `${s.tRecupExhC.toFixed(1)}°C · ${s.pexh.toFixed(1)}b · ${s.exhFlow.toFixed(0)} kg/s`
        : 'Via HRS P1 & Separator';

      const pills = [
        makePillMarkup('st_air', 1216, 26, isAsu ? `Air: ${s.airFlow.toFixed(1)} kg/s` : 'Air: 0.0 kg/s', isAsu ? '1.01 bar · 9.0 °C' : 'Standby (1.01 bar)', isAsu ? th.air : th.idleStroke, state, th, pIdx, 1, isAsu),
        makePillMarkup('st_n2',  1216, 62, isAsu ? `N₂: ${s.n2Flow.toFixed(1)} kg/s` : 'N₂: 0.0 kg/s', isAsu ? '1.0 bar Vent' : 'Standby', isAsu ? th.n2 : th.idleStroke, state, th, pIdx, 2, isAsu),
        drawStreamBadgeMarkup(3, 34, B.eq_fuel.cy, th.fuel, isFired),
        `<text x="34" y="${f1(B.eq_fuel.cy - 14)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7.4" font-weight="700" fill="${isFired ? th.fuel : th.idleText}">70b·15°C</text>`,
        drawStreamBadgeMarkup(4, L.feedMidX, Math.round((B.eq_fuel.cy + B.eq_comb.top + B.eq_comb.h * 0.24) / 2), th.fuel, isFired),
        isAsu
          ? makePillMarkup('st_o2', 608, L.o2LaneY, `O₂: ${s.o2.toFixed(1)} kg/s`, `${s.pCombBar.toFixed(0)} bar · 15.0 °C`, th.o2, state, th, pIdx, 5, true)
          : drawStreamBadgeMarkup(5, Math.round((B.eq_lox.right + B.eq_comb.left) / 2), B.eq_lox.cy, th.o2, isFired),
        makePillMarkup('st_dil',   540, L.dilLaneY, `${s.tDil.toFixed(1)} °C · ${s.pCombBar.toFixed(0)} bar`, `${s.dilFlow.toFixed(0)} kg/s Diluent`, cDil, state, th, pIdx, 6, true),
        makePillMarkup('st_tit',   L.tInX, Math.round((B.eq_comb.cy + 14 + L.tInY) / 2), `${s.tin.toFixed(1)} °C · ${s.pin.toFixed(0)} bar`, `${s.mTurbIn.toFixed(0)} kg/s TIT`, cTit, state, th, pIdx, 7, true),
        makePillMarkup('st_blade', Math.round((B.eq_diff.right + B.eq_recup.left) / 2), L.coolLaneY, `${s.tCoolSupply.toFixed(0)} °C · ${s.pCombBar.toFixed(0)} bar`, `${s.coolFlow.toFixed(1)} kg/s Cool.`, cCool, state, th, pIdx, 8, true),
        makePillMarkup('st_s6',    Math.round((L.tExX + B.eq_diff.left) / 2), B.eq_diff.cy, `${s.s6OutT.toFixed(0)} °C · ${s.s6OutP.toFixed(1)} bar`, `${s.exhFlow.toFixed(0)} kg/s (S6)`, cS6, state, th, pIdx, 9, true),
        makePillMarkup('st_exh',   Math.round((L.diffDogX + B.eq_recup.left) / 2), Math.round(Math.min(B.eq_diff.cy + 4, L.hotPortY - 14)), `${s.texh.toFixed(0)} °C · ${s.pexh.toFixed(1)} bar`, `${s.exhFlow.toFixed(0)} kg/s Exh.`, cExh, state, th, pIdx, 10, true),
        makePillMarkup('st_rec_exh',  L.recDropX, recOutPillY, `${s.tRecupExhC.toFixed(1)} °C · ${s.pexh.toFixed(1)} bar`, `${s.exhFlow.toFixed(0)} kg/s Rec. Out`, cRecOut, state, th, pIdx, 11, true),
        makePillMarkup('st_bypass',   bypassPillX, L.bypassY, bypassL1, bypassL2, isColdBypassOpen ? cRecOut : th.idleStroke, state, th, pIdx, null, isColdBypassOpen),
        makePillMarkup('st_hrs_p1',   L.p1OutX, hrsGapY, isColdEndActive ? `${s.tCompSucC.toFixed(1)} °C · ${s.pexh.toFixed(1)} bar` : 'BYPASSED (P0–P8)', isColdEndActive ? `${s.exhFlow.toFixed(0)} kg/s (Q ${s.qCoolerKnockoutMW.toFixed(1)})` : '0.0 kg/s · Q 0.0 MWth', isColdEndActive ? cCold : th.idleStroke, state, th, pIdx, 12, isColdEndActive),
        makePillMarkup('st_bleed',    B.eq_bleed.cx, B.eq_bleed.top - 28, isBleed ? `${s.extraction.toFixed(2)} kg/s (CH₄+O₂)` : 'BYPASSED (0.00 kg/s)', isBleed ? `${s.pexh.toFixed(1)} bar · ${s.tCompSucC.toFixed(1)} °C` : 'V-CUS CLOSED (P0–P8)', isBleed ? th.bleed : th.idleStroke, state, th, pIdx, 13, isBleed),
        makePillMarkup('st_comp_suc', sucPillX, sucPillY, `${s.tCompSucC.toFixed(1)} °C · ${s.pexh.toFixed(1)} bar`, isColdEndActive ? `${s.hpFlow.toFixed(0)} kg/s Dry CO₂` : `${s.hpFlow.toFixed(0)} kg/s Direct CO₂`, cCold, state, th, pIdx, 14, true),
        makePillMarkup('st_comp_dis', L.compDropX, 540, `${s.compExitTempC.toFixed(1)} °C · 80.0 bar`, `${s.hpFlow.toFixed(0)} kg/s Comp. Out`, cCompD, state, th, pIdx, 15, true),
        makePillMarkup('st_80bar',    Math.round((L.p2UpX + L.compDropX) / 2), hrsGapY, '15.0 °C · 80.0 bar', `${s.hpFlow.toFixed(0)} kg/s Liq. (${s.qCoolerLiquefyMW.toFixed(0)} MW)`, th.dense, state, th, pIdx, 16, true),
        makePillMarkup('st_hp_cold',  464, L.hpLaneY, `${s.tPumpOutC.toFixed(1)} °C · ${s.pMax.toFixed(0)} bar`, `${s.hpFlow.toFixed(0)} kg/s HP CO₂`, cDense, state, th, pIdx, 17, true),
        makePillMarkup('st_pump_ic',  Math.round((L.p3DropX + L.p3RetX) / 2), hrsGapY, isPass3 ? `Pump IC: ${s.qPumpICTotalMW.toFixed(1)} MW` : 'Pump IC: 0.0 MW', isPass3 ? `${s.activePumpICCount} Active IC${s.activePumpICCount > 1 ? 's' : ''}` : 'Idle (0P)', isPass3 ? th.dense : th.idleStroke, state, th, pIdx, null, isPass3),
        makePillMarkup('st_shaft',    (B.eq_turb.right + B.eq_comp.left) / 2, L.shaftY + 28, isP0Mode ? 'Motoring Shaft' : 'Common Shaft', `W_c: ${s.compMW.toFixed(1)} MW`, th.shaft, state, th, pIdx, null, true),
        makePillMarkup('st_qint',     L.compHeatMidX, Math.round((B.eq_comp.cy + L.compHeatPortY) / 2), `Comp Q: ${s.compQRejTotalMW.toFixed(1)} MW`, '→ Recup. Int.', th.heat, state, th, pIdx, null, true)
      ];

      if (isAsu) {
        const asuGap = B.eq_recup.top - B.eq_asu.bot;
        const qAsuCy = Math.round((B.eq_asu.bot + B.eq_recup.top) / 2);
        const qAsuCx = asuGap >= 40 ? B.eq_asu.cx : (B.eq_asu.cx + 92);
        pills.push(makePillMarkup('st_qasu', qAsuCx, qAsuCy, `Q_ASU: ${qLiveStr} MWth`, 'ASU Heat Integration', th.heat, state, th, pIdx, null, true));
      }

      const pillsMarkup = pills.join('');
      if (pillsMarkup !== lastPillsMarkup) {
        lastPillsMarkup = pillsMarkup;
        qEl('pillsLayer').innerHTML = pillsMarkup;
      }

      // 6. Update Selection Rings
      LABEL_CATALOG.forEach(item => {
        const el = qEl(`sel_${item.id}`);
        if (el) el.setAttribute('opacity', (state.adminMode && state.selectedId === item.id) ? '1' : '0');
      });
    }

    return {
      applyGeometry,
      renderFrame,
      getBoxMap: () => lastBoxMap,
      getSvgElement: () => svgRoot
    };
  }

  global.ALLAM_HMB08 = {
    ENGINE_VERSION: '2026.12.19d',
    WIDTH: W,
    HEIGHT: H,
    THEMES,
    DEFAULT_Q_ASU_MW,
    DEFAULT_BOXES,
    LABEL_CATALOG,
    DEFAULT_LABELS,
    SUBTITLE_PAIRS,
    fmtQ,
    getRegimeStory,
    getInterpolatedState,
    tempToColor,
    createRenderer
  };
})(window);