/**
 * Allam Cycle Suite — Studio 07 Comprehensive HMB & Planar PFD Engine
 * Single-Shaft Brayton (Generator === Turbine === Main CO2 Compressor + P0 Startup Motor)
 * Cold-End Routing:
 *   - P0-P8: Post-Recuperator Cold-End Bypass OPEN (Direct to Main CO2 Comp. Suction);
 *            HRS Pass 1, Water & CO2 Separator, and V-CUS Export BYPASSED / GREYED OUT.
 *   - P9-P10: Cold-End Bypass CLOSED; Recuperator (45.3 C) -> HRS Pass 1 (45.3->15.0 C)
 *             -> Water & CO2 Separator -> V-CUS Export (CH4+O2) + Dry Recycled CO2 -> Main CO2 Comp.
 * All 17 boundary streams numbered (1-17) with live m/P/T conditions, 3-Pass HRS coils + Cooling Tower,
 * upgraded two-section Legend, toggleable Live Stream Properties Table, and full editable fine print (_sub).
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
      idleFill: '#f1f5f9', idleStroke: '#94a3b8', idleText: '#64748b', pillBg: '#ffffff', strokeW: 2.7, fontBump: 1.07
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

  // Complete catalog of editable boxes, zones, HRS passes, Legend, stream pills, bypass pill, and fine print (_sub)
  const LABEL_CATALOG = [
    { id: 'hud_regime',      group: 'Header & Footer',      label: 'Top Phase Regime Badge',        def: '' },
    { id: 'hud_metrics',     group: 'Header & Footer',      label: 'Top Metrics Summary Strip',     def: '' },
    { id: 'eq_legend',       group: 'Header & Footer',      label: 'Legend Card Title',             def: 'Process & Symbol Legend' },
    { id: 'basis_bar',       group: 'Header & Footer',      label: 'Bottom Model Basis Footnote',   def: '' },

    { id: 'eq_comb',         group: 'Equipment Boxes',      label: 'Combustor Title',               def: 'Oxy-Fuel Combustor' },
    { id: 'eq_comb_sub',     group: 'Equipment Boxes',      label: 'Combustor Fine Print',          def: '100% CO₂ Lumped Basis', isSub: true },
    { id: 'eq_turb',         group: 'Equipment Boxes',      label: 'Turbine Title',                 def: '6-Stage sCO₂ Turbine' },
    { id: 'eq_turb_sub',     group: 'Equipment Boxes',      label: 'Turbine Fine Print',            def: '', isSub: true },
    { id: 'eq_diff',         group: 'Equipment Boxes',      label: 'Diffuser Title',                def: 'Diffuser' },
    { id: 'eq_diff_sub',     group: 'Equipment Boxes',      label: 'Diffuser Fine Print',           def: 'Static P/T Recovery', isSub: true },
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

    { id: 'st_air',          group: 'Stream Labels',        label: 'Stream 1: Ambient Air (ASU)',   def: '' },
    { id: 'st_air_sub',      group: 'Stream Labels',        label: 'Stream 1 Fine Print',           def: '', isSub: true },
    { id: 'st_n2',           group: 'Stream Labels',        label: 'Stream 2: N₂ Vent (ASU)',       def: '' },
    { id: 'st_n2_sub',       group: 'Stream Labels',        label: 'Stream 2 Fine Print',           def: '', isSub: true },
    { id: 'st_o2',           group: 'Stream Labels',        label: 'Stream 5: O₂ Oxidizer',         def: '' },
    { id: 'st_o2_sub',       group: 'Stream Labels',        label: 'Stream 5 Fine Print',           def: '', isSub: true },
    { id: 'st_dil',          group: 'Stream Labels',        label: 'Stream 6: Diluent CO₂',         def: '' },
    { id: 'st_dil_sub',      group: 'Stream Labels',        label: 'Stream 6 Fine Print',           def: '', isSub: true },
    { id: 'st_tit',          group: 'Stream Labels',        label: 'Stream 7: Turbine Inlet',       def: '' },
    { id: 'st_tit_sub',      group: 'Stream Labels',        label: 'Stream 7 Fine Print',           def: '', isSub: true },
    { id: 'st_blade',        group: 'Stream Labels',        label: 'Stream 8: Blade Coolant',       def: '' },
    { id: 'st_blade_sub',    group: 'Stream Labels',        label: 'Stream 8 Fine Print',           def: '', isSub: true },
    { id: 'st_s6',           group: 'Stream Labels',        label: 'Stream 9: S6 Exit',             def: '' },
    { id: 'st_s6_sub',       group: 'Stream Labels',        label: 'Stream 9 Fine Print',           def: '', isSub: true },
    { id: 'st_exh',          group: 'Stream Labels',        label: 'Stream 10: Diffuser Exit',      def: '' },
    { id: 'st_exh_sub',      group: 'Stream Labels',        label: 'Stream 10 Fine Print',          def: '', isSub: true },
    { id: 'st_rec_exh',      group: 'Stream Labels',        label: 'Stream 11: Recup. Cold Exit',   def: '' },
    { id: 'st_rec_exh_sub',  group: 'Stream Labels',        label: 'Stream 11 Fine Print',          def: '', isSub: true },
    { id: 'st_bypass',       group: 'Stream Labels',        label: 'Cold-End Bypass Line (P0–P8)',  def: '' },
    { id: 'st_bypass_sub',   group: 'Stream Labels',        label: 'Cold-End Bypass Fine Print',    def: '', isSub: true },
    { id: 'st_hrs_p1',       group: 'Stream Labels',        label: 'Stream 12: Cooled Exhaust',     def: '' },
    { id: 'st_hrs_p1_sub',   group: 'Stream Labels',        label: 'Stream 12 Fine Print',          def: '', isSub: true },
    { id: 'st_bleed',        group: 'Stream Labels',        label: 'Stream 13: Separation Export',  def: '' },
    { id: 'st_bleed_sub',    group: 'Stream Labels',        label: 'Stream 13 Fine Print',          def: '', isSub: true },
    { id: 'st_comp_suc',     group: 'Stream Labels',        label: 'Stream 14: Comp. Suction',      def: '' },
    { id: 'st_comp_suc_sub', group: 'Stream Labels',        label: 'Stream 14 Fine Print',          def: '', isSub: true },
    { id: 'st_comp_dis',     group: 'Stream Labels',        label: 'Stream 15: Comp. Discharge',    def: '' },
    { id: 'st_comp_dis_sub', group: 'Stream Labels',        label: 'Stream 15 Fine Print',          def: '', isSub: true },
    { id: 'st_80bar',        group: 'Stream Labels',        label: 'Stream 16: Pump Suction',       def: '' },
    { id: 'st_80bar_sub',    group: 'Stream Labels',        label: 'Stream 16 Fine Print',          def: '', isSub: true },
    { id: 'st_hp_cold',      group: 'Stream Labels',        label: 'Stream 17: Pump Discharge',     def: '' },
    { id: 'st_hp_cold_sub',  group: 'Stream Labels',        label: 'Stream 17 Fine Print',          def: '', isSub: true },
    { id: 'st_shaft',        group: 'Stream Labels',        label: 'Brayton Shaft Tag',             def: '' },
    { id: 'st_shaft_sub',    group: 'Stream Labels',        label: 'Brayton Shaft Fine Print',      def: '', isSub: true },
    { id: 'st_qasu',         group: 'Stream Labels',        label: 'ASU Heat Int. (Q_ASU)',         def: '' },
    { id: 'st_qasu_sub',     group: 'Stream Labels',        label: 'ASU Heat Fine Print',           def: '', isSub: true },
    { id: 'st_qint',         group: 'Stream Labels',        label: 'Comp. Heat Int. (Q_rej)',       def: '' },
    { id: 'st_qint_sub',     group: 'Stream Labels',        label: 'Comp. Heat Fine Print',         def: '', isSub: true },
    { id: 'st_pump_ic',      group: 'Stream Labels',        label: 'Pump Intercooling Loop',        def: '' },
    { id: 'st_pump_ic_sub',  group: 'Stream Labels',        label: 'Pump IC Fine Print',            def: '', isSub: true }
  ];

  const SUBTITLE_PAIRS = {};
  LABEL_CATALOG.forEach(item => {
    if (item.isSub && item.id.endsWith('_sub')) {
      SUBTITLE_PAIRS[item.id.slice(0, -4)] = item.id;
    }
  });

  // Center-locked base geometry on the 1320-wide comprehensive HMB canvas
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

  // Exact phase boundary conditions derived from allam_data.js + verified workbook CV extract
  function getBoundaryStreams(d, state) {
    const hrs = getPhaseHrs(d);
    const isP10 = d.p === 10, isFired = d.p >= 1, isBleed = d.extraction > 0.01, isPump = d.pumpMW > 0.01;
    const isColdEndActive = hrs.n184 > 0.01 || isBleed; // P9-P10 active cooling & separation; P0-P8 direct bypass
    const isColdBypassOpen = !isColdEndActive;
    const firstComp = (d.compStages && d.compStages[0]) ? d.compStages[0] : null;
    const lastPump = (d.pumpStages && d.pumpStages.length) ? d.pumpStages[d.pumpStages.length - 1] : null;
    const fc = d.fuelComp || { pin: 70.0, pout: d.pMax, tin: 15.0, tout: 15.0 };

    const tCompSucC = firstComp ? Number(firstComp.tin) : 15.0;
    const tRecupExhC = hrs.n184 > 0.01 ? 45.34 : tCompSucC; // 45.34 C (318.49 K) at P9-P10; matches comp suction in P0-P8
    const tPumpOutC = lastPump ? Number(lastPump.tout) : 15.0;
    const pCombBar = Math.max(d.pin, Number((d.pMax - 2.0).toFixed(1)));
    const mTurbIn = (d.turbineStages && d.turbineStages[0]) ? d.turbineStages[0].mass : (d.dilFlow + d.fuel + d.o2);
    const airFlow = isP10 ? (d.asuAirFlow || 267.006) : 0.0;
    const n2Flow = isP10 ? Math.max(0, airFlow - d.o2) : 0.0;

    return {
      hrs, isColdEndActive, isColdBypassOpen, tCompSucC, tRecupExhC, tPumpOutC, pCombBar, mTurbIn, airFlow, n2Flow, fc,
      rows: [
        { n: 1,  name: 'Ambient Air → ASU',         m: airFlow,                           p: 1.01,                        t: 9.0,                         active: isP10,           note: isP10 ? '4-Stg Air Comp (119.8 bar)' : 'ASU Standby' },
        { n: 2,  name: 'ASU N₂ Reject / Vent',      m: n2Flow,                            p: 1.00,                        t: null, tNullLabel: 'Amb.',    active: isP10,           note: isP10 ? 'Cryogenic N₂ Vent' : 'ASU Standby' },
        { n: 3,  name: 'NG Feed → Fuel Comp.',      m: d.fuel,                            p: fc.pin,                      t: fc.tin,                      active: isFired,         note: isFired ? 'Pipeline CH₄ In' : 'Fuel OFF (P0)' },
        { n: 4,  name: 'Comp. CH₄ → Combustor',     m: d.fuel,                            p: d.pMax,                      t: fc.tout,                     active: isFired,         note: isFired ? `W_fc ${d.wFuelCompMW.toFixed(1)} MW` : 'Fuel OFF (P0)' },
        { n: 5,  name: 'O₂ Oxidizer → Combustor',   m: d.o2,                              p: pCombBar,                    t: 15.0,                        active: isFired,         note: isP10 ? 'Online ASU (Supercrit.)' : (isFired ? 'Stored LOX (Supercrit.)' : 'O₂ OFF (P0)') },
        { n: 6,  name: 'Diluent CO₂ → Combustor',   m: d.dilFlow,                         p: pCombBar,                    t: d.tDil,                      active: true,            note: 'Recuperated Recycle' },
        { n: 7,  name: 'Combustor → Turbine (TIT)', m: mTurbIn,                           p: d.pin,                       t: d.tin,                       active: true,            note: `η_is = ${d.turbineStages[0].eta.toFixed(2)}` },
        { n: 8,  name: 'Blade Coolant → Turbine',   m: d.coolFlow,                        p: pCombBar,                    t: d.tCoolSupply,               active: true,            note: 'Multi-Stage Blade Bleed' },
        { n: 9,  name: 'Turbine S6 → Diffuser',     m: d.exhFlow,                         p: d.s6OutP,                    t: d.s6OutT,                    active: true,            note: 'Pre-Diffuser Expansion' },
        { n: 10, name: 'Diffuser → Recup. Hot In',  m: d.exhFlow,                         p: d.pexh,                      t: d.texh,                      active: true,            note: `+${(d.pexh - d.s6OutP).toFixed(1)} bar P Recov.` },
        { n: 11, name: isColdEndActive ? 'Recup. Cold Out → HRS P1' : 'Recup. Cold Out → Bypass',
                                                    m: d.exhFlow,                         p: d.pexh,                      t: tRecupExhC,                  active: true,            note: isColdEndActive ? `Q_P1 ${hrs.n184.toFixed(1)} MW (45.3→15°C)` : 'Bypass OPEN → Comp. Suction' },
        { n: 12, name: 'HRS P1 Out → Separator',    m: isColdEndActive ? d.exhFlow : 0.0, p: isColdEndActive ? d.pexh : null, t: isColdEndActive ? tCompSucC : null, tNullLabel: '—', active: isColdEndActive, note: isColdEndActive ? 'Pre-Separation Cooled' : 'BYPASSED (P0–P8)' },
        { n: 13, name: 'Separator → V-CUS Export',  m: isColdEndActive ? d.extraction : 0.0, p: isColdEndActive ? d.pexh : null, t: isColdEndActive ? tCompSucC : null, tNullLabel: '—', active: isBleed, note: isBleed ? 'Exact CH₄ + O₂ Split' : 'BYPASSED (P0–P8)' },
        { n: 14, name: isColdEndActive ? 'Separator → CO₂ Comp. In' : 'Bypass → CO₂ Comp. In',
                                                    m: d.hpFlow,                          p: d.pexh,                      t: tCompSucC,                   active: true,            note: isColdEndActive ? `${d.activeCompStages} Comp. Stg (Dry CO₂)` : `Direct Bypass · ${d.activeCompStages} Comp. Stg` },
        { n: 15, name: 'CO₂ Comp. Out → HRS P2',    m: d.hpFlow,                          p: 80.0,                        t: hrs.n188,                    active: true,            note: `Q_P2 ${hrs.n191.toFixed(1)} MW` },
        { n: 16, name: 'HRS P2 Out → Pump Suction', m: d.hpFlow,                          p: 80.0,                        t: 15.0,                        active: true,            note: 'Dense sCO₂ Liquid' },
        { n: 17, name: 'Pump Out → Recup. Cold In', m: d.hpFlow,                          p: d.pMax,                      t: tPumpOutC,                   active: true,            note: isPump ? `${d.activePumpStages}P · IC ${hrs.icTot.toFixed(1)} MW` : 'Pump IDLE (<80 bar)' }
      ]
    };
  }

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
    return { yT: cy - (fS + g) / 2, yS: cy + (fT + g) / 2, fT, fS };
  }

  function buildMarkers(th) {
    const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="6.4" markerHeight="6.4" orient="auto-start-reverse"><path d="M 0 1.4 L 9.2 5 L 0 8.6 z" fill="${col}"/></marker>`;
    const mkSm = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.4" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse"><path d="M 0 1.5 L 9.0 5 L 0 8.5 z" fill="${col}"/></marker>`;
    return `<defs>` +
      `${mk('aHot', th.hot)}${mk('aDiff', th.diffuser)}${mk('aWarm', th.warm)}${mk('aCold', th.cold)}${mk('aDense', th.dense)}` +
      `${mk('aFuel', th.fuel)}${mk('aO2', th.o2)}${mk('aHeat', th.heat)}${mk('aBleed', th.bleed)}${mk('aHrs', th.hrs)}${mk('aAir', th.air)}${mk('aN2', th.n2)}${mk('aIdle', th.idleStroke)}` +
      `${mkSm('aHeatSm', th.heat)}${mkSm('aColdSm', th.cold)}${mkSm('aDenseSm', th.dense)}${mkSm('aIdleSm', th.idleStroke)}` +
      `<linearGradient id="gradLiq" x1="100%" y1="0%" x2="0%" y2="0%">` +
        `<stop offset="0%" stop-color="${th.warm}"/>` +
        `<stop offset="50%" stop-color="${th.cold}"/>` +
        `<stop offset="100%" stop-color="${th.dense}"/>` +
      `</linearGradient>` +
      `<linearGradient id="gradPlume" x1="0%" y1="100%" x2="0%" y2="0%">` +
        `<stop offset="0%" stop-color="${th.heat}" stop-opacity="0.95"/>` +
        `<stop offset="100%" stop-color="${th.warm}" stop-opacity="0.18"/>` +
      `</linearGradient>` +
    `</defs>`;
  }

  function editableWrap(id, state, exportMode, bx, by, bw, bh, inner, rx = 6) {
    if (exportMode) return inner;
    const isSel = state.selectedId === id;
    return `<g class="pfd-editable" data-edit-id="${id}">${inner}<rect class="pfd-hover" x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="${f(rx)}" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>${isSel ? `<rect x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="${f(rx)}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>` : ''}</g>`;
  }

  // Crisp numbered circular badge placed on streamlines or anchored to pills
  function drawStreamBadge(num, cx, cy, col, active = true) {
    const r = num >= 10 ? 8.6 : 7.8;
    const fill = active ? col : '#94a3b8';
    return `<g pointer-events="none">` +
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" stroke="#ffffff" stroke-width="1.6"/>` +
      `<text x="${f(cx)}" y="${f(cy + 0.3)}" text-anchor="middle" dominant-baseline="central" font-family="'Inter', system-ui, sans-serif" font-size="${num >= 10 ? '7.8' : '8.4'}" font-weight="800" fill="#ffffff">${num}</text>` +
      `</g>`;
  }

  // Crisp P&ID 3-way diverter valve marker at the post-Recuperator cold-end split
  function drawThreeWayDiverterValve(vx, vy, bypassOpen, th) {
    const s = 8.5, hw = 5.0;
    const topFill = th.cold, topStroke = th.cold;
    const leftFill = bypassOpen ? th.cold : th.idleFill;
    const leftStroke = bypassOpen ? th.cold : th.idleStroke;
    const botFill = bypassOpen ? th.idleFill : th.cold;
    const botStroke = bypassOpen ? th.idleStroke : th.cold;
    const mono = "'JetBrains Mono', monospace";

    return `<g pointer-events="none">` +
      `<circle cx="${f(vx)}" cy="${f(vy)}" r="10.5" fill="${th.bg}" fill-opacity="0.92"/>` +
      `<polygon points="${f(vx)},${f(vy)} ${f(vx - hw)},${f(vy - s)} ${f(vx + hw)},${f(vy - s)}" fill="${topFill}" stroke="${topStroke}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<polygon points="${f(vx)},${f(vy)} ${f(vx - s)},${f(vy - hw)} ${f(vx - s)},${f(vy + hw)}" fill="${leftFill}" stroke="${leftStroke}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<polygon points="${f(vx)},${f(vy)} ${f(vx - hw)},${f(vy + s)} ${f(vx + hw)},${f(vy + s)}" fill="${botFill}" stroke="${botStroke}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<circle cx="${f(vx)}" cy="${f(vy)}" r="2.7" fill="#ffffff" stroke="${th.cold}" stroke-width="1.5"/>` +
      `<text x="${f(vx + 11)}" y="${f(vy + 0.5)}" dominant-baseline="central" font-family="${mono}" font-size="7.4" font-weight="700" fill="${th.sub}">3W-V</text>` +
      `</g>`;
  }

  function drawPill(id, state, exportMode, cx, cy, autoLine1, autoLine2, strokeCol, th, boxMap, gFs = 1, gSubFs = 1, phaseP = null, streamNum = null, active = true) {
    if (state.vis && state.vis.telemetryPills === false) return '';
    const line1 = getLbl(state, id, autoLine1, phaseP);
    const line2 = getSubText(state, id, autoLine2, phaseP);
    if (!line1 && !line2) return '';

    const ov = getSizeOverride(state, id);
    const fs1Base = 8.6 * gFs * th.fontBump * ov.fsMul;
    const fs2Base = 7.9 * gFs * gSubFs * th.fontBump * ov.fsMul * ov.subFsMul;
    const autoW = Math.round(Math.max(84, Math.max((line1 || '').length * fs1Base * 0.62, (line2 || '').length * fs2Base * 0.62) + (streamNum ? 22 : 14)));
    const autoH = line2 ? Math.max(28, Math.round(fs1Base + fs2Base + 10)) : Math.max(18, Math.round(fs1Base + 8));
    const w = ov.w || autoW;
    const h = ov.h ? (line2 ? Math.max(ov.h, 28) : ov.h) : autoH;
    const x = cx - w / 2, y = cy - h / 2;
    if (boxMap) boxMap[id] = { x, y, w: Math.round(w), h: Math.round(h), autoW, autoH };

    const mf = "'JetBrains Mono', monospace";
    const textShiftX = streamNum ? 5 : 0;
    const maxW = Math.max(24, w - (streamNum ? 18 : 10));
    const f1Fit = fitFontSize(line1, fs1Base, maxW, true);
    const f2Fit = line2 ? fitFontSize(line2, fs2Base, maxW, true) : 0;
    const lay = layoutTwoLines(cy, h, f1Fit, f2Fit, Boolean(line2));

    const badgeSvg = streamNum ? drawStreamBadge(streamNum, x + 2, y + 2, strokeCol, active) : '';
    const dashAttr = active ? '' : ' stroke-dasharray="4 2"';
    const subCol = active ? th.sub : th.idleText;
    const body = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="5" fill="${active ? th.pillBg : th.idleFill}" fill-opacity="0.97" stroke="${strokeCol}" stroke-width="1.2"${dashAttr}/>` +
      `<text x="${f(cx + textShiftX)}" y="${f(lay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${mf}" font-size="${f(lay.fT)}" font-weight="700" fill="${active ? strokeCol : th.idleText}">${esc(line1)}</text>` +
      (line2 ? `<text x="${f(cx + textShiftX)}" y="${f(lay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mf}" font-size="${f(lay.fS)}" font-weight="500" fill="${subCol}">${esc(line2)}</text>` : '') +
      badgeSvg;
    return editableWrap(id, state, exportMode, x, y, w, h, body, 6);
  }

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

  function buildHorizDogleg(x1, y1, x2, y2, midX) {
    if (Math.abs(y1 - y2) <= 2.5) return `M ${f(x1)} ${f(y2)} L ${f(x2)} ${f(y2)}`;
    const mx = midX !== undefined ? midX : Math.round((x1 + x2) / 2);
    return `M ${f(x1)} ${f(y1)} L ${f(mx)} ${f(y1)} L ${f(mx)} ${f(y2)} L ${f(x2)} ${f(y2)}`;
  }

  function buildCoilPath(xIn, xOut, yTop, yMid, amp, turns = 4) {
    const pts = [`M ${f(xIn)} ${f(yTop)}`, `L ${f(xIn)} ${f(yMid)}`];
    const span = xOut - xIn;
    const nPts = Math.max(3, turns);
    for (let i = 1; i < nPts; i++) {
      const frac = i / nPts;
      const px = xIn + span * frac;
      const py = yMid + (i % 2 === 1 ? -amp : amp);
      pts.push(`L ${f(px)} ${f(py)}`);
    }
    pts.push(`L ${f(xOut)} ${f(yMid)}`, `L ${f(xOut)} ${f(yTop)}`);
    return pts.join(' ');
  }

  function drawWavyHeatDown(x, yTop, yBot, col) {
    const mid1 = yTop + (yBot - yTop) * 0.33;
    const mid2 = yTop + (yBot - yTop) * 0.67;
    return `<path d="M ${f(x)} ${f(yTop)} Q ${f(x + 4.2)} ${f((yTop + mid1) / 2)} ${f(x)} ${f(mid1)} Q ${f(x - 4.2)} ${f((mid1 + mid2) / 2)} ${f(x)} ${f(mid2)} L ${f(x)} ${f(yBot - 2)}" fill="none" stroke="${col}" stroke-width="1.6" marker-end="url(#aHeatSm)"/>`;
  }

  function drawCoolingTowerBox(box, state, exportMode, titleTxt, subTxt, th, gFs, gSubFs, rBox) {
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const maxW = Math.max(40, box.w - 14);
    const fT = fitFontSize(titleTxt, 9.6 * th.fontBump * gFs * box.fsMul, maxW, false);
    const fS = subTxt ? fitFontSize(subTxt, 9.0 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, maxW, true) : 0;

    const iconCx = box.cx;
    const plumeTopY = box.top + 8;
    const towerTopY = box.top + 28;
    const towerBotY = box.top + Math.min(box.h - 46, Math.round(box.h * 0.64));
    const tH = Math.max(30, towerBotY - towerTopY);
    const waistY = towerTopY + tH * 0.42;
    const topHalf = Math.min(20, box.w * 0.14);
    const waistHalf = topHalf * 0.72;
    const botHalf = topHalf * 1.48;

    const towerD = `M ${f(iconCx - topHalf)} ${f(towerTopY)} ` +
      `Q ${f(iconCx - waistHalf)} ${f(waistY)} ${f(iconCx - botHalf)} ${f(towerBotY)} ` +
      `L ${f(iconCx + botHalf)} ${f(towerBotY)} ` +
      `Q ${f(iconCx + waistHalf)} ${f(waistY)} ${f(iconCx + topHalf)} ${f(towerTopY)} Z`;

    const drawPlume = (px, hOff) => {
      const y0 = towerTopY - 3;
      const y1 = plumeTopY + hOff;
      const ym = (y0 + y1) / 2;
      return `<path d="M ${f(px)} ${f(y0)} Q ${f(px - 4)} ${f((y0 + ym) / 2)} ${f(px)} ${f(ym)} Q ${f(px + 4)} ${f((ym + y1) / 2)} ${f(px)} ${f(y1)}" fill="none" stroke="url(#gradPlume)" stroke-width="2.0" stroke-linecap="round"/>` +
        `<polygon points="${f(px)},${f(y1 - 3)} ${f(px - 3)},${f(y1 + 2.5)} ${f(px + 3)},${f(y1 + 2.5)}" fill="${th.heat}" fill-opacity="0.82"/>`;
    };

    const basinY = towerBotY;
    const louverY = towerBotY - Math.min(7, tH * 0.18);
    const textZoneCy = (towerBotY + 8 + box.bot - 4) / 2;
    const textAvailH = Math.max(24, box.bot - (towerBotY + 10));
    const tLay = layoutTwoLines(textZoneCy, textAvailH, fT, fS, Boolean(subTxt));

    const body =
      `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(box.h)}" rx="${f(rBox)}" fill="#e0f2fe" stroke="${th.hrs}" stroke-width="2.0"/>` +
      drawPlume(iconCx - 11, 2) + drawPlume(iconCx, 0) + drawPlume(iconCx + 11, 2) +
      `<path d="${towerD}" fill="#ffffff" stroke="${th.hrs}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<ellipse cx="${f(iconCx)}" cy="${f(towerTopY)}" rx="${f(topHalf)}" ry="3.2" fill="#fff7ed" stroke="${th.heat}" stroke-width="1.1"/>` +
      `<path d="M ${f(iconCx - 7)} ${f(louverY - 3)} L ${f(iconCx - 5)} ${f(towerTopY + 7)}" stroke="${th.heat}" stroke-width="1.1" stroke-dasharray="2 2"/>` +
      `<path d="M ${f(iconCx + 7)} ${f(louverY - 3)} L ${f(iconCx + 5)} ${f(towerTopY + 7)}" stroke="${th.heat}" stroke-width="1.1" stroke-dasharray="2 2"/>` +
      `<line x1="${f(iconCx - botHalf + 3)}" y1="${f(louverY)}" x2="${f(iconCx + botHalf - 3)}" y2="${f(louverY)}" stroke="${th.hrs}" stroke-width="1.0" stroke-dasharray="3 2"/>` +
      `<rect x="${f(iconCx - botHalf - 4)}" y="${f(basinY)}" width="${f((botHalf + 4) * 2)}" height="5" rx="2" fill="${th.cold}" fill-opacity="0.35" stroke="${th.hrs}" stroke-width="1.0"/>` +
      `<text x="${f(box.cx)}" y="${f(tLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(tLay.fT)}" font-weight="800" fill="${th.hrs}">${esc(titleTxt)}</text>` +
      (subTxt ? `<text x="${f(box.cx)}" y="${f(tLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(tLay.fS)}" font-weight="700" fill="${th.text}">${esc(subTxt)}</text>` : '');

    return editableWrap('eq_hrs_sink', state, exportMode, box.x, box.y, box.w, box.h, body, rBox + 2);
  }

  // Upgraded Two-Section Process & Symbol Legend Card (bottom-left)
  function drawLegendCard(box, state, exportMode, th, gFs, gSubFs, rBox, showHrs) {
    const sans = "'Inter', system-ui, sans-serif";
    const titleTxt = getLbl(state, 'eq_legend', DEFAULT_LABELS.eq_legend);
    const items = [
      { kind: 'sec',   label: 'STREAM LINES & NUMBERING' },
      { kind: 'badge', col: th.hot,        label: 'Stream ID ①–⑰ (see table)' },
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
      ...(showHrs ? [{ kind: 'hrs', col: th.heat, col2: th.hrs, label: 'HRS Cooling Coil & Q_rej' }] : []),
      { kind: 'idle',  col: th.idleStroke,              label: 'Standby / Bypassed Mode' }
    ];

    const hdrH = 24;
    const padX = 10;
    const availH = Math.max(150, box.h - hdrH - 8);
    const rowH = availH / items.length;
    const fTitle = fitFontSize(titleTxt, 9.6 * th.fontBump * gFs * box.fsMul, box.w - 16, false);
    const fItem = Math.min(8.5 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, Math.max(6.8, rowH * 0.56));
    const symX1 = box.left + padX;
    const symX2 = symX1 + 28;
    const txtX = symX2 + 8;
    const maxLblW = Math.max(40, box.right - txtX - 6);

    const parts = [
      `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(box.h)}" rx="${f(rBox)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/>`,
      `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(hdrH)}" rx="${f(rBox)}" fill="#e2e8f0"/>`,
      `<line x1="${f(box.left)}" y1="${f(box.top + hdrH)}" x2="${f(box.right)}" y2="${f(box.top + hdrH)}" stroke="#cbd5e1" stroke-width="1.0"/>`,
      `<text x="${f(box.cx)}" y="${f(box.top + hdrH / 2)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(fTitle)}" font-weight="800" fill="${th.text}">${esc(titleTxt)}</text>`
    ];

    items.forEach((it, idx) => {
      const cy = box.top + hdrH + 4 + rowH * (idx + 0.5);
      if (it.kind === 'sec') {
        if (idx > 0) parts.push(`<line x1="${f(box.left + 8)}" y1="${f(cy - rowH * 0.46)}" x2="${f(box.right - 8)}" y2="${f(cy - rowH * 0.46)}" stroke="#cbd5e1" stroke-width="0.9"/>`);
        parts.push(`<text x="${f(box.left + padX)}" y="${f(cy + 1)}" dominant-baseline="central" font-family="${sans}" font-size="${f(Math.max(6.8, fItem * 0.86))}" font-weight="800" fill="${th.muted}" letter-spacing="0.4">${esc(it.label)}</text>`);
        return;
      }
      const fsFit = fitFontSize(it.label, fItem, maxLblW, false);
      if (it.kind === 'badge') {
        parts.push(drawStreamBadge(1, (symX1 + symX2) / 2, cy, it.col, true));
      } else if (it.kind === 'line') {
        parts.push(`<line x1="${f(symX1)}" y1="${f(cy)}" x2="${f(symX2 - 4)}" y2="${f(cy)}" stroke="${it.col}" stroke-width="2.2"${it.dash ? ` stroke-dasharray="${it.dash}"` : ''}/>`);
        parts.push(`<polygon points="${f(symX2)},${f(cy)} ${f(symX2 - 5.5)},${f(cy - 3)} ${f(symX2 - 5.5)},${f(cy + 3)}" fill="${it.col}"/>`);
      } else if (it.kind === 'dual') {
        parts.push(`<line x1="${f(symX1)}" y1="${f(cy - 3.2)}" x2="${f(symX2 - 3)}" y2="${f(cy - 3.2)}" stroke="${it.col1}" stroke-width="2.0"/>`);
        parts.push(`<polygon points="${f(symX2)},${f(cy - 3.2)} ${f(symX2 - 4.5)},${f(cy - 5.5)} ${f(symX2 - 4.5)},${f(cy - 0.8)}" fill="${it.col1}"/>`);
        parts.push(`<line x1="${f(symX1)}" y1="${f(cy + 3.4)}" x2="${f(symX2 - 3)}" y2="${f(cy + 3.4)}" stroke="${it.col2}" stroke-width="2.0"/>`);
        parts.push(`<polygon points="${f(symX2)},${f(cy + 3.4)} ${f(symX2 - 4.5)},${f(cy + 1.0)} ${f(symX2 - 4.5)},${f(cy + 5.7)}" fill="${it.col2}"/>`);
      } else if (it.kind === 'shaft') {
        parts.push(`<line x1="${f(symX1)}" y1="${f(cy)}" x2="${f(symX2)}" y2="${f(cy)}" stroke="${it.col}" stroke-width="4.4"/>`);
        parts.push(`<line x1="${f(symX1)}" y1="${f(cy)}" x2="${f(symX2)}" y2="${f(cy)}" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      } else if (it.kind === 'valve') {
        const vx = (symX1 + symX2) / 2;
        parts.push(`<polygon points="${f(vx)},${f(cy)} ${f(vx - 3.5)},${f(cy - 5.5)} ${f(vx + 3.5)},${f(cy - 5.5)}" fill="${it.col}" stroke="${it.col}" stroke-width="0.9"/>`);
        parts.push(`<polygon points="${f(vx)},${f(cy)} ${f(vx - 6)},${f(cy - 3.2)} ${f(vx - 6)},${f(cy + 3.2)}" fill="${it.col}" stroke="${it.col}" stroke-width="0.9"/>`);
        parts.push(`<polygon points="${f(vx)},${f(cy)} ${f(vx - 3.5)},${f(cy + 5.5)} ${f(vx + 3.5)},${f(cy + 5.5)}" fill="${th.idleFill}" stroke="${th.idleStroke}" stroke-width="0.9"/>`);
        parts.push(`<circle cx="${f(vx)}" cy="${f(cy)}" r="1.9" fill="#ffffff" stroke="${it.col}" stroke-width="1.1"/>`);
      } else if (it.kind === 'hrs') {
        parts.push(`<path d="M ${f(symX1)} ${f(cy)} L ${f(symX1 + 4)} ${f(cy - 4)} L ${f(symX1 + 9)} ${f(cy + 4)} L ${f(symX1 + 14)} ${f(cy - 4)} L ${f(symX1 + 19)} ${f(cy)}" fill="none" stroke="${it.col2}" stroke-width="1.8"/>`);
        parts.push(`<path d="M ${f(symX2 - 4)} ${f(cy + 4)} Q ${f(symX2 - 7)} ${f(cy)} ${f(symX2 - 4)} ${f(cy - 4)}" fill="none" stroke="${it.col}" stroke-width="1.6"/>`);
        parts.push(`<polygon points="${f(symX2 - 4)},${f(cy - 6)} ${f(symX2 - 6.5)},${f(cy - 2)} ${f(symX2 - 1.5)},${f(cy - 2)}" fill="${it.col}"/>`);
      } else if (it.kind === 'idle') {
        parts.push(`<rect x="${f(symX1 + 1)}" y="${f(cy - 5)}" width="24" height="10" rx="2.5" fill="${th.idleFill}" stroke="${it.col}" stroke-width="1.2" stroke-dasharray="3 2"/>`);
      }
      parts.push(`<text x="${f(txtX)}" y="${f(cy)}" dominant-baseline="central" font-family="${sans}" font-size="${f(fsFit)}" font-weight="600" fill="${th.sub}">${esc(it.label)}</text>`);
    });

    return editableWrap('eq_legend', state, exportMode, box.x, box.y, box.w, box.h, parts.join(''), rBox + 2);
  }

  // Live 17-Stream Properties Table (2-column compact HMB table below the schematic)
  function drawStreamTable(yTop, W, bnd, d, th, gFs) {
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const x0 = 18, tW = W - 36, halfW = Math.floor((tW - 10) / 2);
    const hdrH = 22, subHdrH = 18, rowH = 19;
    const leftRows = bnd.rows.slice(0, 9);
    const rightRows = bnd.rows.slice(9);
    const nRows = Math.max(leftRows.length, rightRows.length);
    const totalH = hdrH + subHdrH + nRows * rowH + 6;

    const badgeColors = {
      1: th.air, 2: th.n2, 3: th.fuel, 4: th.fuel, 5: th.o2, 6: th.warm, 7: th.hot, 8: th.cold,
      9: th.diffuser, 10: th.warm, 11: th.cold, 12: th.cold, 13: th.bleed, 14: th.cold, 15: th.warm, 16: th.dense, 17: th.dense
    };

    const coldEndBanner = bnd.isColdEndActive
      ? `Mass Closure: CH₄ (${d.fuel.toFixed(2)}) + O₂ (${d.o2.toFixed(2)}) = ${(d.fuel + d.o2).toFixed(2)} kg/s · V-CUS = ${d.extraction.toFixed(2)} kg/s`
      : `Cold-End Bypass OPEN (P0–P8): HRS Pass 1 & Separator Bypassed · Direct Recup. → Comp. (${d.hpFlow.toFixed(1)} kg/s)`;

    const parts = [
      `<rect x="${x0}" y="${yTop}" width="${tW}" height="${totalH}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>`,
      `<rect x="${x0}" y="${yTop}" width="${tW}" height="${hdrH}" rx="8" fill="#f1f5f9"/>`,
      `<line x1="${x0}" y1="${yTop + hdrH}" x2="${x0 + tW}" y2="${yTop + hdrH}" stroke="#cbd5e1" stroke-width="1.0"/>`,
      `<text x="${x0 + 12}" y="${yTop + hdrH / 2}" dominant-baseline="central" font-family="${sans}" font-size="${f(10.0 * gFs)}" font-weight="800" fill="${th.text}">Live Stream Conditions Table — P${d.p} (${esc(d.mode)}) · Mass Flow (ṁ), Pressure (P), Temperature (T)</text>`,
      `<text x="${x0 + tW - 12}" y="${yTop + hdrH / 2}" text-anchor="end" dominant-baseline="central" font-family="${mono}" font-size="${f(8.5 * gFs)}" font-weight="600" fill="${th.sub}">${esc(coldEndBanner)}</text>`
    ];

    const renderHalf = (rows, hx) => {
      const colNum = hx + 16;
      const colName = hx + 32;
      const colM = hx + 276;
      const colP = hx + 354;
      const colT = hx + 430;
      const colNote = hx + 446;
      const shY = yTop + hdrH;

      parts.push(`<rect x="${hx}" y="${shY}" width="${halfW}" height="${subHdrH}" fill="#f8fafc"/>`);
      parts.push(`<line x1="${hx}" y1="${shY + subHdrH}" x2="${hx + halfW}" y2="${shY + subHdrH}" stroke="#e2e8f0" stroke-width="1.0"/>`);
      parts.push(`<text x="${colNum}" y="${shY + subHdrH / 2}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">#</text>`);
      parts.push(`<text x="${colName}" y="${shY + subHdrH / 2}" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">Stream / Boundary</text>`);
      parts.push(`<text x="${colM}" y="${shY + subHdrH / 2}" text-anchor="end" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">ṁ (kg/s)</text>`);
      parts.push(`<text x="${colP}" y="${shY + subHdrH / 2}" text-anchor="end" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">P (bar)</text>`);
      parts.push(`<text x="${colT}" y="${shY + subHdrH / 2}" text-anchor="end" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">T (°C)</text>`);
      parts.push(`<text x="${colNote}" y="${shY + subHdrH / 2}" dominant-baseline="central" font-family="${sans}" font-size="8.2" font-weight="800" fill="${th.sub}">Phase / Duty</text>`);

      rows.forEach((r, idx) => {
        const ry = shY + subHdrH + idx * rowH;
        const cy = ry + rowH / 2;
        if (idx % 2 === 1) parts.push(`<rect x="${hx}" y="${ry}" width="${halfW}" height="${rowH}" fill="#f8fafc" fill-opacity="0.7"/>`);
        const txtCol = r.active ? th.text : th.idleText;
        const subCol = r.active ? th.sub : th.idleText;
        const mStr = r.m >= 100 ? r.m.toFixed(1) : r.m.toFixed(2);
        const pStr = r.p !== null && r.p !== undefined ? (r.p < 10 ? r.p.toFixed(2) : r.p.toFixed(1)) : '—';
        const tStr = r.t !== null && r.t !== undefined ? r.t.toFixed(1) : (r.tNullLabel || '—');

        parts.push(drawStreamBadge(r.n, colNum, cy, badgeColors[r.n] || th.cold, r.active));
        parts.push(`<text x="${colName}" y="${cy}" dominant-baseline="central" font-family="${sans}" font-size="8.4" font-weight="${r.active ? '700' : '500'}" fill="${txtCol}">${esc(r.name)}</text>`);
        parts.push(`<text x="${colM}" y="${cy}" text-anchor="end" dominant-baseline="central" font-family="${mono}" font-size="8.4" font-weight="700" fill="${txtCol}">${mStr}</text>`);
        parts.push(`<text x="${colP}" y="${cy}" text-anchor="end" dominant-baseline="central" font-family="${mono}" font-size="8.4" font-weight="600" fill="${txtCol}">${pStr}</text>`);
        parts.push(`<text x="${colT}" y="${cy}" text-anchor="end" dominant-baseline="central" font-family="${mono}" font-size="8.4" font-weight="600" fill="${txtCol}">${tStr}</text>`);
        parts.push(`<text x="${colNote}" y="${cy}" dominant-baseline="central" font-family="${sans}" font-size="8.0" fill="${subCol}">${esc(r.note)}</text>`);
      });
    };

    renderHalf(leftRows, x0 + 2);
    const rightX = x0 + halfW + 8;
    parts.push(`<line x1="${x0 + halfW + 5}" y1="${yTop + hdrH}" x2="${x0 + halfW + 5}" y2="${yTop + totalH}" stroke="#cbd5e1" stroke-width="1.0"/>`);
    renderHalf(rightRows, rightX);

    return { svg: parts.join('\n'), height: totalH };
  }

  // =========================================================================
  // 1. COMPREHENSIVE NUMBERED PLANAR PFD (+ COLD-END BYPASS, HRS & STREAM TABLE)
  // =========================================================================
  function buildPlanarPFD(d, state, { exportMode = false, compact = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, sw = th.strokeW, vis = state.vis || {};
    const showHrs = vis.heatRejection !== false;
    const showTopBanner = vis.topBanner !== false;
    const showLegend = !compact && vis.legend !== false;
    const showStreamTable = !compact && vis.streamTable !== false;
    const gFs = (typeof state.fontScale === 'number' ? state.fontScale : 100) / 100;
    const gSubFs = (typeof state.subFontScale === 'number' ? state.subFontScale : 100) / 100;
    const rBox = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1320;
    const pIdx = d.p;
    const isP0 = pIdx === 0, isP10 = pIdx === 10, isFired = pIdx >= 1, isBleed = d.extraction > 0.01, isPump = d.pumpMW > 0.01;
    const qAsu = getQAsuMW(state), qAsuStr = fmtQ(qAsu);
    const bnd = getBoundaryStreams(d, state);
    const hrs = bnd.hrs;
    const isPass1Active = hrs.n184 > 0.01;
    const isColdEndActive = bnd.isColdEndActive;   // P9-P10: Cooling (HRS P1) + Separator + V-CUS active
    const isColdBypassOpen = bnd.isColdBypassOpen; // P0-P8: Direct post-Recuperator bypass to Comp. suction
    const isPass3Active = hrs.icTot > 0.01;
    const activePumpICCount = d.activePumpStages >= 3 ? 2 : (d.activePumpStages === 2 ? 1 : 0);
    const out = [], boxMap = {};

    // Compute dynamic canvas height (with or without HRS and Live Stream Table)
    const diagramBaseBot = showHrs ? 794 : 596;
    const streamTblY = diagramBaseBot + 8;
    const streamTblObj = showStreamTable ? drawStreamTable(streamTblY, W, bnd, d, th, gFs) : null;
    const footY = showStreamTable ? (streamTblY + streamTblObj.height + 8) : (diagramBaseBot + 8);
    const H = compact ? (showHrs ? 798 : 604) : (vis.basisNote !== false ? (footY + 42) : (footY + 8));

    // Resolve every equipment box around its center
    const B = {};
    Object.keys(DEFAULT_BOXES).forEach(id => {
      B[id] = resolveBox(state, id);
      boxMap[id] = { x: B[id].x, y: B[id].y, w: Math.round(B[id].w), h: Math.round(B[id].h), autoW: B[id].autoW, autoH: B[id].autoH };
    });

    if (!showHrs) {
      const lg = B.eq_legend;
      lg.h = Math.min(lg.h, 230);
      lg.y = 354; lg.top = lg.y; lg.bot = lg.y + lg.h; lg.cy = lg.y + lg.h / 2;
      boxMap.eq_legend = { x: lg.x, y: lg.y, w: Math.round(lg.w), h: Math.round(lg.h), autoW: lg.autoW, autoH: 230 };
    }

    const comp = B.eq_comp, motor = B.eq_motor;
    const minMotorTop = comp.bot + 24;
    if (motor.top < minMotorTop) {
      motor.top = minMotorTop; motor.y = minMotorTop; motor.bot = motor.top + motor.h; motor.cy = motor.top + motor.h / 2;
      boxMap.eq_motor = { x: motor.x, y: motor.y, w: Math.round(motor.w), h: Math.round(motor.h), autoW: motor.autoW, autoH: motor.autoH };
    }

    // Resolve the 3 internal Recuperator sub-zones (ports re-anchor dynamically on resize)
    const rec = B.eq_recup;
    const zGap = 8, zHdr = 30;
    const zAvailH = Math.max(108, rec.h - zHdr - 12);
    const zAutoW = Math.max(100, Math.round(rec.w - 22));
    const zAutoH1 = Math.round((zAvailH - zGap * 2) * 0.31);
    const zAutoH2 = Math.round((zAvailH - zGap * 2) * 0.35);
    const zAutoH3 = Math.max(36, Math.round(zAvailH - zGap * 2 - zAutoH1 - zAutoH2));

    const resolveZone = (id, autoH, yStart) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || zAutoW, h = ov.h || autoH, x = rec.cx - w / 2;
      const z = { id, x, y: yStart, w, h, cx: rec.cx, cy: yStart + h / 2, top: yStart, bot: yStart + h, autoW: zAutoW, autoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
      boxMap[id] = { x: z.x, y: z.y, w: Math.round(z.w), h: Math.round(z.h), autoW: zAutoW, autoH };
      return z;
    };
    const rzHot  = resolveZone('rz_hot',  zAutoH1, rec.top + zHdr);
    const rzCool = resolveZone('rz_cool', zAutoH2, rzHot.bot + zGap);
    const rzCold = resolveZone('rz_cold', zAutoH3, rzCool.bot + zGap);

    // Resolve the 3 horizontal HRS heat-exchanger pass chambers inside eq_hrs
    const hrsBox = B.eq_hrs, hrsSink = B.eq_hrs_sink;
    const hrsPadX = 12, hrsGapX = 12, hrsHdrH = 24, hrsBusH = 28;
    const hrsInnerW = Math.max(360, hrsBox.w - hrsPadX * 2 - hrsGapX * 2);
    const p3AutoW = Math.round(hrsInnerW * 0.26);
    const p2AutoW = Math.round(hrsInnerW * 0.39);
    const p1AutoW = Math.max(140, hrsInnerW - p3AutoW - p2AutoW);
    const passAutoH = Math.max(70, Math.round(hrsBox.h - hrsHdrH - hrsBusH - 4));
    const passBaseY = hrsBox.top + hrsHdrH;

    const resolveHrsPass = (id, autoX, autoW) => {
      const ov = getSizeOverride(state, id);
      const w = ov.w || autoW, h = ov.h || passAutoH, cx = autoX + autoW / 2, x = cx - w / 2, y = passBaseY + (passAutoH - h) / 2;
      const pObj = { id, x, y, w, h, cx, cy: y + h / 2, top: y, bot: y + h, left: x, right: x + w, autoW, autoH: passAutoH, fsMul: ov.fsMul, subFsMul: ov.subFsMul, hideSub: ov.hideSub };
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
      const metFs = fitFontSize(metTxt, 9.2 * th.fontBump * gFs * hudMet.fsMul, hudMet.w - 18, true);
      out.push(editableWrap('hud_metrics', state, exportMode, hudMet.x, hudMet.y, hudMet.w, hudMet.h,
        `<rect x="${f(hudMet.x)}" y="${f(hudMet.y)}" width="${f(hudMet.w)}" height="${f(hudMet.h)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>` +
        `<text x="${f(hudMet.cx)}" y="${f(hudMet.cy)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(metFs)}" font-weight="600" fill="${th.sub}">${esc(metTxt)}</text>`
      ));
    }

    // ---- PIPES & MECHANICAL SHAFTS ----
    const pipe = (pathD, col, mEnd, dash = '', wMul = 1) =>
      `<path d="${pathD}" fill="none" stroke="${col}" stroke-width="${f(sw * wMul)}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${mEnd ? ` marker-end="url(#${mEnd})"` : ''}/>`;

    const comb = B.eq_comb, turb = B.eq_turb, diff = B.eq_diff, gen = B.eq_gen;
    const sep = B.eq_cooler, pump = B.eq_pump;
    const fuel = B.eq_fuel, lox = B.eq_lox, preheat = B.eq_preheat, asu = B.eq_asu, bleed = B.eq_bleed;

    // 1. SINGLE-SHAFT BRAYTON COUPLING + P0 STARTUP MOTOR SHAFT
    const shaftY = turb.cy;
    const drawCoupling = (xPos, yPos, active = true) =>
      `<rect x="${f(xPos - 4)}" y="${f(yPos - 7.5)}" width="8" height="15" rx="2" fill="${active ? '#e2e8f0' : '#f8fafc'}" stroke="${active ? th.shaft : th.idleStroke}" stroke-width="1.3"/>`;

    if (isP0) {
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="${th.idleStroke}" stroke-width="4.2" stroke-dasharray="6 4"/>`);
    } else {
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="${th.shaft}" stroke-width="6.0"/>`);
      out.push(`<line x1="${f(gen.right)}" y1="${f(shaftY)}" x2="${f(turb.left)}" y2="${f(shaftY)}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    }
    out.push(drawCoupling((gen.right + turb.left) / 2, shaftY, !isP0));

    out.push(`<line x1="${f(turb.right)}" y1="${f(shaftY)}" x2="${f(comp.left)}" y2="${f(shaftY)}" stroke="${th.shaft}" stroke-width="6.0"/>`);
    out.push(`<line x1="${f(turb.right)}" y1="${f(shaftY)}" x2="${f(comp.left)}" y2="${f(shaftY)}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    out.push(drawCoupling((turb.right + comp.left) / 2, shaftY, true));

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

    // 2. ASU BOUNDARY STREAMS: Stream 1 (Ambient Air In) & Stream 2 (N2 Vent Out) on Right of ASU
    const airInY = Math.round(asu.top + asu.h * 0.28);
    const n2OutY = Math.round(asu.top + asu.h * 0.78);
    out.push(pipe(`M 1304 ${f(airInY)} L ${f(asu.right + 2)} ${f(airInY)}`, isP10 ? th.air : th.idleStroke, isP10 ? 'aAir' : 'aIdle', isP10 ? '' : '5 3', 1.15));
    out.push(pipe(`M ${f(asu.right)} ${f(n2OutY)} L 1302 ${f(n2OutY)}`, isP10 ? th.n2 : th.idleStroke, isP10 ? 'aN2' : 'aIdle', isP10 ? '' : '5 3', 1.05));

    // 3. LEFT FEEDS: Stream 3 (Pipeline NG In) -> Fuel Comp -> Stream 4 (Comp CH4) + LOX (Stream 5 at P1-P9) + Preheat
    out.push(pipe(`M 14 ${f(fuel.cy)} L ${f(fuel.left - 2)} ${f(fuel.cy)}`, isFired ? th.fuel : th.idleStroke, isFired ? 'aFuel' : 'aIdle', isFired ? '' : '5 3'));
    const feedMidX = Math.round((Math.max(fuel.right, lox.right, preheat.right) + comb.left) / 2);
    out.push(pipe(`M ${f(fuel.right)} ${f(fuel.cy)} L ${feedMidX} ${f(fuel.cy)} L ${feedMidX} ${f(comb.top + comb.h * 0.24)} L ${f(comb.left - 2)} ${f(comb.top + comb.h * 0.24)}`, isFired ? th.fuel : th.idleStroke, isFired ? 'aFuel' : 'aIdle', isFired ? '' : '5 3'));
    out.push(pipe(`M ${f(lox.right)} ${f(lox.cy)} L ${f(comb.left - 2)} ${f(lox.cy)}`, (isFired && !isP10) ? th.o2 : th.idleStroke, (isFired && !isP10) ? 'aO2' : 'aIdle', (isFired && !isP10) ? '' : '5 3'));
    out.push(pipe(`M ${f(preheat.right)} ${f(preheat.cy)} L ${feedMidX} ${f(preheat.cy)} L ${feedMidX} ${f(comb.bot - comb.h * 0.22)} L ${f(comb.left - 2)} ${f(comb.bot - comb.h * 0.22)}`, isP0 ? th.heat : th.idleStroke, isP0 ? 'aHeat' : 'aIdle', isP0 ? '' : '5 3'));

    // 4. Stream 5 (Online ASU O2 -> Combustor Top)
    const o2LaneY = Math.max(60, Math.min(asu.bot - 10, comb.top - 26));
    out.push(pipe(`M ${f(asu.left)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(o2LaneY)} L ${f(comb.cx)} ${f(comb.top - 2)}`, isP10 ? th.o2 : th.idleStroke, isP10 ? 'aO2' : 'aIdle', isP10 ? '' : '6 4'));

    // 5. HOT GAS SPINE: Stream 7 (Comb -> Turb) -> Stream 9 (S6 -> Diff) -> Stream 10 (Diff -> Recup Hot Pass)
    const tInX = Math.max(Math.round(comb.right + 16), Math.round(turb.left + turb.w * 0.34));
    const tInY = Math.round(turb.top + turb.h * 0.14);
    const tExX = Math.round(turb.right - turb.w * 0.16);
    const tExY = Math.round(turb.top + turb.h * 0.04);
    out.push(pipe(`M ${f(comb.right)} ${f(comb.cy + 14)} L ${tInX} ${f(comb.cy + 14)} L ${tInX} ${f(tInY - 2)}`, isFired ? th.hot : th.warm, 'aHot', '', 1.25));
    out.push(pipe(`M ${tExX} ${f(tExY)} L ${tExX} ${f(diff.cy)} L ${f(diff.left - 2)} ${f(diff.cy)}`, th.diffuser, 'aDiff', '', 1.2));

    const diffDogX = Math.round(diff.right + 28);
    const hotPortY = rzHot.cy;
    out.push(pipe(buildHorizDogleg(diff.right, diff.cy, rec.left - 2, hotPortY, diffDogX), isFired ? th.warm : th.cold, 'aWarm', '', 1.2));

    // 6. Stream 6 (Diluent CO2: Recup Top-Left -> Combustor Right)
    const dilLaneY = Math.max(o2LaneY + 42, Math.min(comb.top + 16, diff.top - 30));
    const recDilX = Math.round(rec.left + 26);
    out.push(pipe(`M ${recDilX} ${f(rec.top)} L ${recDilX} ${f(dilLaneY)} L ${f(comb.right + 2)} ${f(dilLaneY)}`, th.warm, 'aWarm', '', 1.15));

    // 7. Stream 8 (400 C Blade Coolant: Recup Zone 2 Upper Port -> Turbine Top)
    const coolPortY = Math.round(rzCool.top + Math.min(14, rzCool.h * 0.25));
    const coolLaneY = Math.round((diff.bot + comp.top) / 2) + 4;
    const coolStepX = Math.round(rec.left - 20);
    const tCoolX = Math.round(turb.cx + 14);
    const tCoolY = Math.round(turb.top + turb.h * 0.10);
    const coolPath = Math.abs(coolPortY - coolLaneY) <= 3
      ? `M ${f(rec.left)} ${f(coolLaneY)} L ${tCoolX} ${f(coolLaneY)} L ${tCoolX} ${f(tCoolY - 2)}`
      : `M ${f(rec.left)} ${f(coolPortY)} L ${f(coolStepX)} ${f(coolPortY)} L ${f(coolStepX)} ${f(coolLaneY)} L ${tCoolX} ${f(coolLaneY)} L ${tCoolX} ${f(tCoolY - 2)}`;
    out.push(pipe(coolPath, th.cold, 'aCold', '5 3', 1.0));

    // 8. EXCLUSIVE INTERNAL HEAT INTEGRATION -> MULTI-STREAM RECUPERATOR (NOT IN HRS)
    const compHeatPortY = Math.round(rzCool.top + rzCool.h * 0.72);
    const compHeatMidX = Math.round((comp.right + rec.left) / 2);
    if (vis.thermalInt !== false) {
      out.push(pipe(`M ${f(asu.cx)} ${f(asu.bot)} L ${f(asu.cx)} ${f(rec.top - 2)}`, isP10 ? th.heat : th.idleStroke, isP10 ? 'aHeat' : 'aIdle', '5 3', 1.2));
      out.push(pipe(buildHorizDogleg(comp.right, comp.cy, rec.left - 2, compHeatPortY, compHeatMidX), th.heat, 'aHeat', '5 3', 1.1));
    }

    // 9. COLD-END ROUTING WITH EXPLICIT POST-RECUPERATOR BYPASS (P0-P8) vs. HRS P1 + SEPARATOR + V-CUS (P9-P10)
    const upperFloorY = Math.max(turb.bot, motor.bot);
    const hpLaneY = Math.round(upperFloorY + (pump.top - upperFloorY) * 0.44); // ~446: leaves clean corridor below for bypass
    const hpTurnX = Math.min(256, Math.round(pump.left - 44));
    const hpEnterX = Math.round(rec.left - 22);
    const recColdInY = rzCold.cy;

    const compSucX = clampRange(Math.max(comp.right - 14, motor.right + 14), motor.right + 12, Math.min(comp.right - 6, 766));
    const compSucRiseX = Math.min(Math.round(sep.left - 62), 786);
    const compSucTurnY = Math.round(Math.min(motor.top - 14, comp.bot + 20));
    const compSucEndY = compBotAtX(compSucX);

    const compDropX = clampRange(Math.min(comp.left + 26, motor.left - 12), hrsP2.left + 84, hrsP2.right - 22);
    const compDropStartY = compBotAtX(compDropX);

    const recDropX = clampRange(
      Math.round((sep.right + bleed.left) / 2),
      Math.max(rec.left + 40, hrsP1.left + 72),
      Math.min(rec.right - 18, hrsP1.right - 16)
    );
    const p1OutX = clampRange(sep.cx, hrsP1.left + 18, recDropX - 54);
    const bypassY = Math.round((Math.max(hpLaneY, rec.bot + 16) + sep.top) / 2); // ~472: clear of hpLaneY & sep.top

    let p2UpX = 548, p3DropX = pump.cx - 34, p3RetX = pump.cx + 34;

    // 9a. Stream 11 upper segment: Recuperator cold exit -> 3-way diverter valve (always active)
    out.push(pipe(`M ${f(recDropX)} ${f(rec.bot)} L ${f(recDropX)} ${f(bypassY - 8.5)}`, th.cold, '', '', 1.18));

    // 9b. Post-Recuperator Cold-End Bypass Pipe: 3-way diverter valve -> T-junction on Comp. Suction (active P0-P8, dashed/grey P9-P10)
    out.push(pipe(
      `M ${f(recDropX - 8.5)} ${f(bypassY)} L ${f(compSucRiseX + 5)} ${f(bypassY)}`,
      isColdBypassOpen ? th.cold : th.idleStroke,
      isColdBypassOpen ? 'aCold' : 'aIdleSm',
      isColdBypassOpen ? '' : '5 3',
      isColdBypassOpen ? 1.18 : 0.95
    ));

    if (showHrs) {
      // 9c. Diverter -> HRS Pass 1 inlet (bypassed/dashed P0-P8, active P9-P10)
      out.push(pipe(
        `M ${f(recDropX)} ${f(bypassY + 8.5)} L ${f(recDropX)} ${f(hrsP1.top)}`,
        isColdEndActive ? th.cold : th.idleStroke,
        isColdEndActive ? 'aColdSm' : 'aIdleSm',
        isColdEndActive ? '' : '5 3',
        isColdEndActive ? 1.15 : 0.95
      ));

      // 9d. Stream 12: HRS Pass 1 left outlet -> Water & CO2 Separator bottom (bypassed/dashed P0-P8, active P9-P10)
      out.push(pipe(
        `M ${f(p1OutX)} ${f(hrsP1.top)} L ${f(p1OutX)} ${f(sep.bot + 2)}`,
        isColdEndActive ? th.cold : th.idleStroke,
        isColdEndActive ? 'aCold' : 'aIdle',
        isColdEndActive ? '' : '5 3',
        isColdEndActive ? 1.18 : 0.95
      ));

      // 9e. Stream 13: Water & CO2 Separator right -> ASME bridge-hop over recDropX -> V-CUS Export (closed/dashed P0-P8, active P9-P10)
      const bleedPathD = `M ${f(sep.right)} ${f(sep.cy)}` + buildHoppedHorizontalSegment(sep.right, bleed.left - 2, sep.cy, [recDropX], 7);
      out.push(`<path d="${bleedPathD}" fill="none" stroke="${th.bg}" stroke-width="${f(sw * 2.3)}" stroke-linejoin="round"/>`);
      out.push(pipe(bleedPathD, isBleed ? th.bleed : th.idleStroke, isBleed ? 'aBleed' : 'aIdle', isBleed ? '' : '5 3', isBleed ? 1.12 : 0.95));

      // 9f. Stream 14 lower segment: Separator left -> T-junction on Comp. Suction (bypassed/dashed P0-P8, active P9-P10)
      out.push(pipe(
        `M ${f(sep.left)} ${f(sep.cy)} L ${f(compSucRiseX)} ${f(sep.cy)} L ${f(compSucRiseX)} ${f(bypassY + 4)}`,
        isColdEndActive ? th.cold : th.idleStroke,
        '',
        isColdEndActive ? '' : '5 3',
        isColdEndActive ? 1.18 : 0.95
      ));

      // 9g. Stream 14 upper segment: T-junction -> Main CO2 Compressor Suction (ALWAYS ACTIVE across P0-P10)
      out.push(pipe(
        `M ${f(compSucRiseX)} ${f(bypassY)} L ${f(compSucRiseX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucEndY + 2)}`,
        th.cold, 'aCold', '', 1.18
      ));

      // 9h. Stream 15: Main CO2 Compressor Discharge -> HRS Pass 2 right inlet (80-bar Liquefaction)
      p2UpX = clampRange(548, hrsP2.left + 18, Math.min(compDropX - 56, hrsP2.right - 68));
      out.push(pipe(`M ${f(compDropX)} ${f(compDropStartY)} L ${f(compDropX)} ${f(hrsP2.top)}`, th.warm, 'aWarm', '', 1.18));

      // 9i. Stream 16: HRS Pass 2 left outlet -> 3-Stage sCO2 Pump Suction (80 bar / 15 C liquid)
      out.push(pipe(`M ${f(p2UpX)} ${f(hrsP2.top)} L ${f(p2UpX)} ${f(pump.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.22));

      // 9j. Pass 3: sCO2 Pump Intercooling Loop
      p3DropX = clampRange(pump.cx - 34, hrsP3.left + 16, hrsP3.right - 54);
      p3RetX = clampRange(pump.cx + 34, p3DropX + 42, hrsP3.right - 16);
      out.push(pipe(`M ${f(p3DropX)} ${f(pump.bot)} L ${f(p3DropX)} ${f(hrsP3.top)}`, isPass3Active ? th.dense : th.idleStroke, isPass3Active ? 'aDenseSm' : 'aIdleSm', isPass3Active ? '' : '4 3', 1.05));
      out.push(pipe(`M ${f(p3RetX)} ${f(hrsP3.top)} L ${f(p3RetX)} ${f(pump.bot + 2)}`, isPass3Active ? th.cold : th.idleStroke, isPass3Active ? 'aCold' : 'aIdle', isPass3Active ? '' : '4 3', 1.05));
    } else {
      // Fallback if HRS layer is toggled OFF: bypass & separator routing still remains physically accurate
      const sepFeedY = Math.min(sep.top - 8, Math.max(bypassY + 12, sep.top - 10));
      out.push(pipe(
        `M ${f(recDropX)} ${f(bypassY + 8.5)} L ${f(recDropX)} ${f(sepFeedY)} L ${f(sep.cx)} ${f(sepFeedY)} L ${f(sep.cx)} ${f(sep.top - 2)}`,
        isColdEndActive ? th.cold : th.idleStroke,
        isColdEndActive ? 'aCold' : 'aIdle',
        isColdEndActive ? '' : '5 3',
        isColdEndActive ? 1.15 : 0.95
      ));
      out.push(pipe(`M ${f(sep.right)} ${f(sep.cy)} L ${f(bleed.left - 2)} ${f(bleed.cy)}`, isBleed ? th.bleed : th.idleStroke, isBleed ? 'aBleed' : 'aIdle', isBleed ? '' : '5 3'));
      out.push(pipe(
        `M ${f(sep.left)} ${f(sep.cy)} L ${f(compSucRiseX)} ${f(sep.cy)} L ${f(compSucRiseX)} ${f(bypassY + 4)}`,
        isColdEndActive ? th.cold : th.idleStroke, '', isColdEndActive ? '' : '5 3', isColdEndActive ? 1.15 : 0.95
      ));
      out.push(pipe(
        `M ${f(compSucRiseX)} ${f(bypassY)} L ${f(compSucRiseX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucTurnY)} L ${f(compSucX)} ${f(compSucEndY + 2)}`,
        th.cold, 'aCold', '', 1.18
      ));
      out.push(pipe(`M ${f(compDropX)} ${f(compDropStartY)} L ${f(compDropX)} ${f(pump.cy)} L ${f(pump.right + 2)} ${f(pump.cy)}`, th.dense, 'aDense', '', 1.2));
    }

    // 9k. Crisp 3-Way Diverter Valve Marker & T-Junction Merge Node
    out.push(drawThreeWayDiverterValve(recDropX, bypassY, isColdBypassOpen, th));
    out.push(`<circle cx="${f(compSucRiseX)}" cy="${f(bypassY)}" r="4.0" fill="${th.cold}" stroke="#ffffff" stroke-width="1.4" pointer-events="none"/>`);

    // 10. Stream 17: Pump Discharge (HP CO2) -> Mid-Corridor with ASME Bridge-Hops -> Recuperator Cold Pass
    const hpPathD = `M ${f(pump.left)} ${f(pump.cy)} L ${f(hpTurnX)} ${f(pump.cy)} L ${f(hpTurnX)} ${f(hpLaneY)}` +
      buildHoppedHorizontalSegment(hpTurnX, hpEnterX, hpLaneY, [compDropX, compSucRiseX], 7) +
      ` L ${f(hpEnterX)} ${f(recColdInY)} L ${f(rec.left - 2)} ${f(recColdInY)}`;
    out.push(`<path d="${hpPathD}" fill="none" stroke="${th.bg}" stroke-width="${f(sw * 2.4)}" stroke-linejoin="round"/>`);
    out.push(pipe(hpPathD, isPump ? th.dense : th.cold, isPump ? 'aDense' : 'aCold', '', 1.2));

    // ---- EQUIPMENT BOXES ----
    const drawBox = (id, box, titleTxt, autoSubTxt, fill, stroke, tCol, active = true) => {
      const fCol = active ? fill : th.idleFill, sCol = active ? stroke : th.idleStroke, txtC = active ? tCol : th.idleText;
      const subTxt = getSubText(state, id, autoSubTxt, pIdx);
      const maxW = Math.max(30, box.w - 14);
      const rawFT = fitFontSize(titleTxt, 10.6 * th.fontBump * gFs * box.fsMul, maxW, false);
      const rawFS = subTxt ? fitFontSize(subTxt, 8.5 * th.fontBump * gFs * gSubFs * box.fsMul * box.subFsMul, maxW, true) : 0;
      const lay = layoutTwoLines(box.cy, box.h, rawFT, rawFS, Boolean(subTxt));
      const body = `<rect x="${f(box.x)}" y="${f(box.y)}" width="${f(box.w)}" height="${f(box.h)}" rx="${f(rBox)}" fill="${fCol}" stroke="${sCol}" stroke-width="${f(active ? sw : 1.4)}"${active ? '' : ' stroke-dasharray="5 3"'}/>` +
        `<text x="${f(box.cx)}" y="${f(lay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(lay.fT)}" font-weight="700" fill="${txtC}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(box.cx)}" y="${f(lay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(lay.fS)}" font-weight="500" fill="${active ? th.sub : th.idleText}">${esc(subTxt)}</text>` : '');
      return editableWrap(id, state, exportMode, box.x, box.y, box.w, box.h, body, rBox + 2);
    };

    out.push(drawBox('eq_comb', comb, getLbl(state, 'eq_comb', undefined, pIdx), DEFAULT_LABELS.eq_comb_sub, isFired ? '#fef2f2' : '#f8fafc', isFired ? th.hot : th.boxStroke, th.text, true));

    const genAutoSub = isP0 ? 'OFF (Unloaded)' : (pIdx === 1 ? '0.0 MW (FSNL)' : `${d.grossMW.toFixed(1)} MW Elec.`);
    out.push(drawBox('eq_gen', gen, getLbl(state, 'eq_gen', undefined, pIdx), genAutoSub, '#eff6ff', th.cold, th.text, !isP0));

    // 6-Stage sCO2 Turbine
    const tInset = Math.round(turb.h * 0.20);
    const tTitle = getLbl(state, 'eq_turb', undefined, pIdx);
    const tSub = getSubText(state, 'eq_turb', `η_is=${d.turbineStages[0].eta.toFixed(2)} · ΣW=${d.turbMechMW.toFixed(1)} MW`, pIdx);
    const tMaxW = Math.max(40, turb.w - 18);
    const tLay = layoutTwoLines(turb.cy, turb.h - tInset * 1.4, fitFontSize(tTitle, 11.0 * th.fontBump * gFs * turb.fsMul, tMaxW, false), tSub ? fitFontSize(tSub, 8.8 * th.fontBump * gFs * gSubFs * turb.fsMul * turb.subFsMul, tMaxW, true) : 0, Boolean(tSub));
    out.push(editableWrap('eq_turb', state, exportMode, turb.x, turb.y, turb.w, turb.h,
      `<polygon points="${f(turb.left)},${f(turb.top + tInset)} ${f(turb.right)},${f(turb.top)} ${f(turb.right)},${f(turb.bot)} ${f(turb.left)},${f(turb.bot - tInset)}" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(turb.cx)}" y="${f(tLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(tLay.fT)}" font-weight="800" fill="${th.text}">${esc(tTitle)}</text>` +
      (tSub ? `<text x="${f(turb.cx)}" y="${f(tLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(tLay.fS)}" font-weight="600" fill="${th.sub}">${esc(tSub)}</text>` : '')
    ));

    // Main CO2 Compressor
    const cTitle = getLbl(state, 'eq_comp', undefined, pIdx);
    const cSub = getSubText(state, 'eq_comp', `${d.activeCompStages} Stg · ${d.compMW.toFixed(1)} MW`, pIdx);
    const cMaxW = Math.max(40, comp.w - 16);
    const cLay = layoutTwoLines(comp.cy, comp.h - cInset * 1.4, fitFontSize(cTitle, 10.6 * th.fontBump * gFs * comp.fsMul, cMaxW, false), cSub ? fitFontSize(cSub, 8.6 * th.fontBump * gFs * gSubFs * comp.fsMul * comp.subFsMul, cMaxW, true) : 0, Boolean(cSub));
    out.push(editableWrap('eq_comp', state, exportMode, comp.x, comp.y, comp.w, comp.h,
      `<polygon points="${f(comp.left)},${f(comp.top + cInset)} ${f(comp.right)},${f(comp.top)} ${f(comp.right)},${f(comp.bot)} ${f(comp.left)},${f(comp.bot - cInset)}" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(comp.cx)}" y="${f(cLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(cLay.fT)}" font-weight="800" fill="${th.text}">${esc(cTitle)}</text>` +
      (cSub ? `<text x="${f(comp.cx)}" y="${f(cLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(cLay.fS)}" font-weight="600" fill="${th.sub}">${esc(cSub)}</text>` : '')
    ));

    // Startup Motor (no numerical clutter, active at P0, greyed out P1-P10)
    out.push(drawBox('eq_motor', motor, getLbl(state, 'eq_motor', undefined, pIdx), '', '#fff7ed', th.heat, th.text, isP0));

    // Diffuser
    const dInset = Math.round(diff.h * 0.16);
    const dTitle = getLbl(state, 'eq_diff', undefined, pIdx);
    const dSub = getSubText(state, 'eq_diff', DEFAULT_LABELS.eq_diff_sub, pIdx);
    const dMaxW = Math.max(30, diff.w - 14);
    const dLay = layoutTwoLines(diff.cy, diff.h - dInset * 1.3, fitFontSize(dTitle, 10.4 * th.fontBump * gFs * diff.fsMul, dMaxW, false), dSub ? fitFontSize(dSub, 8.3 * th.fontBump * gFs * gSubFs * diff.fsMul * diff.subFsMul, dMaxW, true) : 0, Boolean(dSub));
    out.push(editableWrap('eq_diff', state, exportMode, diff.x, diff.y, diff.w, diff.h,
      `<polygon points="${f(diff.left)},${f(diff.top + dInset)} ${f(diff.right)},${f(diff.top)} ${f(diff.right)},${f(diff.bot)} ${f(diff.left)},${f(diff.bot - dInset)}" fill="#f5f3ff" stroke="${th.diffuser}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(diff.cx)}" y="${f(dLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(dLay.fT)}" font-weight="800" fill="${th.diffuser}">${esc(dTitle)}</text>` +
      (dSub ? `<text x="${f(diff.cx)}" y="${f(dLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(dLay.fS)}" fill="${th.sub}">${esc(dSub)}</text>` : '')
    ));

    // Multi-Stream Recuperator + 3 Sub-Zones
    const recTitle = getLbl(state, 'eq_recup', undefined, pIdx);
    const recFs = fitFontSize(recTitle, 11.0 * th.fontBump * gFs * rec.fsMul, rec.w - 18, false);
    out.push(editableWrap('eq_recup', state, exportMode, rec.x, rec.y, rec.w, rec.h,
      `<rect x="${f(rec.x)}" y="${f(rec.y)}" width="${f(rec.w)}" height="${f(rec.h)}" rx="${f(Math.min(14, rBox + 2))}" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="${f(rec.cx)}" y="${f(rec.top + 16)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(recFs)}" font-weight="800" fill="${th.text}">${esc(recTitle)}</text>`
    , rBox + 3));

    const drawZone = (z, titleTxt, autoSubTxt, fill, stroke, dash = '') => {
      const subTxt = getSubText(state, z.id, autoSubTxt, pIdx);
      const maxW = Math.max(30, z.w - 12);
      const zLay = layoutTwoLines(z.cy, z.h, fitFontSize(titleTxt, 9.4 * th.fontBump * gFs * z.fsMul, maxW, false), subTxt ? fitFontSize(subTxt, 8.3 * th.fontBump * gFs * gSubFs * z.fsMul * z.subFsMul, maxW, true) : 0, Boolean(subTxt));
      return editableWrap(z.id, state, exportMode, z.x, z.y, z.w, z.h,
        `<rect x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` +
        `<text x="${f(z.cx)}" y="${f(zLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(zLay.fT)}" font-weight="700" fill="${th.text}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(z.cx)}" y="${f(zLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(zLay.fS)}" fill="${th.sub}">${esc(subTxt)}</text>` : '')
      );
    };
    out.push(drawZone(rzHot,  getLbl(state, 'rz_hot', undefined, pIdx),  `In: ${d.texh.toFixed(1)} °C → Out: ${bnd.tRecupExhC.toFixed(1)} °C`, th.zoneHot, th.warm));
    out.push(drawZone(rzCool, getLbl(state, 'rz_cool', undefined, pIdx), isP10 ? `Coolant ${d.tCoolSupply.toFixed(0)} °C · Q_ASU ${qAsuStr} MWth` : `Coolant ${d.tCoolSupply.toFixed(0)} °C · Comp Q_rej`, th.zoneInt, th.heat, '4 2'));
    out.push(drawZone(rzCold, getLbl(state, 'rz_cold', undefined, pIdx), `In: ${bnd.tPumpOutC.toFixed(1)} °C → T_dil: ${d.tDil.toFixed(1)} °C`, th.zoneCold, th.cold));

    // Water & CO2 Separator (BYPASSED / GREYED OUT P0-P8; ACTIVE P9-P10) & 3-Stage sCO2 Pump
    const sepAutoSub = isColdEndActive ? `Split: ${d.extraction.toFixed(1)} / ${d.hpFlow.toFixed(0)} kg/s` : 'BYPASSED (P0–P8 · No Sep.)';
    out.push(drawBox('eq_cooler', sep, getLbl(state, 'eq_cooler', undefined, pIdx), sepAutoSub, '#f0f9ff', th.cold, th.text, isColdEndActive));
    out.push(drawBox('eq_pump', pump, getLbl(state, 'eq_pump', undefined, pIdx), isPump ? `${d.activePumpStages} Stg · ${d.pumpMW.toFixed(1)} MW` : 'IDLE (P_in < 80 bar)', '#f0fdfa', th.dense, th.text, isPump));

    // ---- 3-PASS HEAT REJECTION SYSTEM (HRS) WITH INTERNAL COIL PASSES + COOLING TOWER ----
    if (showHrs) {
      const hrsTitle = getLbl(state, 'eq_hrs', undefined, pIdx);
      const hrsFs = fitFontSize(hrsTitle, 10.4 * th.fontBump * gFs * hrsBox.fsMul, hrsBox.w - 24, false);
      const busY = hrsBox.bot - 11;

      out.push(editableWrap('eq_hrs', state, exportMode, hrsBox.x, hrsBox.y, hrsBox.w, hrsBox.h,
        `<rect x="${f(hrsBox.x)}" y="${f(hrsBox.y)}" width="${f(hrsBox.w)}" height="${f(hrsBox.h)}" rx="${f(Math.min(12, rBox + 2))}" fill="${th.hrsFill}" stroke="${th.hrs}" stroke-width="${f(sw)}"/>` +
        `<text x="${f(hrsBox.cx)}" y="${f(hrsBox.top + 13)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(hrsFs)}" font-weight="800" fill="${th.hrs}">${esc(hrsTitle)}</text>`
      , rBox + 3));

      const drawHrsPassWithCoil = (pObj, titleTxt, autoSubTxt, active, strokeCol, fillCol, coilCfg) => {
        const subTxt = getSubText(state, pObj.id, autoSubTxt, pIdx);
        const fC = active ? fillCol : th.idleFill;
        const sC = active ? strokeCol : th.idleStroke;
        const tC = active ? th.text : th.idleText;
        const subC = active ? strokeCol : th.idleText;

        const coilAreaH = Math.min(34, Math.round(pObj.h * 0.44));
        const coilMidY = pObj.top + Math.round(coilAreaH * 0.56);
        const coilAmp = Math.max(6, Math.round(coilAreaH * 0.27));
        const textTopY = pObj.top + coilAreaH + 2;
        const textAvailH = Math.max(26, pObj.bot - textTopY - 3);
        const textCy = textTopY + textAvailH / 2;

        const maxW = Math.max(30, pObj.w - 14);
        const pLay = layoutTwoLines(textCy, textAvailH, fitFontSize(titleTxt, 9.2 * th.fontBump * gFs * pObj.fsMul, maxW, false), subTxt ? fitFontSize(subTxt, 8.3 * th.fontBump * gFs * gSubFs * pObj.fsMul * pObj.subFsMul, maxW, true) : 0, Boolean(subTxt));

        let coilSvg = '';
        const xIn = clampRange(coilCfg.xIn, pObj.left + 10, pObj.right - 10);
        const xOut = clampRange(coilCfg.xOut, pObj.left + 10, pObj.right - 10);

        if (active) {
          const coilPath = buildCoilPath(xIn, xOut, pObj.top, coilMidY, coilAmp, coilCfg.turns || 5);
          coilSvg += `<path d="${coilPath}" fill="none" stroke="${coilCfg.coilStroke}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
          const midX = (xIn + xOut) / 2;
          const dir = xOut > xIn ? 1 : -1;
          coilSvg += `<polygon points="${f(midX + dir * 4.5)},${f(coilMidY)} ${f(midX - dir * 3.5)},${f(coilMidY - 3.6)} ${f(midX - dir * 3.5)},${f(coilMidY + 3.6)}" fill="${strokeCol}"/>`;
          coilSvg += `<circle cx="${f(xIn)}" cy="${f(pObj.top)}" r="2.8" fill="${coilCfg.inCol || strokeCol}"/>`;
          coilSvg += `<circle cx="${f(xOut)}" cy="${f(pObj.top)}" r="2.8" fill="${coilCfg.outCol || strokeCol}"/>`;
        } else {
          const coilPathIdle = buildCoilPath(xIn, xOut, pObj.top, coilMidY, Math.max(4, coilAmp - 2), coilCfg.turns || 5);
          coilSvg += `<path d="${coilPathIdle}" fill="none" stroke="${th.idleStroke}" stroke-width="1.6" stroke-dasharray="4 3" stroke-linejoin="round"/>`;
          coilSvg += `<circle cx="${f(xIn)}" cy="${f(pObj.top)}" r="2.2" fill="${th.idleStroke}"/>`;
          coilSvg += `<circle cx="${f(xOut)}" cy="${f(pObj.top)}" r="2.2" fill="${th.idleStroke}"/>`;
        }

        const divLine = `<line x1="${f(pObj.left + 8)}" y1="${f(textTopY - 1)}" x2="${f(pObj.right - 8)}" y2="${f(textTopY - 1)}" stroke="${active ? '#e2e8f0' : '#f1f5f9'}" stroke-width="0.9"/>`;

        return editableWrap(pObj.id, state, exportMode, pObj.x, pObj.y, pObj.w, pObj.h,
          `<rect x="${f(pObj.x)}" y="${f(pObj.y)}" width="${f(pObj.w)}" height="${f(pObj.h)}" rx="${f(Math.max(4, rBox - 2))}" fill="${fC}" stroke="${sC}" stroke-width="${active ? '1.5' : '1.1'}"${active ? '' : ' stroke-dasharray="4 3"'}/>` +
          coilSvg + divLine +
          `<text x="${f(pObj.cx)}" y="${f(pLay.yT)}" text-anchor="middle" dominant-baseline="central" font-family="${sans}" font-size="${f(pLay.fT)}" font-weight="700" fill="${tC}">${esc(titleTxt)}</text>` +
          (subTxt ? `<text x="${f(pObj.cx)}" y="${f(pLay.yS)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="${f(pLay.fS)}" font-weight="700" fill="${subC}">${esc(subTxt)}</text>` : '')
        );
      };

      const p3Sub = isPass3Active ? `${hrs.icTot.toFixed(1)} MWth · ${activePumpICCount} IC${activePumpICCount > 1 ? 's' : ''} (→15°C)` : '0.0 MWth · Idle (0P)';
      const p2Sub = `${hrs.n191.toFixed(1)} MWth · ${hrs.n188.toFixed(1)}→15.0 °C`;
      const p1Sub = isPass1Active ? `${hrs.n184.toFixed(1)} MWth · ${bnd.tRecupExhC.toFixed(1)}→${bnd.tCompSucC.toFixed(1)} °C` : '0.00 MWth · BYPASSED (P0–P8)';

      out.push(drawHrsPassWithCoil(hrsP3, getLbl(state, 'hrs_p3', undefined, pIdx), p3Sub, isPass3Active, th.dense, th.hrsPassFill, { xIn: p3DropX, xOut: p3RetX, coilStroke: th.dense, inCol: th.dense, outCol: th.cold, turns: 4 }));
      out.push(drawHrsPassWithCoil(hrsP2, getLbl(state, 'hrs_p2', undefined, pIdx), p2Sub, true, th.hrs, th.hrsPassFill, { xIn: compDropX, xOut: p2UpX, coilStroke: 'url(#gradLiq)', inCol: th.warm, outCol: th.dense, turns: 6 }));
      out.push(drawHrsPassWithCoil(hrsP1, getLbl(state, 'hrs_p1', undefined, pIdx), p1Sub, isPass1Active, th.cold, th.hrsPassFill, { xIn: recDropX, xOut: p1OutX, coilStroke: th.cold, inCol: th.cold, outCol: th.cold, turns: 5 }));

      const busStartX = isPass3Active ? hrsP3.cx : hrsP2.cx;
      if (isPass3Active) out.push(drawWavyHeatDown(hrsP3.cx, hrsP3.bot + 1, busY - 1, th.heat));
      out.push(drawWavyHeatDown(hrsP2.cx - 14, hrsP2.bot + 1, busY - 1, th.heat));
      out.push(drawWavyHeatDown(hrsP2.cx + 14, hrsP2.bot + 1, busY - 1, th.heat));
      if (isPass1Active) out.push(drawWavyHeatDown(hrsP1.cx, hrsP1.bot + 1, busY - 1, th.heat));

      out.push(pipe(`M ${f(busStartX)} ${f(busY)} L ${f(hrsSink.left - 3)} ${f(busY)}`, th.heat, 'aHeat', '', 1.25));
      out.push(`<text x="${f(hrsBox.right - 8)}" y="${f(busY - 6)}" text-anchor="end" font-family="${mono}" font-size="8.0" font-weight="700" fill="${th.heat}">Q_rej →</text>`);

      const sinkTitle = getLbl(state, 'eq_hrs_sink', undefined, pIdx);
      const sinkSub = getSubText(state, 'eq_hrs_sink', `ΣQ_HRS = ${hrs.hrsTot.toFixed(1)} MWth`, pIdx);
      out.push(drawCoolingTowerBox(hrsSink, state, exportMode, sinkTitle, sinkSub, th, gFs, gSubFs, rBox));
    }

    // External Utilities: Fuel Comp, LOX, Preheat, Integrated ASU, V-CUS Export
    out.push(drawBox('eq_fuel', fuel, getLbl(state, 'eq_fuel', undefined, pIdx), isFired ? `${d.fuel.toFixed(2)} kg/s · ${d.pMax.toFixed(0)} bar · ${bnd.fc.tout.toFixed(0)} °C` : 'OFF (0 kg/s)', '#fffbeb', th.fuel, th.text, isFired));
    out.push(drawBox('eq_lox', lox, getLbl(state, 'eq_lox', undefined, pIdx), (isFired && !isP10) ? `${d.o2.toFixed(1)} kg/s · ${bnd.pCombBar.toFixed(0)} bar · 15 °C` : (isP10 ? 'STANDBY (ASU ON)' : 'OFF'), '#f0fdfa', th.o2, th.text, isFired && !isP10));
    out.push(drawBox('eq_preheat', preheat, getLbl(state, 'eq_preheat', undefined, pIdx), isP0 ? `ACTIVE · ${d.qPreheatMW.toFixed(2)} MW` : 'OFF (Fired)', '#fff7ed', th.heat, th.text, isP0));
    out.push(drawBox('eq_asu', asu, getLbl(state, 'eq_asu', undefined, pIdx), isP10 ? `ONLINE · O₂ ${d.o2.toFixed(1)} kg/s · Q_ASU ${qAsuStr} MWth` : 'DECOUPLED / STANDBY', '#f0f9ff', th.cold, th.text, isP10));
    out.push(drawBox('eq_bleed', bleed, getLbl(state, 'eq_bleed', undefined, pIdx), isBleed ? `OPEN · ${d.extraction.toFixed(2)} kg/s (= CH₄+O₂)` : 'CLOSED (0.00 kg/s)', '#fff1f2', th.bleed, th.text, isBleed));

    // ---- UPGRADED PROCESS & SYMBOL LEGEND CARD ----
    if (showLegend) {
      out.push(drawLegendCard(B.eq_legend, state, exportMode, th, gFs, gSubFs, rBox, showHrs));
    }

    // ---- NUMBERED STREAM TELEMETRY PILLS (ALL 17 BOUNDARY STREAMS + COLD-END BYPASS PILL) ----
    if (vis.telemetryPills !== false) {
      // Streams 1 & 2: Ambient Air into ASU & N2 Vent out of ASU
      out.push(drawPill('st_air', state, exportMode, 1216, 26, isP10 ? `Air: ${bnd.airFlow.toFixed(1)} kg/s` : 'Air: 0.0 kg/s', isP10 ? '1.01 bar · 9.0 °C' : 'Standby (1.01 bar)', isP10 ? th.air : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx, 1, isP10));
      out.push(drawPill('st_n2',  state, exportMode, 1216, 62, isP10 ? `N₂: ${bnd.n2Flow.toFixed(1)} kg/s` : 'N₂: 0.0 kg/s', isP10 ? '1.0 bar Vent' : 'Standby', isP10 ? th.n2 : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx, 2, isP10));

      // Streams 3 & 4: NG Feed In & Compressed CH4 badges
      out.push(drawStreamBadge(3, 34, fuel.cy, th.fuel, isFired));
      out.push(`<text x="34" y="${f(fuel.cy - 14)}" text-anchor="middle" font-family="${mono}" font-size="7.4" font-weight="700" fill="${isFired ? th.fuel : th.idleText}">70b·15°C</text>`);
      out.push(drawStreamBadge(4, feedMidX, Math.round((fuel.cy + comb.top + comb.h * 0.24) / 2), th.fuel, isFired));

      // Stream 5: O2 Oxidizer
      if (isP10) {
        out.push(drawPill('st_o2', state, exportMode, 608, o2LaneY, `O₂: ${d.o2.toFixed(1)} kg/s`, `${bnd.pCombBar.toFixed(0)} bar · 15.0 °C`, th.o2, th, boxMap, gFs, gSubFs, pIdx, 5, true));
      } else {
        out.push(drawStreamBadge(5, Math.round((lox.right + comb.left) / 2), lox.cy, th.o2, isFired));
      }

      // Streams 6, 7, 8, 9, 10: Upper Hot Cycle & Recuperator Spine
      out.push(drawPill('st_dil',   state, exportMode, 540, dilLaneY, `${d.tDil.toFixed(1)} °C · ${bnd.pCombBar.toFixed(0)} bar`, `${d.dilFlow.toFixed(0)} kg/s Diluent`, th.warm, th, boxMap, gFs, gSubFs, pIdx, 6, true));
      out.push(drawPill('st_tit',   state, exportMode, tInX, Math.round((comb.cy + 14 + tInY) / 2), `${d.tin.toFixed(1)} °C · ${d.pin.toFixed(0)} bar`, `${bnd.mTurbIn.toFixed(0)} kg/s TIT`, th.hot, th, boxMap, gFs, gSubFs, pIdx, 7, true));
      out.push(drawPill('st_blade', state, exportMode, Math.round((diff.right + rec.left) / 2), coolLaneY, `${d.tCoolSupply.toFixed(0)} °C · ${bnd.pCombBar.toFixed(0)} bar`, `${d.coolFlow.toFixed(1)} kg/s Cool.`, th.cold, th, boxMap, gFs, gSubFs, pIdx, 8, true));
      out.push(drawPill('st_s6',    state, exportMode, Math.round((tExX + diff.left) / 2), diff.cy, `${d.s6OutT.toFixed(0)} °C · ${d.s6OutP.toFixed(1)} bar`, `${d.exhFlow.toFixed(0)} kg/s (S6)`, th.diffuser, th, boxMap, gFs, gSubFs, pIdx, 9, true));
      out.push(drawPill('st_exh',   state, exportMode, Math.round((diffDogX + rec.left) / 2), Math.round(Math.min(diff.cy + 4, hotPortY - 14)), `${d.texh.toFixed(0)} °C · ${d.pexh.toFixed(1)} bar`, `${d.exhFlow.toFixed(0)} kg/s Exh.`, th.warm, th, boxMap, gFs, gSubFs, pIdx, 10, true));

      // Streams 11, Bypass, 12, 13, 14, 15, 16, 17: Complete Cold-End
      const recOutPillY = Math.round((rec.bot + bypassY - 14) / 2);
      const bypassPillX = Math.round((compSucRiseX + recDropX) / 2);
      const sucPillX = Math.round((motor.right + hpEnterX) / 2);
      const sucPillY = Math.round((compSucTurnY + hpLaneY) / 2);

      // Stream 11: Recuperator Cold Exhaust -> 3-Way Diverter Valve
      out.push(drawPill('st_rec_exh', state, exportMode, recDropX, recOutPillY, `${bnd.tRecupExhC.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar`, `${d.exhFlow.toFixed(0)} kg/s Rec. Out`, th.cold, th, boxMap, gFs, gSubFs, pIdx, 11, true));

      // Explicit Cold-End Bypass Pill (Active P0-P8, Closed/Greyed P9-P10)
      out.push(drawPill(
        'st_bypass', state, exportMode, bypassPillX, bypassY,
        isColdBypassOpen ? 'Bypass OPEN · Direct' : 'Bypass CLOSED',
        isColdBypassOpen ? `${bnd.tRecupExhC.toFixed(1)}°C · ${d.pexh.toFixed(1)}b · ${d.exhFlow.toFixed(0)} kg/s` : 'Via HRS P1 & Separator',
        isColdBypassOpen ? th.cold : th.idleStroke,
        th, boxMap, gFs, gSubFs, pIdx, null, isColdBypassOpen
      ));

      // Stream 14: Main CO2 Compressor Suction (always active on upper suction riser above T-junction)
      out.push(drawPill(
        'st_comp_suc', state, exportMode, sucPillX, sucPillY,
        `${bnd.tCompSucC.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar`,
        isColdEndActive ? `${d.hpFlow.toFixed(0)} kg/s Dry CO₂` : `${d.hpFlow.toFixed(0)} kg/s Direct CO₂`,
        th.cold, th, boxMap, gFs, gSubFs, pIdx, 14, true
      ));

      // Stream 17: HP CO2 Pump Discharge -> Recuperator Cold Pass
      out.push(drawPill('st_hp_cold', state, exportMode, 464, hpLaneY, `${bnd.tPumpOutC.toFixed(1)} °C · ${d.pMax.toFixed(0)} bar`, `${d.hpFlow.toFixed(0)} kg/s HP CO₂`, th.dense, th, boxMap, gFs, gSubFs, pIdx, 17, true));
      out.push(drawPill('st_shaft',   state, exportMode, (turb.right + comp.left) / 2, shaftY + 28, isP0 ? 'Motoring Shaft' : 'Common Shaft', `W_c: ${d.compMW.toFixed(1)} MW`, th.shaft, th, boxMap, gFs, gSubFs, pIdx, null, true));

      if (showHrs) {
        const hrsGapY = Math.round((Math.max(pump.bot, sep.bot) + hrsBox.top) / 2);
        // Stream 12: Cooled Exhaust HRS Pass 1 -> Separator (BYPASSED P0-P8, ACTIVE P9-P10)
        out.push(drawPill(
          'st_hrs_p1', state, exportMode, p1OutX, hrsGapY,
          isColdEndActive ? `${bnd.tCompSucC.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar` : 'BYPASSED (P0–P8)',
          isColdEndActive ? `${d.exhFlow.toFixed(0)} kg/s (Q ${hrs.n184.toFixed(1)})` : '0.0 kg/s · Q 0.0 MWth',
          isColdEndActive ? th.cold : th.idleStroke,
          th, boxMap, gFs, gSubFs, pIdx, 12, isColdEndActive
        ));
        // Stream 13: Separator -> V-CUS Export (BYPASSED P0-P8, ACTIVE P9-P10)
        out.push(drawPill(
          'st_bleed', state, exportMode, bleed.cx, bleed.top - 28,
          isBleed ? `${d.extraction.toFixed(2)} kg/s (CH₄+O₂)` : 'BYPASSED (0.00 kg/s)',
          isBleed ? `${d.pexh.toFixed(1)} bar · ${bnd.tCompSucC.toFixed(1)} °C` : 'V-CUS CLOSED (P0–P8)',
          isBleed ? th.bleed : th.idleStroke,
          th, boxMap, gFs, gSubFs, pIdx, 13, isBleed
        ));
        // Stream 15: Main CO2 Compressor Discharge -> HRS Pass 2
        out.push(drawPill('st_comp_dis', state, exportMode, compDropX, 540, `${hrs.n188.toFixed(1)} °C · 80.0 bar`, `${d.hpFlow.toFixed(0)} kg/s Comp. Out`, th.warm, th, boxMap, gFs, gSubFs, pIdx, 15, true));
        // Stream 16: HRS Pass 2 Liquefied CO2 -> Pump Suction
        out.push(drawPill('st_80bar',    state, exportMode, Math.round((p2UpX + compDropX) / 2), hrsGapY, `15.0 °C · 80.0 bar`, `${d.hpFlow.toFixed(0)} kg/s Liq. (${hrs.n191.toFixed(0)} MW)`, th.dense, th, boxMap, gFs, gSubFs, pIdx, 16, true));
        // Pass 3: Pump Intercooling Loop
        out.push(drawPill('st_pump_ic',  state, exportMode, Math.round((p3DropX + p3RetX) / 2), hrsGapY, isPass3Active ? `Pump IC: ${hrs.icTot.toFixed(1)} MW` : 'Pump IC: 0.0 MW', isPass3Active ? `${activePumpICCount} Active IC${activePumpICCount > 1 ? 's' : ''}` : 'Idle (0P)', isPass3Active ? th.dense : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx, null, isPass3Active));
      } else {
        out.push(drawPill('st_bleed',    state, exportMode, bleed.cx, bleed.top - 28, isBleed ? `${d.extraction.toFixed(2)} kg/s (CH₄+O₂)` : 'BYPASSED (0.00 kg/s)', isBleed ? `${d.pexh.toFixed(1)} bar · ${bnd.tCompSucC.toFixed(1)} °C` : 'V-CUS CLOSED (P0–P8)', isBleed ? th.bleed : th.idleStroke, th, boxMap, gFs, gSubFs, pIdx, 13, isBleed));
        out.push(drawPill('st_80bar',    state, exportMode, Math.round((pump.right + compDropX) / 2), pump.cy + 26, '15.0 °C · 80.0 bar', `${d.hpFlow.toFixed(0)} kg/s Liq.`, th.dense, th, boxMap, gFs, gSubFs, pIdx, 16, true));
      }

      if (vis.thermalInt !== false) {
        const qIntYPos = Math.round((comp.cy + compHeatPortY) / 2);
        out.push(drawPill('st_qint', state, exportMode, compHeatMidX, qIntYPos, `Comp Q: ${d.compQRejTotalMW.toFixed(1)} MW`, '→ Recup. Int.', th.heat, th, boxMap, gFs, gSubFs, pIdx, null, true));

        if (isP10) {
          const asuGap = rec.top - asu.bot;
          const qAsuCy = Math.round((asu.bot + rec.top) / 2);
          const qAsuCx = asuGap >= 40 ? asu.cx : (asu.cx + 92);
          out.push(drawPill('st_qasu', state, exportMode, qAsuCx, qAsuCy, `Q_ASU: ${qAsuStr} MWth`, 'ASU Heat Integration', th.heat, th, boxMap, gFs, gSubFs, pIdx, null, true));
        }
      }
    }

    // ---- LIVE 17-STREAM CONDITIONS TABLE ----
    if (showStreamTable && streamTblObj) {
      out.push(streamTblObj.svg);
    }

    // ---- BOTTOM MODEL BASIS BAR ----
    if (vis.basisNote !== false && !compact) {
      const bBar = B.basis_bar;
      const coldEndBasis = isColdEndActive
        ? 'Post-Cool Separation (HRS P1 + V-CUS = CH₄+O₂)'
        : 'Cold-End Bypass OPEN (HRS P1 & Separator Bypassed)';
      const autoBasis = `Model Basis: Single-Shaft Brayton (Gen ══ Turb ══ Comp) · ${coldEndBasis} · Recup. Int.: Comp Q_rej + Q_ASU (${qAsuStr} MWth @ P10) · External HRS: ${hrs.hrsTot.toFixed(1)} MWth`;
      const basisTxt = getLbl(state, 'basis_bar', autoBasis, pIdx);
      const bFs = fitFontSize(basisTxt, 9.1 * th.fontBump * gFs * gSubFs * bBar.fsMul, bBar.w - 24, true);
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
    const W = 1280, H = showHrs ? 848 : 768, pw = 612, ph = showHrs ? 396 : 356;
    const row2Y = showHrs ? 434 : 394;
    const slots = [
      { d: phases[0],  x: 18,  y: 18,    title: 'A. P0 — Zero-Fuel Motoring (Startup Motor, Cold-End Bypass OPEN)' },
      { d: phases[1],  x: 650, y: 18,    title: 'B. P1 — FSNL Ignition (LOX + Pump ON, Cold-End Bypass OPEN)' },
      { d: phases[9],  x: 18,  y: row2Y, title: 'C. P9 — Base Load (Bypass CLOSED · HRS P1 + Separator + V-CUS ON)' },
      { d: phases[10], x: 650, y: row2Y, title: `D. P10 — Design Point (Q_ASU ${qAsuStr} MWth, Full Cooling/Sep., 583.2 MW)` }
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
      out.push(`<text x="12" y="18.5" font-family="'Inter', sans-serif" font-size="11.0" font-weight="800" fill="${th.text}">${esc(s.title)}</text>`);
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
    const bnd = getBoundaryStreams(d, state);
    const hrs = bnd.hrs;
    const isColdEndActive = bnd.isColdEndActive;
    const totalQInt = (d.compQRejTotalMW + (isP10 ? qAsu : 0)).toFixed(1);
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, buildMarkers(th), `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    out.push(`<text x="28" y="34" font-family="${sans}" font-size="15" font-weight="800" fill="${th.text}">Multi-Stream Recuperator &amp; Exclusive Thermal Integration Control Volume — P${d.p} (${esc(d.mode)})</text>`);
    out.push(`<text x="28" y="54" font-family="${mono}" font-size="11" fill="${th.sub}">Internal Recovery (Comp Q_rej + Q_ASU → Recup.) Strictly Separated from External 3-Pass Heat Rejection System (HRS)</text>`);

    out.push(`<rect x="280" y="88" width="580" height="360" rx="14" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="2.2" stroke-dasharray="7 4"/>`);
    out.push(`<text x="570" y="116" text-anchor="middle" font-family="${sans}" font-size="13" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup', undefined, pIdx))} (Control Volume)</text>`);

    out.push(`<rect x="315" y="140" width="510" height="72" rx="8" fill="${th.zoneHot}" stroke="${th.warm}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="170" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_hot', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="192" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(2)} bar (h=${d.recup.hHotIn.toFixed(1)}) → Cold Out: ${bnd.tRecupExhC.toFixed(1)} °C</text>`);

    out.push(`<rect x="315" y="232" width="510" height="78" rx="8" fill="${th.zoneCold}" stroke="${th.cold}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="262" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cold', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="284" text-anchor="middle" font-family="${mono}" font-size="10.3" fill="${th.sub}">HP CO₂ In: ${d.hpFlow.toFixed(1)} kg/s (${bnd.tPumpOutC.toFixed(1)} °C, h=${d.recup.hColdIn.toFixed(1)}) → Diluent Out: ${d.tDil.toFixed(1)} °C</text>`);

    out.push(`<rect x="315" y="330" width="510" height="84" rx="8" fill="${th.zoneInt}" stroke="${th.heat}" stroke-width="1.5" stroke-dasharray="5 3"/>`);
    out.push(`<text x="570" y="357" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cool', undefined, pIdx))}</text>`);
    out.push(`<text x="570" y="377" text-anchor="middle" font-family="${mono}" font-size="10.2" fill="${th.sub}">Blade Coolant Bleed: ${d.coolFlow.toFixed(1)} kg/s @ ${d.tCoolSupply.toFixed(1)} °C (${bnd.pCombBar.toFixed(0)} bar)</text>`);
    out.push(`<text x="570" y="397" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.heat}">${isP10 ? `Q_ASU: ${qAsuStr} MWth + Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW (Total R163: ${totalQInt} MWth)` : `Comp Intercooler Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW (R163) · Q_ASU: DECOUPLED (0 MWth)`}</text>`);

    const arr = (p, col, m) => `<path d="${p}" fill="none" stroke="${col}" stroke-width="2.6" marker-end="url(#${m})"/>`;
    out.push(arr('M 36 176 L 311 176', th.warm, 'aWarm'));
    out.push(`<text x="170" y="164" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.warm}">⑩ From Diffuser: ${d.texh.toFixed(1)} °C / ${d.pexh.toFixed(1)} bar</text>`);

    out.push(arr('M 825 176 L 1100 176', th.cold, 'aCold'));
    out.push(`<text x="965" y="162" text-anchor="middle" font-family="${mono}" font-size="10.0" font-weight="700" fill="${th.cold}">${isColdEndActive ? `⑪ To HRS P1 → Separator (${bnd.tRecupExhC.toFixed(1)} °C)` : `⑪ Bypass → Comp. Suction (${bnd.tRecupExhC.toFixed(1)} °C)`}</text>`);
    out.push(`<text x="965" y="193" text-anchor="middle" font-family="${mono}" font-size="9.2" font-weight="600" fill="${isColdEndActive ? th.sub : th.idleText}">${isColdEndActive ? `${d.exhFlow.toFixed(0)} kg/s · 45.3→15.0 °C · V-CUS ${d.extraction.toFixed(1)} kg/s` : `${d.exhFlow.toFixed(0)} kg/s · HRS P1 & Separator BYPASSED`}</text>`);

    out.push(arr('M 1100 271 L 829 271', th.dense, 'aDense'));
    out.push(`<text x="965" y="258" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.dense}">⑰ From 3-Stage Pump (${d.pMax.toFixed(0)} bar · ${bnd.tPumpOutC.toFixed(1)} °C)</text>`);

    out.push(arr('M 315 271 L 40 271', th.hot, 'aHot'));
    out.push(`<text x="174" y="258" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.hot}">⑥ To Combustor Diluent: ${d.tDil.toFixed(1)} °C</text>`);

    out.push(arr('M 315 372 L 40 372', th.cold, 'aCold'));
    out.push(`<text x="174" y="359" text-anchor="middle" font-family="${mono}" font-size="10.2" font-weight="700" fill="${th.cold}">⑧ To Turbine Cooling (${d.tCoolSupply.toFixed(0)} °C · ${d.coolFlow.toFixed(1)} kg/s)</text>`);

    out.push(arr('M 1100 372 L 829 372', th.heat, 'aHeat'));
    out.push(`<text x="966" y="355" text-anchor="middle" font-family="${mono}" font-size="10.1" font-weight="700" fill="${th.heat}">${isP10 ? `Q_ASU: ${qAsuStr} MWth + Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW` : `Comp Intercooling Q_rej (${d.compQRejTotalMW.toFixed(1)} MW)`}</text>`);
    if (isP10) {
      out.push(`<text x="966" y="390" text-anchor="middle" font-family="${mono}" font-size="9.6" font-weight="600" fill="${th.sub}">Total Internal Heat Int. (R163): ${totalQInt} MWth</text>`);
    }

    out.push(`<rect x="28" y="472" width="${W - 56}" height="62" rx="9" fill="#fff7ed" stroke="${th.heat}" stroke-width="1.3"/>`);
    out.push(`<text x="48" y="495" font-family="${sans}" font-size="11.3" font-weight="800" fill="${th.heat}">Internal Heat Recovery Benchmark — P9 → P10 ASU Thermal Integration (Q_ASU = ${qAsuStr} MWth)</text>`);
    out.push(`<text x="48" y="518" font-family="${mono}" font-size="10.3" fill="${th.text}">Q_ASU: ${qAsuStr} MWth · T_dil: ${p9.tDil.toFixed(1)} → ${p10.tDil.toFixed(1)} °C (+${(p10.tDil - p9.tDil).toFixed(1)} °C) · Fuel Q_in: ${p9.qInMW.toFixed(1)} → ${p10.qInMW.toFixed(1)} MW (−${(p9.qInMW - p10.qInMW).toFixed(1)} MW) · Gross: ${p9.grossMW.toFixed(1)} → ${p10.grossMW.toFixed(1)} MW</text>`);

    out.push(`<rect x="28" y="548" width="${W - 56}" height="94" rx="9" fill="${th.hrsFill}" stroke="${th.hrs}" stroke-width="1.4"/>`);
    out.push(`<text x="48" y="570" font-family="${sans}" font-size="11.3" font-weight="800" fill="${th.hrs}">Cold-End External Heat Rejection System (HRS) Breakdown — P${d.p} (Excludes Comp Q_rej &amp; Q_ASU)</text>`);

    const cards = [
      { title: isColdEndActive ? 'Pass 1 · Exhaust Cooling (⑪→⑫)' : 'Pass 1 · Exhaust Cooling (BYPASSED)', val: `${hrs.n184.toFixed(2)} MWth`, sub: isColdEndActive ? `${bnd.tRecupExhC.toFixed(1)} → ${bnd.tCompSucC.toFixed(1)} °C (Pre-Sep.)` : `Bypassed w/ Sep. @ ${bnd.tRecupExhC.toFixed(1)} °C (P0–P8)`, stroke: isColdEndActive ? th.cold : th.idleStroke, idle: !isColdEndActive },
      { title: 'Pass 2 · 80-bar Liquefaction (⑮→⑯)', val: `${hrs.n191.toFixed(2)} MWth`, sub: `Comp Exit ${hrs.n188.toFixed(2)} → 15.0 °C`, stroke: th.hrs },
      { title: 'Pass 3 · sCO₂ Pump Intercooling', val: `${hrs.icTot.toFixed(2)} MWth`, sub: `IC 1→2: ${hrs.ic12.toFixed(1)} · IC 2→3: ${hrs.ic23.toFixed(1)} MW`, stroke: hrs.icTot > 0.01 ? th.dense : th.idleStroke, idle: hrs.icTot <= 0.01 },
      { title: 'Total External HRS Q_rej (ΣQ_HRS)', val: `${hrs.hrsTot.toFixed(2)} MWth`, sub: 'Pass 1 + Pass 2 + Pass 3', stroke: th.hrs, boldBg: true }
    ];
    const cw = 250, cGap = 14, cStartX = 48, cY = 580, cH = 50;
    cards.forEach((cd, idx) => {
      const cx = cStartX + idx * (cw + cGap);
      out.push(`<rect x="${cx}" y="${cY}" width="${cw}" height="${cH}" rx="6" fill="${cd.boldBg ? '#e0f2fe' : (cd.idle ? th.idleFill : '#ffffff')}" stroke="${cd.stroke}" stroke-width="${cd.boldBg ? '1.6' : '1.1'}"${cd.idle ? ' stroke-dasharray="4 3"' : ''}/>`);
      out.push(`<text x="${cx + 10}" y="${cY + 15}" font-family="${sans}" font-size="9.4" font-weight="700" fill="${cd.idle ? th.idleText : th.sub}">${esc(cd.title)}</text>`);
      out.push(`<text x="${cx + 10}" y="${cY + 31}" font-family="${mono}" font-size="11.5" font-weight="800" fill="${cd.boldBg ? th.hrs : (cd.idle ? th.idleText : th.text)}">${esc(cd.val)}</text>`);
      out.push(`<text x="${cx + 10}" y="${cY + 44}" font-family="${mono}" font-size="8.7" fill="${cd.idle ? th.idleText : th.sub}">${esc(cd.sub)}</text>`);
    });

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H, boxMap: {} };
  }

  global.ALLAM_PFD = {
    ENGINE_VERSION: '2026.12.19d',
    THEMES,
    DEFAULT_Q_ASU_MW,
    DEFAULT_BOXES,
    LABEL_CATALOG,
    DEFAULT_LABELS,
    SUBTITLE_PAIRS,
    fmtQ,
    getPhaseHrs,
    getBoundaryStreams,
    buildPlanarPFD,
    buildMatrix2x2,
    buildRecupCV
  };
})(window);