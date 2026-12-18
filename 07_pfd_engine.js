/**
 * Allam Cycle Suite — Studio 07 Planar PFD (+ Diffuser & 3-Pass HRS), 2x2 Matrix & Recuperator CV Engine
 * Exclusive ASU / Compressor thermal integration -> Recuperator; 3-Pass External HRS (N184, N191, Pump IC).
 * 100% CO2 lumped basis · Per-box sizing & Q_ASU display · Zero-crossing planar routing.
 */
(function (global) {
  'use strict';

  const THEMES = {
    web: {
      name: 'Web Academic', bg: '#ffffff', text: '#0f172a', sub: '#475569', muted: '#94a3b8',
      hot: '#dc2626', warm: '#d97706', diffuser: '#7c3aed', cold: '#0284c7', dense: '#0f766e',
      fuel: '#b45309', o2: '#0d9488', heat: '#ea580c', bleed: '#be123c', shaft: '#334155',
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

  // Every editable equipment box, sub-zone, HRS pass, and stream pill in Studio 07
  // Note: eq_cooler ID is preserved for Water Separator so saved 07_pfd_config.js boxSizes stay valid.
  const LABEL_CATALOG = [
    { id: 'eq_comb',       group: 'Equipment Boxes',      label: 'Combustor Title',               def: 'Oxy-Fuel Combustor' },
    { id: 'eq_comb_sub',   group: 'Equipment Boxes',      label: 'Combustor Subtitle',            def: '100% CO₂ Lumped Basis', isSub: true },
    { id: 'eq_turb',       group: 'Equipment Boxes',      label: 'Turbine Title',                 def: '6-Stage sCO₂ Turbine' },
    { id: 'eq_diff',       group: 'Equipment Boxes',      label: 'Diffuser Title',                def: 'Diffuser' },
    { id: 'eq_diff_sub',   group: 'Equipment Boxes',      label: 'Diffuser Subtitle',             def: 'Static P/T Recovery', isSub: true },
    { id: 'eq_gen',        group: 'Equipment Boxes',      label: 'Generator Title',               def: 'Generator (η=98%)' },
    { id: 'eq_recup',      group: 'Recuperator Zones',    label: 'Recuperator Title',             def: 'Multi-Stream Recuperator' },
    { id: 'rz_hot',        group: 'Recuperator Zones',    label: 'Zone 1 (Hot Exhaust)',          def: 'Hot Exhaust Pass (LP CO₂)' },
    { id: 'rz_cold',       group: 'Recuperator Zones',    label: 'Zone 2 (HP Recycle)',           def: 'HP Recycle & Diluent Pass' },
    { id: 'rz_cool',       group: 'Recuperator Zones',    label: 'Zone 3 (Coolant / Heat)',       def: 'Blade Coolant + ASU/Comp Heat' },
    { id: 'eq_cooler',     group: 'Equipment Boxes',      label: 'Water Separator (Knockout)',    def: 'Water Separator' },
    { id: 'eq_cooler_sub', group: 'Equipment Boxes',      label: 'Separator Subtitle',            def: 'H₂O Knockout · Dry CO₂', isSub: true },
    { id: 'eq_comp',       group: 'Equipment Boxes',      label: 'Main CO₂ Compressor',           def: 'Main CO₂ Compressor' },
    { id: 'eq_pump',       group: 'Equipment Boxes',      label: '3-Stage sCO₂ Pump',             def: '3-Stage sCO₂ Pump' },
    { id: 'eq_hrs',        group: 'Heat Rejection (HRS)', label: 'HRS Manifold Title',            def: 'External Heat Rejection System (HRS) — 3-Pass Manifold' },
    { id: 'hrs_p1',        group: 'Heat Rejection (HRS)', label: 'HRS Pass 1 (Pre-Cool N184)',    def: 'Pass 1 · Pre-Comp / H₂O' },
    { id: 'hrs_p2',        group: 'Heat Rejection (HRS)', label: 'HRS Pass 2 (80-bar Liq. N191)', def: 'Pass 2 · 80-bar Liquefaction' },
    { id: 'hrs_p3',        group: 'Heat Rejection (HRS)', label: 'HRS Pass 3 (Pump IC)',          def: 'Pass 3 · Pump Intercooling' },
    { id: 'eq_hrs_sink',   group: 'Heat Rejection (HRS)', label: 'External Heat Sink Header',     def: 'External Heat Sink' },
    { id: 'eq_fuel',       group: 'Utilities & Feeds',    label: 'Fuel Supply / Comp.',           def: 'CH₄ Fuel Compressor' },
    { id: 'eq_lox',        group: 'Utilities & Feeds',    label: 'Stored LOX / Backup O₂',        def: 'Stored LOX / Backup O₂' },
    { id: 'eq_preheat',    group: 'Utilities & Feeds',    label: 'External Preheat Boiler',       def: 'External Preheat Source' },
    { id: 'eq_asu',        group: 'Utilities & Feeds',    label: 'Integrated ASU Block',          def: 'Integrated ASU + Heat Recovery' },
    { id: 'eq_bleed',      group: 'Utilities & Feeds',    label: 'Loop Mass Bleed (V-CUS)',       def: 'CO₂ Loop Bleed (V-CUS)' },
    { id: 'st_tit',        group: 'Stream Labels',        label: 'Stream 1: Turbine Inlet',       def: '' },
    { id: 'st_s6',         group: 'Stream Labels',        label: 'Stream 2: S6 Exit',             def: '' },
    { id: 'st_exh',        group: 'Stream Labels',        label: 'Stream 3: Diffuser Exit',       def: '' },
    { id: 'st_qasu',       group: 'Stream Labels',        label: 'Stream 4: ASU Heat (Q_ASU)',    def: '' },
    { id: 'st_80bar',      group: 'Stream Labels',        label: 'Stream 5: 80 bar Suction',      def: '' },
    { id: 'st_hp_cold',    group: 'Stream Labels',        label: 'Stream 6: Pump Discharge',      def: '' },
    { id: 'st_dil',        group: 'Stream Labels',        label: 'Stream 7: Diluent CO₂',         def: '' },
    { id: 'st_blade',      group: 'Stream Labels',        label: 'Stream 8: Blade Coolant',       def: '' },
    { id: 'st_qint',       group: 'Stream Labels',        label: 'Stream 9: Comp Heat (Q_rej)',   def: '' },
    { id: 'st_bleed',      group: 'Stream Labels',        label: 'Stream 10: Bleed Flow',         def: '' },
    { id: 'st_hrs_p1',     group: 'Stream Labels',        label: 'Stream 11: HRS Pass 1 (N184)',  def: '' },
    { id: 'st_pump_ic',    group: 'Stream Labels',        label: 'Stream 12: Pump IC Loop',       def: '' }
  ];

  // Center-locked base geometry for every equipment box on the 1240 x 796 canvas
  const DEFAULT_BOXES = {
    eq_comb:     { cx: 267.5, cy: 212, w: 145, h: 100 },
    eq_turb:     { cx: 501,   cy: 210, w: 166, h: 112 },
    eq_diff:     { cx: 697.5, cy: 210, w: 95,  h: 76  },
    eq_gen:      { cx: 500,   cy: 91,  w: 132, h: 46  },
    eq_recup:    { cx: 962.5, cy: 274, w: 205, h: 240 },
    eq_cooler:   { cx: 970,   cy: 534, w: 156, h: 72  },
    eq_comp:     { cx: 718.5, cy: 534, w: 167, h: 72  },
    eq_pump:     { cx: 462.5, cy: 534, w: 165, h: 72  },
    eq_hrs:      { cx: 715,   cy: 682, w: 670, h: 96  },
    eq_hrs_sink: { cx: 1152,  cy: 682, w: 138, h: 68  },
    eq_fuel:     { cx: 81.5,  cy: 148, w: 127, h: 56  },
    eq_lox:      { cx: 81.5,  cy: 214, w: 127, h: 56  },
    eq_preheat:  { cx: 81.5,  cy: 280, w: 127, h: 56  },
    eq_asu:      { cx: 962.5, cy: 52,  w: 220, h: 72  },
    eq_bleed:    { cx: 1160,  cy: 534, w: 124, h: 68  }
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

  function getLbl(state, id, autoText) {
    const ov = state.labels && state.labels[id];
    if (ov !== undefined && ov !== '') return ov;
    return autoText !== undefined ? autoText : (DEFAULT_LABELS[id] || '');
  }

  function getSizeOverride(state, id) {
    const map = (state && state.boxSizes && typeof state.boxSizes === 'object') ? state.boxSizes : {};
    const c = map[id];
    if (!c || typeof c !== 'object') return { w: null, h: null, fsMul: 1 };
    const maxW = id === 'eq_hrs' ? 820 : 420;
    const w = (c.w !== null && c.w !== undefined && c.w !== '') ? clampNum(Number(c.w), 60, maxW) : null;
    const h = (c.h !== null && c.h !== undefined && c.h !== '') ? clampNum(Number(c.h), 18, 340) : null;
    const fPct = (c.fontScale !== null && c.fontScale !== undefined && c.fontScale !== '') ? clampNum(Number(c.fontScale), 65, 155) : null;
    return { w, h, fsMul: fPct ? (fPct / 100) : 1 };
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
      fsMul: ov.fsMul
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

  function drawPill(id, state, exportMode, cx, cy, line1, line2, strokeCol, th, boxMap, gFs = 1, mono = true) {
    if (!state.vis.telemetryPills && !line1) return '';
    const ov = getSizeOverride(state, id);
    const fs = gFs * th.fontBump * ov.fsMul;
    const f1 = 9.0 * fs, f2 = 8.2 * fs;
    const autoW = Math.round(Math.max(84, Math.max((line1 || '').length, (line2 || '').length) * (6.1 * fs) + 15));
    const autoH = Math.round(line2 ? Math.max(27, f1 + f2 + 10) : Math.max(18, f1 + 9));
    const w = ov.w || autoW;
    const h = ov.h || autoH;
    const x = cx - w / 2, y = cy - h / 2;
    if (boxMap) boxMap[id] = { x, y, w: Math.round(w), h: Math.round(h), autoW, autoH };
    const sans = "'Inter', system-ui, sans-serif", mf = "'JetBrains Mono', monospace";
    const y1 = line2 ? (y + h * 0.42) : (y + h * 0.5 + f1 * 0.34);
    const y2 = y + h * 0.80;
    const body = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="5" fill="${th.pillBg}" fill-opacity="0.96" stroke="${strokeCol}" stroke-width="1.2"/>` +
      `<text x="${f(cx)}" y="${f(y1)}" text-anchor="middle" font-family="${mono ? mf : sans}" font-size="${f(f1)}" font-weight="700" fill="${strokeCol}">${esc(line1)}</text>` +
      (line2 ? `<text x="${f(cx)}" y="${f(y2)}" text-anchor="middle" font-family="${mf}" font-size="${f(f2)}" font-weight="500" fill="${th.sub}">${esc(line2)}</text>` : '');
    return editableWrap(id, state, exportMode, x, y, w, h, body, 6);
  }

  // =========================================================================
  // 1. FULL ZERO-CROSSING PLANAR PFD (+ DIFFUSER, SEPARATOR & 3-PASS HRS)
  // =========================================================================
  function buildPlanarPFD(d, state, { exportMode = false, compact = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, sw = th.strokeW, vis = state.vis || {};
    const showHrs = vis.heatRejection !== false;
    const gFs = (typeof state.fontScale === 'number' ? state.fontScale : 100) / 100;
    const rBox = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1240;
    const H = showHrs ? (compact ? 744 : 796) : 692;
    const isP0 = d.p === 0, isP10 = d.p === 10, isFired = d.p >= 1, isBleed = d.extraction > 0.01, isPump = d.pumpMW > 0.01;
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

    // Resolve the 3 internal Recuperator sub-zones relative to eq_recup's current dimensions
    const rec = B.eq_recup;
    const zGap = 8, zHdr = 32;
    const zAvailH = Math.max(108, rec.h - zHdr - 12);
    const zAutoW = Math.max(100, Math.round(rec.w - 24));
    const zAutoH1 = Math.round((zAvailH - zGap * 2) * 0.31);
    const zAutoH2 = Math.round((zAvailH - zGap * 2) * 0.31);
    const zAutoH3 = Math.max(36, Math.round(zAvailH - zGap * 2 - zAutoH1 - zAutoH2));

    const resolveZone = (id, autoH, yStart) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || zAutoW;
      const h = ov.h || autoH;
      const x = rec.cx - w / 2;
      const z = { id, x, y: yStart, w, h, cx: rec.cx, cy: yStart + h / 2, autoW: zAutoW, autoH, fsMul: ov.fsMul };
      boxMap[id] = { x: z.x, y: z.y, w: Math.round(z.w), h: Math.round(z.h), autoW: zAutoW, autoH };
      return z;
    };
    const rzHot = resolveZone('rz_hot', zAutoH1, rec.top + zHdr);
    const rzCold = resolveZone('rz_cold', zAutoH2, rzHot.y + rzHot.h + zGap);
    const rzCool = resolveZone('rz_cool', zAutoH3, rzCold.y + rzCold.h + zGap);

    // Resolve the 3 horizontal HRS sub-passes inside eq_hrs (Left=Pass3, Center=Pass2, Right=Pass1)
    const hrsBox = B.eq_hrs, hrsSink = B.eq_hrs_sink;
    const hrsPadX = 12, hrsGapX = 12, hrsHdrH = 26;
    const hrsInnerW = Math.max(320, hrsBox.w - hrsPadX * 2 - hrsGapX * 2);
    const p3AutoW = Math.round(hrsInnerW * 0.275);
    const p2AutoW = Math.round(hrsInnerW * 0.395);
    const p1AutoW = Math.max(120, hrsInnerW - p3AutoW - p2AutoW);
    const passAutoH = Math.max(44, Math.round(hrsBox.h - hrsHdrH - 10));
    const passBaseY = hrsBox.top + hrsHdrH;

    const resolveHrsPass = (id, autoX, autoW) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || autoW;
      const h = ov.h || passAutoH;
      const cx = autoX + autoW / 2;
      const x = cx - w / 2;
      const y = passBaseY + (passAutoH - h) / 2;
      const pObj = { id, x, y, w, h, cx, cy: y + h / 2, top: y, bot: y + h, autoW, autoH: passAutoH, fsMul: ov.fsMul };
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

    // Subtle regime banner at top-left
    if (!compact) {
      const tag = d.p === 0 ? 'P0 · Zero-Fuel Motoring (η_is = 0)' : (d.p === 1 ? 'P1 · FSNL Ignition' : (d.p === 9 ? 'P9 · Base Load (ASU Decoupled)' : (d.p === 10 ? 'P10 · Design Point (ASU Integrated)' : `P${d.p} · Part-Load Ramp (${d.cond})`)));
      out.push(`<rect x="18" y="14" width="380" height="32" rx="7" fill="#f8fafc" stroke="${isP10 ? th.cold : (d.p === 9 ? th.warm : th.boxStroke)}" stroke-width="1.3"/>`);
      out.push(`<text x="30" y="34" font-family="${sans}" font-size="${f(11.5 * th.fontBump * gFs)}" font-weight="800" fill="${th.text}">${esc(tag)}</text>`);
      const qAsuSummary = isP10 ? ` · Q_ASU: ${qAsuStr}` : '';
      out.push(`<text x="410" y="34" font-family="${mono}" font-size="${f(9.4 * th.fontBump * gFs)}" font-weight="600" fill="${th.sub}">W_elec: ${d.grossMW.toFixed(1)} MW · Eff: ${d.eff === null ? 'N/A' : d.eff.toFixed(1) + '%'} · Q_HRS: ${hrs.hrsTot.toFixed(1)} MWth${qAsuSummary}</text>`);
    }

    // ---- DYNAMICALLY ANCHORED PIPES (ZERO CROSSINGS) ----
    const pipe = (pathD, col, mEnd, dash = '', wMul = 1) =>
      `<path d="${pathD}" fill="none" stroke="${col}" stroke-width="${f(sw * wMul)}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${mEnd ? ` marker-end="url(#${mEnd})"` : ''}/>`;

    const comb = B.eq_comb, turb = B.eq_turb, diff = B.eq_diff, gen = B.eq_gen;
    const sep = B.eq_cooler, comp = B.eq_comp, pump = B.eq_pump;
    const fuel = B.eq_fuel, lox = B.eq_lox, preheat = B.eq_preheat, asu = B.eq_asu, bleed = B.eq_bleed;

    // 1. Top Gas Spine: Combustor -> Turbine -> Diffuser -> Recuperator
    out.push(pipe(`M ${f(comb.right)} ${f(turb.cy)} L ${f(turb.left - 2)} ${f(turb.cy)}`, isFired ? th.hot : th.warm, 'aHot', '', 1.25));
    out.push(pipe(`M ${f(turb.right)} ${f(turb.cy)} L ${f(diff.left - 2)} ${f(turb.cy)}`, th.diffuser, 'aDiff', '', 1.2));
    out.push(pipe(`M ${f(diff.right)} ${f(turb.cy)} L ${f(rec.left - 2)} ${f(turb.cy)}`, isFired ? th.warm : th.cold, 'aWarm', '', 1.2));

    // 2. Generator shaft: Turbine top -> Generator bottom
    const shaftY1 = Math.max(gen.bot, turb.top);
    out.push(`<line x1="${f(turb.cx)}" y1="${f(shaftY1)}" x2="${f(gen.cx)}" y2="${f(gen.bot)}" stroke="${th.shaft}" stroke-width="4.5"/><line x1="${f(turb.cx)}" y1="${f(shaftY1)}" x2="${f(gen.cx)}" y2="${f(gen.bot)}" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="4 3"/>`);

    // 3. Feeds into Combustor (Left): Fuel, LOX, External Preheat
    const feedMidX = Math.round((Math.max(fuel.right, lox.right, preheat.right) + comb.left) / 2);
    out.push(pipe(`M ${f(fuel.right)} ${f(fuel.cy)} L ${feedMidX} ${f(fuel.cy)} L ${feedMidX} ${f(comb.top + comb.h * 0.22)} L ${f(comb.left - 2)} ${f(comb.top + comb.h * 0.22)}`, isFired ? th.fuel : th.idleStroke, isFired ? 'aFuel' : 'aIdle', isFired ? '' : '5 3'));
    out.push(pipe(`M ${f(lox.right)} ${f(lox.cy)} L ${f(comb.left - 2)} ${f(lox.cy)}`, (isFired && !isP10) ? th.o2 : th.idleStroke, (isFired && !isP10) ? 'aO2' : 'aIdle', (isFired && !isP10) ? '' : '5 3'));
    out.push(pipe(`M ${f(preheat.right)} ${f(preheat.cy)} L ${feedMidX} ${f(preheat.cy)} L ${feedMidX} ${f(comb.bot - comb.h * 0.20)} L ${f(comb.left - 2)} ${f(comb.bot - comb.h * 0.20)}`, isP0 ? th.heat : th.idleStroke, isP0 ? 'aHeat' : 'aIdle', isP0 ? '' : '5 3'));

    // 4. Integrated ASU -> Online O2 along top lane to Combustor top + Thermal Integration (Q_ASU) down to Recuperator top
    const o2LaneY = Math.max(48, Math.min(asu.cy, gen.top - 14));
    out.push(pipe(`M ${f(asu.left)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(comb.top - 2)}`, isP10 ? th.o2 : th.idleStroke, isP10 ? 'aO2' : 'aIdle', isP10 ? '' : '6 4'));

    // Corridor lanes dynamically computed so pipes never overlap boxes
    const lane1Y = Math.max(Math.round(turb.bot + 30), 298);
    const lane2Y = Math.max(lane1Y + 36, 336);
    const lane3Y = Math.max(lane2Y + 52, Math.round(rec.bot + 2));
    const qIntY = Math.max(lane3Y + 46, Math.round((rec.bot + comp.top) / 2));

    if (vis.thermalInt !== false) {
      // Vertical Q_ASU dashed arrow: ASU bottom -> Recuperator top
      out.push(pipe(`M ${f(asu.cx)} ${f(asu.bot)} L ${f(rec.cx)} ${f(rec.top - 2)}`, isP10 ? th.heat : th.idleStroke, isP10 ? 'aHeat' : 'aIdle', '5 3', 1.2));
      // Main CO2 Compressor intercooler thermal integration -> Recuperator bottom-left (STRICTLY NOT IN HRS)
      const recHeatX = Math.round(rec.left + rec.w * 0.22);
      out.push(pipe(`M ${f(comp.cx)} ${f(comp.top)} L ${f(comp.cx)} ${qIntY} L ${recHeatX} ${qIntY} L ${recHeatX} ${f(rec.bot + 2)}`, th.heat, 'aHeat', '5 3', 1.0));
    }

    // 5. Recuperator Bottom-Right -> Water Separator
    const recCoolerX = Math.max(rec.left + rec.w * 0.52, Math.min(rec.right - 16, sep.cx));
    out.push(pipe(`M ${f(recCoolerX)} ${f(rec.bot)} L ${f(recCoolerX)} ${f(sep.top - 2)}`, th.cold, 'aCold', '', 1.15));

    // 6. Loop Mass Bleed (V-CUS): Water Separator Right -> Bleed Export
    out.push(pipe(`M ${f(sep.right)} ${f(sep.cy)} L ${f(bleed.left - 2)} ${f(bleed.cy)}`, isBleed ? th.bleed : th.idleStroke, isBleed ? 'aBleed' : 'aIdle', isBleed ? '' : '5 3'));

    // 7. Bottom Cold-End Routing: Through 3-Pass HRS Manifold (Zero Crossings) OR Direct Spine if HRS Hidden
    let sepDropX = sep.cx, p1UpX = 848, compDropX = comp.cx, p2UpX = 590, p3DropX = pump.cx - 22, p3RetX = pump.cx + 22;
    if (showHrs) {
      // Pass 1 (Right): Separator bottom -> HRS Pass 1 -> Main CO2 Compressor suction (right)
      sepDropX = clampRange(sep.cx, hrsP1.x + 22, hrsP1.x + hrsP1.w - 18);
      p1UpX = clampRange(Math.round((comp.right + sep.left) / 2), hrsP1.x + 14, sepDropX - 28);
      out.push(pipe(`M ${f(sepDropX)} ${f(sep.bot)} L ${f(sepDropX)} ${f(hrsP1.top - 2)}`, th.cold, 'aCold', '', 1.15));
      out.push(pipe(`M ${f(p1UpX)} ${f(hrsP1.top)} L ${f(p1UpX)} ${f(comp.cy)} L ${f(comp.right + 2)} ${f(comp.cy)}`, th.cold, 'aCold', '', 1.15));

      // Pass 2 (Center): Main CO2 Compressor discharge (bottom) -> HRS Pass 2 (80-bar Liquefaction N191) -> Pump suction (right)
      compDropX = clampRange(comp.cx, hrsP2.x + 34, hrsP2.x + hrsP2.w - 18);
      p2UpX = clampRange(Math.round((pump.right + comp.left) / 2), hrsP2.x + 14, Math.min(comp.left - 12, compDropX - 30));
      out.push(pipe(`M ${f(compDropX)} ${f(comp.bot)} L ${f(compDropX)} ${f(hrsP2.top - 2)}`, th.warm, 'aWarm', '', 1.18));
      out.push(pipe(`M ${f(p2UpX)} ${f(hrsP2.top)} L ${f(p2UpX)} ${f(pump.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.22));

      // Pass 3 (Left): sCO2 Pump Intercooling loop (Pump bottom <-> HRS Pass 3)
      p3DropX = clampRange(pump.cx - 22, hrsP3.x + 16, hrsP3.x + hrsP3.w - 38);
      p3RetX = clampRange(pump.cx + 22, p3DropX + 26, hrsP3.x + hrsP3.w - 16);
      out.push(pipe(`M ${f(p3DropX)} ${f(pump.bot)} L ${f(p3DropX)} ${f(hrsP3.top - 2)}`, isPass3Active ? th.dense : th.idleStroke, isPass3Active ? 'aDense' : 'aIdle', isPass3Active ? '' : '4 3', 1.05));
      out.push(pipe(`M ${f(p3RetX)} ${f(hrsP3.top)} L ${f(p3RetX)} ${f(pump.bot + 2)}`, isPass3Active ? th.cold : th.idleStroke, isPass3Active ? 'aCold' : 'aIdle', isPass3Active ? '' : '4 3', 1.05));

      // Total HRS Heat Sink Header arrow: HRS Right -> External Heat Sink
      out.push(pipe(`M ${f(hrsBox.right)} ${f(hrsBox.cy)} L ${f(hrsSink.left - 2)} ${f(hrsSink.cy)}`, th.hrs, 'aHrs', '', 1.35));
    } else {
      // Fallback clean spine when Heat Rejection System layer is toggled OFF
      out.push(pipe(`M ${f(sep.left)} ${f(sep.cy)} L ${f(comp.right + 2)} ${f(comp.cy)}`, th.cold, 'aCold', '', 1.15));
      out.push(pipe(`M ${f(comp.left)} ${f(comp.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.2));
    }

    // 8. Pump Discharge -> Corridor Lane 3 -> Recuperator Cold Inlet
    const hpTurnX = Math.min(210, Math.round(comb.left + 12));
    const recColdInY = Math.min(rec.bot - 18, Math.max(lane2Y + 26, Math.round(rec.top + rec.h * 0.88)));
    out.push(pipe(`M ${f(pump.left)} ${f(pump.cy)} L ${hpTurnX} ${f(pump.cy)} L ${hpTurnX} ${lane3Y} L ${f(rec.left - 40)} ${lane3Y} L ${f(rec.left - 40)} ${recColdInY} L ${f(rec.left - 2)} ${recColdInY}`, isPump ? th.dense : th.cold, isPump ? 'aDense' : 'aCold', '', 1.2));

    // 9. Diluent CO2 (Corridor Lane 2): Recuperator -> Combustor bottom
    out.push(pipe(`M ${f(rec.left)} ${lane2Y} L ${f(comb.cx)} ${lane2Y} L ${f(comb.cx)} ${f(comb.bot + 2)}`, th.warm, 'aWarm', '', 1.15));

    // 10. 400 °C Turbine Blade Coolant (Corridor Lane 1): Recuperator -> Turbine bottom
    out.push(pipe(`M ${f(rec.left)} ${lane1Y} L ${f(turb.cx)} ${lane1Y} L ${f(turb.cx)} ${f(turb.bot + 2)}`, th.cold, 'aCold', '5 3', 1.0));

    // ---- EQUIPMENT BOXES (ALL CLICK-TO-EDIT + INDIVIDUALLY RESIZABLE) ----
    const drawBox = (id, box, titleTxt, subTxt, fill, stroke, tCol, active = true) => {
      const fCol = active ? fill : th.idleFill, sCol = active ? stroke : th.idleStroke, txtC = active ? tCol : th.idleText;
      const fsT = 11 * th.fontBump * gFs * box.fsMul;
      const fsS = 9.0 * th.fontBump * gFs * box.fsMul;
      const body = `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(box.h)}" rx="${f(rBox)}" fill="${fCol}" stroke="${sCol}" stroke-width="${f(active ? sw : 1.4)}"${active ? '' : ' stroke-dasharray="5 3"'}/>` +
        `<text x="${f(box.cx)}" y="${f(box.y + (subTxt ? box.h * 0.43 : box.h * 0.54))}" text-anchor="middle" font-family="${sans}" font-size="${f(fsT)}" font-weight="700" fill="${txtC}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(box.cx)}" y="${f(box.y + box.h * 0.72)}" text-anchor="middle" font-family="${mono}" font-size="${f(fsS)}" font-weight="500" fill="${active ? th.sub : th.idleText}">${esc(subTxt)}</text>` : '');
      return editableWrap(id, state, exportMode, box.x, box.y, box.w, box.h, body, rBox + 2);
    };

    // Combustor
    out.push(drawBox('eq_comb', comb, getLbl(state, 'eq_comb'), getLbl(state, 'eq_comb_sub'), isFired ? '#fef2f2' : '#f8fafc', isFired ? th.hot : th.boxStroke, th.text, true));

    // 6-Stage sCO2 Turbine (Expanding Trapezoid scaled cleanly to turb.w & turb.h)
    const tInset = Math.round(turb.h * 0.20);
    const tFs = 11 * th.fontBump * gFs * turb.fsMul, tSubFs = 9.2 * th.fontBump * gFs * turb.fsMul;
    out.push(editableWrap('eq_turb', state, exportMode, turb.x, turb.y, turb.w, turb.h,
      `<polygon points="${f(turb.left)},${f(turb.top + tInset)} ${f(turb.right)},${f(turb.top)} ${f(turb.right)},${f(turb.bot)} ${f(turb.left)},${f(turb.bot - tInset)}" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(turb.cx)}" y="${f(turb.cy - 5)}" text-anchor="middle" font-family="${sans}" font-size="${f(tFs)}" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_turb'))}</text>` +
      `<text x="${f(turb.cx)}" y="${f(turb.cy + 14)}" text-anchor="middle" font-family="${mono}" font-size="${f(tSubFs)}" font-weight="600" fill="${th.sub}">${esc(`η_is=${d.turbineStages[0].eta.toFixed(2)} · ΣW=${d.turbMechMW.toFixed(1)} MW`)}</text>`
    ));

    // Diffuser (Diverging Recovery Duct scaled to diff.w & diff.h)
    const dInset = Math.round(diff.h * 0.16);
    const dFs = 10.5 * th.fontBump * gFs * diff.fsMul, dSubFs = 8.5 * th.fontBump * gFs * diff.fsMul;
    out.push(editableWrap('eq_diff', state, exportMode, diff.x, diff.y, diff.w, diff.h,
      `<polygon points="${f(diff.left)},${f(diff.top + dInset)} ${f(diff.right)},${f(diff.top)} ${f(diff.right)},${f(diff.bot)} ${f(diff.left)},${f(diff.bot - dInset)}" fill="#f5f3ff" stroke="${th.diffuser}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(diff.cx)}" y="${f(diff.cy - 4)}" text-anchor="middle" font-family="${sans}" font-size="${f(dFs)}" font-weight="800" fill="${th.diffuser}">${esc(getLbl(state, 'eq_diff'))}</text>` +
      `<text x="${f(diff.cx)}" y="${f(diff.cy + 12)}" text-anchor="middle" font-family="${mono}" font-size="${f(dSubFs)}" fill="${th.sub}">${esc(getLbl(state, 'eq_diff_sub'))}</text>`
    ));

    // Generator
    out.push(drawBox('eq_gen', gen, getLbl(state, 'eq_gen'), `${d.grossMW.toFixed(1)} MW Elec.`, '#eff6ff', th.cold, th.text, true));

    // Multi-Stream Recuperator + 3 Editable & Resizable Sub-Zones
    const recFs = 11 * th.fontBump * gFs * rec.fsMul;
    out.push(editableWrap('eq_recup', state, exportMode, rec.x, rec.y, rec.w, rec.h,
      `<rect x="${f(rec.x)}" y="${f(rec.y)}" width="${f(rec.w)}" height="${f(rec.h)}" rx="${f(Math.min(14, rBox + 2))}" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(rec.cx)}" y="${f(rec.top + 21)}" text-anchor="middle" font-family="${sans}" font-size="${f(recFs)}" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup'))}</text>`
    , rBox + 3));

    const drawZone = (z, titleTxt, subTxt, fill, stroke, dash = '') => {
      const zFs = 9.5 * th.fontBump * gFs * z.fsMul, zSubFs = 8.6 * th.fontBump * gFs * z.fsMul;
      return editableWrap(z.id, state, exportMode, z.x, z.y, z.w, z.h,
        `<rect x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` +
        `<text x="${f(z.cx)}" y="${f(z.y + z.h * 0.42)}" text-anchor="middle" font-family="${sans}" font-size="${f(zFs)}" font-weight="700" fill="${th.text}">${esc(titleTxt)}</text>` +
        `<text x="${f(z.cx)}" y="${f(z.y + z.h * 0.74)}" text-anchor="middle" font-family="${mono}" font-size="${f(zSubFs)}" fill="${th.sub}">${esc(subTxt)}</text>`
      );
    };
    out.push(drawZone(rzHot, getLbl(state, 'rz_hot'), `In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar`, th.zoneHot, th.warm));
    out.push(drawZone(rzCold, getLbl(state, 'rz_cold'), `T_dil Out: ${d.tDil.toFixed(1)} °C`, th.zoneCold, th.cold));
    out.push(drawZone(rzCool, getLbl(state, 'rz_cool'), isP10 ? `Coolant ${d.tCoolSupply.toFixed(0)} °C · Q_ASU ${qAsuStr} MWth` : `Coolant ${d.tCoolSupply.toFixed(0)} °C · Comp Q_rej`, th.zoneInt, th.heat, '4 2'));

    // Water Separator (eq_cooler ID preserved), Main CO2 Compressor, 3-Stage sCO2 Pump
    out.push(drawBox('eq_cooler', sep, getLbl(state, 'eq_cooler'), getLbl(state, 'eq_cooler_sub'), '#f0f9ff', th.cold, th.text, true));
    out.push(drawBox('eq_comp', comp, getLbl(state, 'eq_comp'), `${d.activeCompStages} Stg · ${d.compMW.toFixed(1)} MW (Q ${d.compQRejTotalMW.toFixed(1)})`, '#eef2ff', th.boxStroke, th.text, true));
    out.push(drawBox('eq_pump', pump, getLbl(state, 'eq_pump'), isPump ? `${d.activePumpStages} Stg · ${d.pumpMW.toFixed(1)} MW` : 'IDLE (P_in < 80 bar)', '#f0fdfa', th.dense, th.text, isPump));

    // Horizontal 3-Pass External Heat Rejection System (HRS) Manifold + External Heat Sink Header
    if (showHrs) {
      const hrsFs = 10.6 * th.fontBump * gFs * hrsBox.fsMul;
      out.push(editableWrap('eq_hrs', state, exportMode, hrsBox.x, hrsBox.y, hrsBox.w, hrsBox.h,
        `<rect x="${f(hrsBox.x)}" y="${f(hrsBox.y)}" width="${f(hrsBox.w)}" height="${f(hrsBox.h)}" rx="${f(Math.min(12, rBox + 2))}" fill="${th.hrsFill}" stroke="${th.hrs}" stroke-width="${f(sw)}"/>` +
        `<text x="${f(hrsBox.cx)}" y="${f(hrsBox.top + 18)}" text-anchor="middle" font-family="${sans}" font-size="${f(hrsFs)}" font-weight="800" fill="${th.hrs}">${esc(getLbl(state, 'eq_hrs'))}</text>`
      , rBox + 3));

      const drawHrsPass = (pObj, titleTxt, subTxt, active, strokeCol, fillCol) => {
        const pFs = 9.4 * th.fontBump * gFs * pObj.fsMul;
        const pSubFs = 8.6 * th.fontBump * gFs * pObj.fsMul;
        const fC = active ? fillCol : th.idleFill;
        const sC = active ? strokeCol : th.idleStroke;
        const tC = active ? th.text : th.idleText;
        const subC = active ? strokeCol : th.idleText;
        return editableWrap(pObj.id, state, exportMode, pObj.x, pObj.y, pObj.w, pObj.h,
          `<rect x="${f(pObj.x)}" y="${f(pObj.y)}" width="${f(pObj.w)}" height="${f(pObj.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fC}" stroke="${sC}" stroke-width="${active ? '1.4' : '1.1'}"${active ? '' : ' stroke-dasharray="4 3"'}/>` +
          `<text x="${f(pObj.cx)}" y="${f(pObj.y + pObj.h * 0.41)}" text-anchor="middle" font-family="${sans}" font-size="${f(pFs)}" font-weight="700" fill="${tC}">${esc(titleTxt)}</text>` +
          `<text x="${f(pObj.cx)}" y="${f(pObj.y + pObj.h * 0.76)}" text-anchor="middle" font-family="${mono}" font-size="${f(pSubFs)}" font-weight="700" fill="${subC}">${esc(subTxt)}</text>`
        );
      };

      const p3Sub = isPass3Active
        ? `${hrs.icTot.toFixed(1)} MWth · ${activePumpICCount} IC${activePumpICCount > 1 ? 's' : ''} (→15°C)`
        : '0.0 MWth · Idle (0P)';
      const p2Sub = `${hrs.n191.toFixed(1)} MWth · ${hrs.n188.toFixed(1)}→15.0 °C`;
      const p1Sub = isPass1Active
        ? `${hrs.n184.toFixed(1)} MWth · N184 Active`
        : '0.0 MWth · Bypass (P0–P8)';

      out.push(drawHrsPass(hrsP3, getLbl(state, 'hrs_p3'), p3Sub, isPass3Active, th.dense, th.hrsPassFill));
      out.push(drawHrsPass(hrsP2, getLbl(state, 'hrs_p2'), p2Sub, true, th.hrs, th.hrsPassFill));
      out.push(drawHrsPass(hrsP1, getLbl(state, 'hrs_p1'), p1Sub, isPass1Active, th.cold, th.hrsPassFill));

      // External Heat Sink Header Box
      out.push(drawBox('eq_hrs_sink', hrsSink, getLbl(state, 'eq_hrs_sink'), `ΣQ_HRS = ${hrs.hrsTot.toFixed(1)} MWth`, '#e0f2fe', th.hrs, th.hrs, true));
    }

    // External Utilities: Fuel Comp, LOX, Preheat, Integrated ASU (with Q_ASU!), Bleed
    out.push(drawBox('eq_fuel', fuel, getLbl(state, 'eq_fuel'), isFired ? `${d.fuel.toFixed(2)} kg/s · ${d.wFuelCompMW.toFixed(1)} MW` : 'OFF (0 kg/s)', '#fffbeb', th.fuel, th.text, isFired));
    out.push(drawBox('eq_lox', lox, getLbl(state, 'eq_lox'), (isFired && !isP10) ? `${d.o2.toFixed(2)} kg/s LOX` : (isP10 ? 'STANDBY (ASU ON)' : 'OFF'), '#f0fdfa', th.o2, th.text, isFired && !isP10));
    out.push(drawBox('eq_preheat', preheat, getLbl(state, 'eq_preheat'), isP0 ? `ACTIVE · ${d.qPreheatMW.toFixed(2)} MW` : 'OFF (Fired)', '#fff7ed', th.heat, th.text, isP0));
    out.push(drawBox('eq_asu', asu, getLbl(state, 'eq_asu'), isP10 ? `ONLINE · O₂ ${d.o2.toFixed(1)} kg/s · Q_ASU ${qAsuStr} MWth` : 'DECOUPLED / STANDBY', '#f0f9ff', th.cold, th.text, isP10));
    out.push(drawBox('eq_bleed', bleed, getLbl(state, 'eq_bleed'), isBleed ? `OPEN · ${d.extraction.toFixed(1)} kg/s` : 'CLOSED (0 kg/s)', '#fff1f2', th.bleed, th.text, isBleed));

    // ---- STREAM TELEMETRY PILLS (ALL CLICK-TO-EDIT + INDIVIDUALLY RESIZABLE) ----
    if (vis.telemetryPills !== false) {
      out.push(drawPill('st_tit', state, exportMode, (comb.right + turb.left) / 2, turb.cy - 28, getLbl(state, 'st_tit', `${d.tin.toFixed(1)} °C`), `${d.pin.toFixed(1)} bar`, th.hot, th, boxMap, gFs));
      out.push(drawPill('st_s6', state, exportMode, (turb.right + diff.left) / 2, turb.cy - 28, getLbl(state, 'st_s6', `S6: ${d.s6OutT.toFixed(0)} °C`), `${d.s6OutP.toFixed(1)} bar`, th.diffuser, th, boxMap, gFs));
      out.push(drawPill('st_exh', state, exportMode, (diff.right + rec.left) / 2, turb.cy - 28, getLbl(state, 'st_exh', `Diff: ${d.texh.toFixed(0)} °C`), `${d.pexh.toFixed(1)} bar · ${d.exhFlow.toFixed(0)} kg/s`, th.warm, th, boxMap, gFs));
      out.push(drawPill('st_hp_cold', state, exportMode, 515, lane3Y, getLbl(state, 'st_hp_cold', `HP CO₂: ${d.hpFlow.toFixed(0)} kg/s`), `${d.pMax.toFixed(1)} bar`, th.dense, th, boxMap, gFs));
      out.push(drawPill('st_dil', state, exportMode, 430, lane2Y, getLbl(state, 'st_dil', `Diluent: ${d.tDil.toFixed(1)} °C`), `${d.dilFlow.toFixed(0)} kg/s CO₂`, th.warm, th, boxMap, gFs));
      out.push(drawPill('st_blade', state, exportMode, 690, lane1Y, getLbl(state, 'st_blade', `Coolant: ${d.tCoolSupply.toFixed(0)} °C`), `${d.coolFlow.toFixed(1)} kg/s`, th.cold, th, boxMap, gFs));

      if (showHrs) {
        const hrsGapY = Math.round((Math.max(pump.bot, comp.bot, sep.bot) + hrsBox.top) / 2);
        // Pass 2 pill: 80 bar Liquefaction boundary between Comp exit and Pump suction
        out.push(drawPill('st_80bar', state, exportMode, (p2UpX + compDropX) / 2, hrsGapY, getLbl(state, 'st_80bar', '80 bar · 15 °C Liq.'), `Exit ${hrs.n188.toFixed(1)} °C · ${hrs.n191.toFixed(1)} MW`, th.dense, th, boxMap, gFs));
        // Pass 3 pill: Pump IC loop
        out.push(drawPill('st_pump_ic', state, exportMode, (p3DropX + p3RetX) / 2, hrsGapY, getLbl(state, 'st_pump_ic', isPass3Active ? `Pump IC: ${hrs.icTot.toFixed(1)} MW` : 'Pump IC: 0.0 MW'), isPass3Active ? `${activePumpICCount} Active IC${activePumpICCount > 1 ? 's' : ''}` : 'Idle (0P)', isPass3Active ? th.dense : th.idleStroke, th, boxMap, gFs));
        // Pass 1 pill: Knockout / Pre-comp cooling
        out.push(drawPill('st_hrs_p1', state, exportMode, (p1UpX + sepDropX) / 2, hrsGapY, getLbl(state, 'st_hrs_p1', isPass1Active ? `Pre-Cool: ${hrs.n184.toFixed(1)} MW` : 'Pre-Cool: 0.0 MW'), isPass1Active ? 'N184 Active' : 'Bypass (P0–P8)', isPass1Active ? th.cold : th.idleStroke, th, boxMap, gFs));
      } else {
        out.push(drawPill('st_80bar', state, exportMode, (comp.left + pump.right) / 2, comp.cy + 36, getLbl(state, 'st_80bar', '80.0 bar / 15 °C'), 'Pump Suction Split', th.dense, th, boxMap, gFs));
      }

      if (vis.thermalInt !== false) {
        // Compressor intercooler heat integration pill -> Recuperator
        out.push(drawPill('st_qint', state, exportMode, 805, qIntY, getLbl(state, 'st_qint', `Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW`), '→ Recup. Heat Int.', th.heat, th, boxMap, gFs));

        // ASU -> Recuperator Thermal Integration pill (Q_ASU = 123 MWth at P10!)
        if (isP10) {
          const asuGap = rec.top - asu.bot;
          const qAsuCy = (asu.bot + rec.top) / 2;
          const qAsuCx = asuGap >= 46 ? rec.cx : (rec.cx + 96);
          out.push(drawPill('st_qasu', state, exportMode, qAsuCx, qAsuCy, getLbl(state, 'st_qasu', `Q_ASU: ${qAsuStr} MWth`), 'ASU Heat Integration', th.heat, th, boxMap, gFs));
        }
      }
      if (isBleed) out.push(drawPill('st_bleed', state, exportMode, bleed.cx, bleed.top - 26, getLbl(state, 'st_bleed', `Bleed = ${d.extraction.toFixed(2)} kg/s`), 'Matches Fuel + O₂', th.bleed, th, boxMap, gFs));
    }

    // Bottom Basis Note
    if (vis.basisNote !== false && !compact) {
      const footY = showHrs ? 746 : 636;
      out.push(`<rect x="18" y="${footY}" width="${W - 36}" height="36" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>`);
      out.push(`<text x="${W / 2}" y="${footY + 22}" text-anchor="middle" font-family="${mono}" font-size="${f(9.4 * th.fontBump * gFs)}" font-weight="600" fill="${th.sub}">Model Basis: 100% CO₂ Lumped Fluid · Recup. Heat Int.: Comp Q_rej + Q_ASU (${qAsuStr} MWth @ P10) · External HRS (3-Pass): N184 + N191 + Pump IC (${hrs.hrsTot.toFixed(1)} MWth)</text>`);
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
      { d: phases[0],  x: 18,  y: 18,    title: 'A. P0 — Zero-Fuel Motoring (η_is = 0, Preheat ON)' },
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
      out.push(`<text x="12" y="18.5" font-family="'Inter', sans-serif" font-size="11.5" font-weight="800" fill="${th.text}">${esc(s.title)}</text>`);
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
    const W = 1140, H = 662, isP10 = d.p === 10;
    const qAsu = getQAsuMW(state), qAsuStr = fmtQ(qAsu);
    const hrs = getPhaseHrs(d);
    const totalQInt = (d.compQRejTotalMW + (isP10 ? qAsu : 0)).toFixed(1);
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, buildMarkers(th), `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    out.push(`<text x="28" y="34" font-family="${sans}" font-size="15" font-weight="800" fill="${th.text}">Multi-Stream Recuperator &amp; Exclusive Thermal Integration Control Volume — P${d.p} (${esc(d.mode)})</text>`);
    out.push(`<text x="28" y="54" font-family="${mono}" font-size="11" fill="${th.sub}">Internal Recovery (Comp Q_rej + Q_ASU → Recup.) Strictly Separated from External 3-Pass Heat Rejection System (HRS)</text>`);

    // Dashed CV Boundary
    out.push(`<rect x="280" y="88" width="580" height="360" rx="14" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="2.2" stroke-dasharray="7 4"/>`);
    out.push(`<text x="570" y="116" text-anchor="middle" font-family="${sans}" font-size="13" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup'))} (Control Volume)</text>`);

    // 3 Internal Channels
    out.push(`<rect x="315" y="140" width="510" height="72" rx="8" fill="${th.zoneHot}" stroke="${th.warm}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="170" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_hot'))}</text>`);
    out.push(`<text x="570" y="192" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">Diffuser Exit In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(2)} bar · h = ${d.recup.hHotIn.toFixed(1)} kJ/kg (S6: ${d.s6OutT.toFixed(1)} °C / ${d.s6OutP.toFixed(2)} bar)</text>`);

    out.push(`<rect x="315" y="232" width="510" height="78" rx="8" fill="${th.zoneCold}" stroke="${th.cold}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="262" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cold'))}</text>`);
    out.push(`<text x="570" y="284" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">HP CO₂ In: ${d.hpFlow.toFixed(1)} kg/s (h = ${d.recup.hColdIn.toFixed(1)} kJ/kg) → Diluent Out: ${d.tDil.toFixed(1)} °C (${d.dilFlow.toFixed(1)} kg/s)</text>`);

    out.push(`<rect x="315" y="330" width="510" height="84" rx="8" fill="${th.zoneInt}" stroke="${th.heat}" stroke-width="1.5" stroke-dasharray="5 3"/>`);
    out.push(`<text x="570" y="357" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cool'))}</text>`);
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
      { title: 'Pass 1 · Pre-Comp / Knockout (N184)', val: `${hrs.n184.toFixed(2)} MWth`, sub: hrs.n184 > 0.01 ? 'Active exhaust pre-cooling' : 'Inactive / Bypass (P0–P8)', stroke: hrs.n184 > 0.01 ? th.cold : th.idleStroke },
      { title: 'Pass 2 · 80-bar Liquefaction (N191)', val: `${hrs.n191.toFixed(2)} MWth`, sub: `Comp Exit ${hrs.n188.toFixed(2)} → 15.0 °C`, stroke: th.hrs },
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
    ENGINE_VERSION: '2026.12.18',
    THEMES,
    DEFAULT_Q_ASU_MW,
    DEFAULT_BOXES,
    LABEL_CATALOG,
    DEFAULT_LABELS,
    fmtQ,
    getPhaseHrs,
    buildPlanarPFD,
    buildMatrix2x2,
    buildRecupCV
  };
})(window);