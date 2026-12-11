/**
 * Allam Cycle Suite — Studio 06 Flowchart SVG Layout, Global & Per-Box Sizing & TikZ Engine
 * Used by 06_startup_control_flowchart_studio_allam_cycle_conceptual_control.html
 */
(function (global) {
  'use strict';

  const THEMES = {
    web: {
      name: 'Web Academic', bg: '#ffffff', colHeaderText: '#475569', colHeaderRule: '#cbd5e1',
      arrow: '#334155', arrowNo: '#be123c', arrowExt: '#0f766e', tickLine: '#94a3b8',
      startFill: '#0f172a', startStroke: '#0f172a', startText: '#ffffff',
      endFill: '#059669', endStroke: '#047857', endText: '#ffffff',
      p0:  { fill: '#f8fafc', stroke: '#64748b', accent: '#475569', title: '#0f172a', text: '#334155', dash: '' },
      p1:  { fill: '#eef2ff', stroke: '#4f46e5', accent: '#4338ca', title: '#1e1b4b', text: '#312e81', dash: '' },
      p28: { fill: '#eff6ff', stroke: '#2563eb', accent: '#1d4ed8', title: '#1e3a8a', text: '#1e40af', dash: '' },
      p9:  { fill: '#fffbeb', stroke: '#d97706', accent: '#b45309', title: '#78350f', text: '#92400e', dash: '' },
      p10: { fill: '#f0f9ff', stroke: '#0284c7', accent: '#0369a1', title: '#0c4a6e', text: '#075985', dash: '', double: false },
      optFrameFill: 'rgba(37, 99, 235, 0.045)', optFrameStroke: '#3b82f6', optFrameText: '#1d4ed8', optFrameDash: '6 4',
      gate: { fill: '#ffffff', stroke: '#475569', text: '#0f172a', yesBg: '#ecfdf5', yesBorder: '#10b981', yesText: '#047857', noBg: '#fff1f2', noBorder: '#fb7185', noText: '#be123c' },
      basis: { fill: '#ffffff', stroke: '#cbd5e1', tagBg: '#f1f5f9', tagText: '#334155', objText: '#0f172a', subText: '#64748b', steadyTagBg: '#fef3c7', steadyTagText: '#92400e', refTagBg: '#e0f2fe', refTagText: '#0369a1' },
      extHeat: { fill: '#fff7ed', stroke: '#ea580c', title: '#9a3412', sub: '#c2410c', dash: '' },
      extO2:   { fill: '#f0fdfa', stroke: '#0d9488', title: '#115e59', sub: '#0f766e', dash: '' },
      extAsu:  { fill: '#f0f9ff', stroke: '#0284c7', title: '#0c4a6e', sub: '#0369a1', dash: '' },
      constraints: { fill: '#f8fafc', stroke: '#cbd5e1', text: '#334155' },
      strokeW: 1.6, fontBump: 1.0, bw: false
    },
    viva: {
      name: 'Viva Slide', bg: '#ffffff', colHeaderText: '#1e293b', colHeaderRule: '#94a3b8',
      arrow: '#0f172a', arrowNo: '#9f1239', arrowExt: '#0f766e', tickLine: '#64748b',
      startFill: '#0f172a', startStroke: '#0f172a', startText: '#ffffff',
      endFill: '#047857', endStroke: '#065f46', endText: '#ffffff',
      p0:  { fill: '#f1f5f9', stroke: '#475569', accent: '#334155', title: '#0f172a', text: '#1e293b', dash: '' },
      p1:  { fill: '#e0e7ff', stroke: '#4338ca', accent: '#3730a3', title: '#1e1b4b', text: '#1e1b4b', dash: '' },
      p28: { fill: '#dbeafe', stroke: '#1d4ed8', accent: '#1e40af', title: '#172554', text: '#1e3a8a', dash: '' },
      p9:  { fill: '#fef3c7', stroke: '#b45309', accent: '#92400e', title: '#451a03', text: '#78350f', dash: '' },
      p10: { fill: '#e0f2fe', stroke: '#0369a1', accent: '#075985', title: '#082f49', text: '#0c4a6e', dash: '', double: false },
      optFrameFill: 'rgba(29, 78, 216, 0.06)', optFrameStroke: '#1d4ed8', optFrameText: '#1e3a8a', optFrameDash: '7 4',
      gate: { fill: '#ffffff', stroke: '#0f172a', text: '#0f172a', yesBg: '#d1fae5', yesBorder: '#047857', yesText: '#065f46', noBg: '#ffe4e6', noBorder: '#be123c', noText: '#9f1239' },
      basis: { fill: '#ffffff', stroke: '#94a3b8', tagBg: '#e2e8f0', tagText: '#0f172a', objText: '#0f172a', subText: '#475569', steadyTagBg: '#fde68a', steadyTagText: '#78350f', refTagBg: '#bae6fd', refTagText: '#0c4a6e' },
      extHeat: { fill: '#ffedd5', stroke: '#c2410c', title: '#7c2d12', sub: '#9a3412', dash: '' },
      extO2:   { fill: '#ccfbf1', stroke: '#0f766e', title: '#134e4a', sub: '#115e59', dash: '' },
      extAsu:  { fill: '#e0f2fe', stroke: '#0369a1', title: '#082f49', sub: '#0c4a6e', dash: '' },
      constraints: { fill: '#f1f5f9', stroke: '#94a3b8', text: '#0f172a' },
      strokeW: 2.2, fontBump: 1.07, bw: false
    },
    journal: {
      name: 'Journal Print (Okabe-Ito)', bg: '#ffffff', colHeaderText: '#000000', colHeaderRule: '#000000',
      arrow: '#000000', arrowNo: '#D55E00', arrowExt: '#009E73', tickLine: '#737373',
      startFill: '#171717', startStroke: '#000000', startText: '#ffffff',
      endFill: '#009E73', endStroke: '#000000', endText: '#ffffff',
      p0:  { fill: '#fafafa', stroke: '#525252', accent: '#404040', title: '#000000', text: '#171717', dash: '' },
      p1:  { fill: '#f5f3ff', stroke: '#332288', accent: '#332288', title: '#000000', text: '#171717', dash: '' },
      p28: { fill: '#f0f7fc', stroke: '#0072B2', accent: '#0072B2', title: '#000000', text: '#171717', dash: '' },
      p9:  { fill: '#fef9ee', stroke: '#E69F00', accent: '#E69F00', title: '#000000', text: '#171717', dash: '5 2.5' },
      p10: { fill: '#eef8fd', stroke: '#0072B2', accent: '#56B4E9', title: '#000000', text: '#171717', dash: '', double: true },
      optFrameFill: 'rgba(0, 114, 178, 0.04)', optFrameStroke: '#0072B2', optFrameText: '#000000', optFrameDash: '6 3',
      gate: { fill: '#ffffff', stroke: '#000000', text: '#000000', yesBg: '#ffffff', yesBorder: '#009E73', yesText: '#000000', noBg: '#ffffff', noBorder: '#D55E00', noText: '#000000' },
      basis: { fill: '#ffffff', stroke: '#737373', tagBg: '#f5f5f5', tagText: '#000000', objText: '#000000', subText: '#404040', steadyTagBg: '#fef3c7', steadyTagText: '#000000', refTagBg: '#e0f2fe', refTagText: '#000000' },
      extHeat: { fill: '#fff7ed', stroke: '#D55E00', title: '#000000', sub: '#262626', dash: '' },
      extO2:   { fill: '#f0fdf4', stroke: '#009E73', title: '#000000', sub: '#262626', dash: '' },
      extAsu:  { fill: '#f0f9ff', stroke: '#0072B2', title: '#000000', sub: '#262626', dash: '' },
      constraints: { fill: '#fafafa', stroke: '#000000', text: '#171717' },
      strokeW: 1.5, fontBump: 1.0, bw: false
    },
    bw: {
      name: 'B&W Print (Monochrome)', bg: '#ffffff', colHeaderText: '#000000', colHeaderRule: '#000000',
      arrow: '#000000', arrowNo: '#000000', arrowExt: '#000000', tickLine: '#737373',
      startFill: '#171717', startStroke: '#000000', startText: '#ffffff',
      endFill: '#171717', endStroke: '#000000', endText: '#ffffff',
      p0:  { fill: '#ffffff', stroke: '#000000', accent: '#525252', title: '#000000', text: '#171717', dash: '' },
      p1:  { fill: '#fafafa', stroke: '#000000', accent: '#262626', title: '#000000', text: '#171717', dash: '' },
      p28: { fill: '#f5f5f5', stroke: '#000000', accent: '#000000', title: '#000000', text: '#000000', dash: '' },
      p9:  { fill: '#ffffff', stroke: '#000000', accent: '#525252', title: '#000000', text: '#171717', dash: '6 3' },
      p10: { fill: '#f5f5f5', stroke: '#000000', accent: '#000000', title: '#000000', text: '#000000', dash: '', double: true },
      optFrameFill: '#ffffff', optFrameStroke: '#000000', optFrameText: '#000000', optFrameDash: '8 3 2 3',
      gate: { fill: '#ffffff', stroke: '#000000', text: '#000000', yesBg: '#ffffff', yesBorder: '#000000', yesText: '#000000', noBg: '#f5f5f5', noBorder: '#000000', noText: '#000000' },
      basis: { fill: '#ffffff', stroke: '#404040', tagBg: '#f5f5f5', tagText: '#000000', objText: '#000000', subText: '#404040', steadyTagBg: '#e5e5e5', steadyTagText: '#000000', refTagBg: '#d4d4d4', refTagText: '#000000' },
      extHeat: { fill: '#ffffff', stroke: '#000000', title: '#000000', sub: '#262626', dash: '4 2.5' },
      extO2:   { fill: '#fafafa', stroke: '#000000', title: '#000000', sub: '#262626', dash: '4 2.5' },
      extAsu:  { fill: '#f5f5f5', stroke: '#000000', title: '#000000', sub: '#262626', dash: '' },
      constraints: { fill: '#fafafa', stroke: '#000000', text: '#000000' },
      strokeW: 1.5, fontBump: 1.0, bw: true
    }
  };

  const DEFAULT_LAYOUT = {
    basisW: 216,
    centerW: 392,
    extW: 224,
    gateScale: 100
  };

  const NODE_CATALOG = [
    { id: 'phase_p0',    group: 'Center Flow',       type: 'phase',       label: 'P0: Zero-Fuel Motoring' },
    { id: 'gate_1',      group: 'Center Flow',       type: 'gate',        label: 'Gate 1: Ready to Fire?' },
    { id: 'phase_p1',    group: 'Center Flow',       type: 'phase',       label: 'P1: Ignition & FSNL' },
    { id: 'gate_2',      group: 'Center Flow',       type: 'gate',        label: 'Gate 2: Synchronized FSNL?' },
    { id: 'phase_p28',   group: 'Center Flow',       type: 'phase',       label: 'P2–P8: Part-Load Ramp' },
    { id: 'gate_3',      group: 'Center Flow',       type: 'gate',        label: 'Gate 3: 1,150 °C Ceiling?' },
    { id: 'phase_p9',    group: 'Center Flow',       type: 'phase',       label: 'P9: Base Load (ASU Decoupled)' },
    { id: 'gate_4',      group: 'Center Flow',       type: 'gate',        label: 'Gate 4: Mass & ASU Ready?' },
    { id: 'phase_p10',   group: 'Center Flow',       type: 'phase',       label: 'P10: Base Load (Design Point)' },
    { id: 'start',       group: 'Terminals & Frame', type: 'terminal',    label: 'START Pill' },
    { id: 'end',         group: 'Terminals & Frame', type: 'terminal',    label: 'END Pill' },
    { id: 'optFrame',    group: 'Terminals & Frame', type: 'optFrame',    label: 'Optimization Frame (P2–P8)' },
    { id: 'colHeaders',  group: 'Terminals & Frame', type: 'colHeaders',  label: 'Column Headers (3)' },
    { id: 'constraints', group: 'Terminals & Frame', type: 'constraints', label: 'Bottom Constraints Banner' },
    { id: 'basis_p0',    group: 'Modeling Basis',    type: 'basis',       label: 'Basis: P0 Optimization' },
    { id: 'basis_p1',    group: 'Modeling Basis',    type: 'basis',       label: 'Basis: P1 Optimization' },
    { id: 'basis_p28',   group: 'Modeling Basis',    type: 'basis',       label: 'Basis: P2–P8 Optimization' },
    { id: 'basis_p9',    group: 'Modeling Basis',    type: 'basis',       label: 'Basis: P9 Steady-State' },
    { id: 'basis_p10',   group: 'Modeling Basis',    type: 'basis',       label: 'Basis: P10 Steady-State' },
    { id: 'ext_heat',    group: 'External Inputs',   type: 'ext',         label: 'Input: External Heat Source' },
    { id: 'ext_o2',      group: 'External Inputs',   type: 'ext',         label: 'Input: Stored / Backup O₂' },
    { id: 'ext_asu',     group: 'External Inputs',   type: 'ext',         label: 'Input: ASU Thermal & O₂' }
  ];

  const SHOW_HIDE_ITEMS = [
    { key: 'basisCol',    label: 'Modeling Basis Column',             def: true },
    { key: 'extCol',      label: 'External Inputs Column',            def: true },
    { key: 'colHeaders',  label: 'Column Headers',                    def: true },
    { key: 'noLoops',     label: 'Decision No-Loops',                 def: true },
    { key: 'constraints', label: 'Constraints Footnote Bar',          def: true },
    { key: 'optFrame',    label: 'Optimization Dashed Frame (P2–P8)', def: true }
  ];

  const EXPORT_PRESETS = {
    'exact-3x':        { mode: 'scale', scale: 3, tag: 'ExactFit_300DPI' },
    'thesis-portrait': { mode: 'fixed', width: 2400, height: 2800, tag: 'Thesis_Portrait_2400x2800' },
    'journal-2col':    { mode: 'fixed', width: 2244, height: 1800, tag: 'Journal_2Col_2244x1800' },
    'slide-16x9':      { mode: 'fixed', width: 2560, height: 1440, tag: 'Slide_16x9_2560x1440' }
  };

  // Dynamically generate clean base templates from live model phases (zero internal tags)
  function buildPresets(phases) {
    const ph = phases || (global.ALLAM_SUITE && global.ALLAM_SUITE.phases) || [];
    const p0 = ph[0], p1 = ph[1], p2 = ph[2], p6 = ph[6], p8 = ph[8], p9 = ph[9], p10 = ph[10];
    const minBwr = ph.filter(d => d.bwrPct !== null).reduce((b, d) => (d.bwrPct < b.bwrPct ? d : b), p6);
    const dTdil = (p10.tDil - p9.tDil).toFixed(1);
    const dQin = (p9.qInMW - p10.qInMW).toFixed(1);

    return {
      concept: {
        exportTitle: 'Allam Cycle Supervisory Startup Control Architecture',
        exportSubtitle: 'Conceptual 3-column state-transition logic linking optimization objectives to sequential plant control.',
        takeaway: 'Conceptual supervisory startup sequence for the Allam cycle: external heating establishes supercritical motoring circulation (P0), lowest-temperature firing achieves FSNL synchronization (P1), maximizing gross output drives the unified part-load ramp (P2–P8) to the TIT ceiling, CO₂ bleed closes mass balance at decoupled base load (P9), and ASU thermal integration completes transition to the design point (P10).',
        nodes: {
          colHeaders: { left: 'MODELING BASIS', center: 'SEQUENTIAL STATE-TRANSITION FLOW', right: 'EXTERNAL & UTILITY INPUTS' },
          start:      { title: 'START: Cold Supercritical CO₂ Loop' },
          end:        { title: 'END: Normal Base-Load Operation' },
          optFrame:   { label: 'OPTIMIZATION ENVELOPE (P2–P8) · Unified Load Ramp' },
          constraints:{ text: 'Continuous Constraints (P1–P10): Stoichiometric O₂/CH₄ · Dense-Phase Pump Suction (> P_crit) · Loop Bleed Closed (P0–P8) → Open (P9–P10)' },
          basis_p0:   { tag: 'P0 · Optimization',    obj: 'Obj: W_turb = 0',   sub: 'Pure motoring (η_is = 0)' },
          basis_p1:   { tag: 'P1 · Optimization',    obj: 'Obj: min(T_in)',    sub: 'Lowest firing temperature' },
          basis_p28:  { tag: 'P2–P8 · Optimization', obj: 'Obj: max(W_gross)', sub: 'Unified ramp objective' },
          basis_p9:   { tag: 'P9 · Steady-State',    obj: 'TIT-Limited',       sub: 'ASU decoupled base load' },
          basis_p10:  { tag: 'P10 · Steady-State',   obj: 'Reference Case',    sub: 'ASU thermally integrated' },
          phase_p0:   { title: 'P0: Zero-Fuel Motoring & Pre-Heating', bullets: ['Fuel = 0 · sCO₂ Pump = IDLE', 'Motored compressor circulates supercritical CO₂'] },
          phase_p1:   { title: 'P1: Ignition & Synchronization (FSNL)', bullets: ['Ignite CH₄ with ratio-locked O₂ supply', 'Start dense-phase sCO₂ pump train'] },
          phase_p28:  { title: 'P2–P8: Part-Load Ramp', bullets: ['Step fuel up; CO₂ Loop Bleed = CLOSED', 'Pump-led lift → compressor backpressure step-down'] },
          phase_p9:   { title: 'P9: Base Load — ASU Decoupled', bullets: ['Hold turbine inlet temperature at ceiling', 'OPEN CO₂ bleed valve to close mass balance'] },
          phase_p10:  { title: 'P10: Base Load — Design Point', bullets: ['Engage ASU heat recovery to lift diluent temp', 'Trim fuel & exhaust pressure to design point'] },
          gate_1:     { question: 'Supercritical loop ready to fire?', yesLabel: 'Yes', noLabel: 'No: Hold heating' },
          gate_2:     { question: 'Synchronized at FSNL?', yesLabel: 'Yes', noLabel: 'No: Trim fuel & pump' },
          gate_3:     { question: 'T_in reaches design ceiling?', yesLabel: 'Yes', noLabel: 'No: Step fuel' },
          gate_4:     { question: 'Mass balance steady & ASU ready?', yesLabel: 'Yes', noLabel: 'No: Hold P9' },
          ext_heat:   { title: 'External Heat Source', sub: 'Cold loop pre-heating' },
          ext_o2:     { title: 'Stored / Backup O₂', sub: 'ASU Decoupled: P1–P9' },
          ext_asu:    { title: 'ASU Thermal & Online O₂', sub: 'Diluent heat integration' }
        }
      },

      balanced: {
        exportTitle: 'Allam Cycle Supervisory Startup Control Flowchart (P0–P10)',
        exportSubtitle: 'Translating optimization objectives (P0–P8) and steady-state benchmarks (P9–P10) into sequential plant control.',
        takeaway: `Supervisory startup control sequence: P0 establishes zero-fuel motoring (η_is = 0, ${p0.tin.toFixed(1)} °C, ${p0.exhFlow.toFixed(0)} kg/s) via external preheating (${p0.qPreheatMW.toFixed(2)} MW); P1 minimizes firing temperature (${p1.tin.toFixed(1)} °C) at FSNL; max(W_gross) across P2–P8 transitions from 61.2 bar pump lift (P2–P5) to backpressure step-down (P6–P8, ${p6.eff.toFixed(1)}% ramp peak); P9 opens CO₂ bleed (${p9.extraction.toFixed(1)} kg/s) at 1,150 °C TIT; and P10 integrates ASU heat (+${dTdil} °C T_dil) to reach ${p10.grossMW.toFixed(1)} MW and ${p10.eff.toFixed(1)}% efficiency.`,
        nodes: {
          colHeaders: { left: 'MODELING BASIS', center: 'SEQUENTIAL STATE-TRANSITION FLOW', right: 'EXTERNAL & UTILITY INPUTS' },
          start:      { title: 'START: Cold Supercritical CO₂ Loop' },
          end:        { title: 'END: Normal Base-Load Operation' },
          optFrame:   { label: 'OPTIMIZATION ENVELOPE (P2–P8) · Obj: max(W_gross)' },
          constraints:{ text: 'Continuous Constraints (P1–P10): O₂/CH₄ = 4.00 · 3-Stage Pump Suction = 80.0 bar / 15 °C · Loop Bleed Closed (P0–P8) → Open (P9–P10)' },
          basis_p0:   { tag: 'P0 · Optimization',    obj: 'Obj: W_turb = 0',   sub: 'Motoring (η_is = 0) + preheat' },
          basis_p1:   { tag: 'P1 · Optimization',    obj: 'Obj: min(T_in)',    sub: 'Minimizes thermal shock' },
          basis_p28:  { tag: 'P2–P8 · Optimization', obj: 'Obj: max(W_gross)', sub: `BWR min ${minBwr.bwrPct.toFixed(1)}% @ P${minBwr.p}` },
          basis_p9:   { tag: 'P9 · Steady-State',    obj: 'TIT-Limited',       sub: 'ASU decoupled base load' },
          basis_p10:  { tag: 'P10 · Steady-State',   obj: 'Reference Case',    sub: 'IEAGHG HBD validated' },
          phase_p0:   { title: 'P0: Zero-Fuel Motoring & Pre-Heating', bullets: [`Fuel = 0 · sCO₂ Pump = IDLE · η_is = 0`, `Motored Comp (${p0.compMW.toFixed(1)} MW) circulates ${p0.exhFlow.toFixed(0)} kg/s @ ${p0.tin.toFixed(1)} °C`] },
          phase_p1:   { title: `P1: Ignition & Synchronization — FSNL (${p1.cond})`, bullets: [`Fire CH₄ (O₂/Fuel = 4.00) · Tin = ${p1.tin.toFixed(1)} °C`, `Start sCO₂ pump (${p1.pumpMW.toFixed(1)} MW) · Flow ${Math.round(p1.exhFlow).toLocaleString()} kg/s`] },
          phase_p28:  { title: 'P2–P8: Part-Load Ramp (35%–95% Fuel)', bullets: ['Ramp fuel; CO₂ Loop Bleed = CLOSED', `61.2 bar plateau (P2–P5) → P_exh step-down (P6–P8)`, `W_gross: ${p2.grossMW.toFixed(0)} → ${p8.grossMW.toFixed(0)} MW · Peak ${p6.eff.toFixed(1)}% @ P6`] },
          phase_p9:   { title: 'P9: Base Load — ASU Decoupled', bullets: [`Hold T_in = 1,150 °C (${p9.cond} fuel)`, `OPEN CO₂ Bleed (= Fuel + O₂ = ${p9.extraction.toFixed(1)} kg/s)`] },
          phase_p10:  { title: 'P10: Base Load — Design Point', bullets: [`T_dil lifts ${p9.tDil.toFixed(1)} → ${p10.tDil.toFixed(1)} °C (−5.4% fuel)`, `Lower Diffuser P_exh → ${p10.pexh.toFixed(1)} bar · Texh ${p10.texh.toFixed(0)} °C`, `${p10.grossMW.toFixed(1)} MW Gross · ${p10.eff.toFixed(1)}% Efficiency`] },
          gate_1:     { question: `Supercritical (${p0.pin.toFixed(0)} bar, ${p0.tin.toFixed(0)} °C) ready?`, yesLabel: 'Yes', noLabel: 'No: Hold heating' },
          gate_2:     { question: 'Synchronized at FSNL (W_gross = 0)?', yesLabel: 'Yes', noLabel: 'No: Trim fuel & pump' },
          gate_3:     { question: 'T_in reaches 1,150 °C ceiling?', yesLabel: 'Yes', noLabel: 'No: Step fuel (+10%)' },
          gate_4:     { question: 'Mass balance steady & ASU ready?', yesLabel: 'Yes', noLabel: 'No: Hold P9' },
          ext_heat:   { title: 'External Heat Source', sub: `Pre-heating (${p0.qPreheatMW.toFixed(2)} MW) to ${p0.tin.toFixed(1)} °C` },
          ext_o2:     { title: 'Stored / Backup O₂', sub: 'ASU Decoupled: P1–P9' },
          ext_asu:    { title: 'ASU Thermal & Online O₂', sub: `+${dTdil} °C T_dil heat boost` }
        }
      },

      thesis: {
        exportTitle: 'Allam Cycle Supervisory Startup Control Strategy — Full Telemetry (P0–P10)',
        exportSubtitle: 'CoolProp-verified optimization trajectories (P0–P8) and IEAGHG HBD-validated steady-state endpoints (P9–P10).',
        takeaway: `Full-telemetry startup map: P0 runs pure motoring (η_is=0, ${p0.pin.toFixed(1)}/${p0.pexh.toFixed(1)} bar, ${p0.tin.toFixed(1)} °C, ${p0.exhFlow.toFixed(1)} kg/s, ${p0.qPreheatMW.toFixed(2)} MW preheat); P1 reaches FSNL at ${p1.fuel.toFixed(2)} kg/s CH₄ (${p1.tin.toFixed(1)} °C, ${p1.exhFlow.toFixed(1)} kg/s); P2–P8 ramps ${p2.grossMW.toFixed(1)}→${p8.grossMW.toFixed(1)} MW (61.2 bar plateau P2–P5, ${p6.eff.toFixed(1)}% & ${minBwr.bwrPct.toFixed(1)}% BWR at P6); P9 closes ${p9.extraction.toFixed(2)} kg/s bleed at 1,150 °C (${p9.grossMW.toFixed(1)} MW, ${p9.eff.toFixed(1)}%); and P10 integrates ASU heat to reach ${p10.grossMW.toFixed(1)} MW and ${p10.eff.toFixed(1)}% efficiency.`,
        nodes: {
          colHeaders: { left: 'MODELING BASIS', center: 'SEQUENTIAL STATE-TRANSITION FLOW (VERIFIED SETPOINTS)', right: 'EXTERNAL & UTILITY INPUTS' },
          start:      { title: 'START: Cold Supercritical CO₂ Loop' },
          end:        { title: `END: Normal Base-Load Operation (${p10.grossMW.toFixed(1)} MW · ${p10.eff.toFixed(1)}%)` },
          optFrame:   { label: 'OPTIMIZATION ENVELOPE (P2–P8) · Obj: max(W_gross) · 35%–95% Fuel' },
          constraints:{ text: 'Continuous Constraints (P1–P10): O₂/CH₄ = 4.00 · Pump Suction = 80.0 bar / 15 °C (η_is=0.92) · 400 °C Coolant (~7.6%) · Bleed Closed (P0–P8) → Open (P9–P10)' },
          basis_p0:   { tag: 'P0 · Optimization',    obj: 'Obj: W_turb = 0',   sub: `η_is=0 · Comp ${p0.compMW.toFixed(2)} MW · Q ${p0.qPreheatMW.toFixed(2)} MW` },
          basis_p1:   { tag: 'P1 · Optimization',    obj: 'Obj: min(T_in)',    sub: `FSNL · W_elec = 0.00 MW` },
          basis_p28:  { tag: 'P2–P8 · Optimization', obj: 'Obj: max(W_gross)', sub: `BWR min ${minBwr.bwrPct.toFixed(1)}% @ P${minBwr.p}` },
          basis_p9:   { tag: 'P9 · Steady-State',    obj: 'TIT = 1,150 °C',    sub: `${p9.cond} fuel · ASU decoupled` },
          basis_p10:  { tag: 'P10 · Steady-State',   obj: 'Reference Case',    sub: 'IEAGHG HBD (Qin −0.05%)' },
          phase_p0:   { title: 'P0: Zero-Fuel Motoring & Pre-Heating (η_is = 0)', bullets: [`Fuel = 0 · sCO₂ Pump = IDLE (< 80.0 bar)`, `P_in / Diff. P_exh = ${p0.pin.toFixed(1)} / ${p0.pexh.toFixed(1)} bar · T_in = ${p0.tin.toFixed(1)} °C`, `Motored Comp (${p0.compMW.toFixed(2)} MW) circulates ${p0.exhFlow.toFixed(1)} kg/s`] },
          phase_p1:   { title: `P1: Ignition & Synchronization — FSNL (${p1.cond})`, bullets: [`CH₄ = ${p1.fuel.toFixed(2)} kg/s · O₂ = ${p1.o2.toFixed(2)} kg/s (${p1.qInMW.toFixed(1)} MW Qin)`, `P_in / Diff. P_exh = ${p1.pin.toFixed(1)} / ${p1.pexh.toFixed(1)} bar · T_in = ${p1.tin.toFixed(1)} °C`, `Pump ${p1.pumpMW.toFixed(1)} MW · Comp ${p1.compMW.toFixed(1)} MW · Flow ${Math.round(p1.exhFlow).toLocaleString()} kg/s`] },
          phase_p28:  { title: `P2–P8: Part-Load Ramp (${p2.fuel.toFixed(2)} → ${p8.fuel.toFixed(2)} kg/s CH₄)`, bullets: [`P_in: ${p2.pin.toFixed(0)} → ${p8.pin.toFixed(0)} bar · Diff. P_exh: ${p2.pexh.toFixed(1)} → ${p8.pexh.toFixed(1)} bar`, `T_dil: ${p2.tDil.toFixed(0)} → ${p8.tDil.toFixed(1)} °C · CO₂ Loop Bleed = CLOSED`, `W_gross: ${p2.grossMW.toFixed(1)} → ${p8.grossMW.toFixed(1)} MW · Eff: ${p2.eff.toFixed(1)}% → ${p6.eff.toFixed(1)}% (P6)`] },
          phase_p9:   { title: `P9: Base Load — ASU Decoupled (${p9.fuel.toFixed(2)} kg/s CH₄)`, bullets: [`T_in = 1,150.0 °C · P_in / Diff. P_exh = ${p9.pin.toFixed(1)} / ${p9.pexh.toFixed(1)} bar`, `OPEN CO₂ Bleed = ${p9.extraction.toFixed(2)} kg/s (matches Fuel+O₂)`, `${p9.grossMW.toFixed(1)} MW Gross · ${p9.eff.toFixed(1)}% Eff · Texh ${p9.texh.toFixed(1)} °C`] },
          phase_p10:  { title: `P10: Base Load — Design Point (${p10.fuel.toFixed(2)} kg/s CH₄)`, bullets: [`T_dil: ${p9.tDil.toFixed(1)} → ${p10.tDil.toFixed(1)} °C (−${dQin} MW Qin · −5.4% fuel)`, `P_in / Diff. P_exh = 300.0 / ${p10.pexh.toFixed(1)} bar (S6: ${p10.s6OutP.toFixed(1)}) · Texh ${p10.texh.toFixed(1)} °C`, `${p10.grossMW.toFixed(1)} MW Gross · ${p10.eff.toFixed(1)}% Eff · BWR ${p10.bwrPct.toFixed(1)}% · Bleed ${p10.extraction.toFixed(2)} kg/s`] },
          gate_1:     { question: `Supercritical (${p0.pin.toFixed(0)} bar, ${p0.tin.toFixed(1)} °C) & ready to fire?`, yesLabel: 'Yes', noLabel: 'No: Hold heating' },
          gate_2:     { question: 'Synchronized at FSNL (W_gross = 0 MW)?', yesLabel: 'Yes', noLabel: 'No: Trim fuel & pump' },
          gate_3:     { question: 'T_in reaches 1,150 °C TIT ceiling?', yesLabel: 'Yes', noLabel: 'No: Step fuel (+10%)' },
          gate_4:     { question: 'Mass closure steady & ASU train ready?', yesLabel: 'Yes', noLabel: 'No: Hold P9' },
          ext_heat:   { title: 'External Heat Source', sub: `${p0.qPreheatMW.toFixed(2)} MW preheat → ${p0.tin.toFixed(1)} °C` },
          ext_o2:     { title: 'Stored / Backup O₂', sub: `LOX/Storage (${p1.o2.toFixed(1)}–${p9.o2.toFixed(1)} kg/s)` },
          ext_asu:    { title: 'ASU Thermal & Online O₂', sub: `+${dTdil} °C T_dil · ${p10.o2.toFixed(1)} kg/s O₂` }
        }
      }
    };
  }

  // Accurate Canvas Text Wrapping
  const mCtx = document.createElement('canvas').getContext('2d');
  function measureTextWidth(text, fontSize, weight = 500, mono = false) {
    mCtx.font = `${weight} ${fontSize}px ${mono ? "'JetBrains Mono', ui-monospace, monospace" : "'Inter', system-ui, sans-serif"}`;
    return mCtx.measureText(String(text || '')).width;
  }

  function wrapLines(text, maxWidth, fontSize, weight = 500, mono = false) {
    const str = String(text || '').trim();
    if (!str) return [''];
    const safeMax = Math.max(40, maxWidth);
    const words = str.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (measureTextWidth(test, fontSize, weight, mono) <= safeMax) cur = test;
      else if (cur) { lines.push(cur); cur = w; }
      else {
        let ch = '';
        for (const c of w) {
          if (measureTextWidth(ch + c, fontSize, weight, mono) > safeMax && ch) { lines.push(ch); ch = c; } else ch += c;
        }
        cur = ch;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  const escXml = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const f2 = n => Number(n.toFixed(2));
  const clampNum = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v)) ? Math.max(lo, Math.min(hi, v)) : null;

  function computeFlowchartGeometry(state, includeFrame = false) {
    const th = THEMES[state.theme] || THEMES.web;
    const lay = { ...DEFAULT_LAYOUT, ...(state.layout || {}) };
    const bSizes = (state.boxSizes && typeof state.boxSizes === 'object') ? state.boxSizes : {};
    const fs = (state.fontScale / 100) * th.fontBump;
    const r = state.cornerRadius, gap = state.verticalGap, vis = state.vis, nd = state.nodes;
    const gateScale = (clampNum(Number(lay.gateScale), 65, 145) || 100) / 100;

    const getBoxCfg = id => {
      const c = bSizes[id];
      if (!c || typeof c !== 'object') return { w: null, h: null, fsMul: 1 };
      const w = (c.w !== null && c.w !== undefined && c.w !== '') ? clampNum(Number(c.w), 90, 900) : null;
      const h = (c.h !== null && c.h !== undefined && c.h !== '') ? clampNum(Number(c.h), 26, 480) : null;
      const fPct = (c.fontScale !== null && c.fontScale !== undefined && c.fontScale !== '') ? clampNum(Number(c.fontScale), 65, 150) : null;
      return { w, h, fsMul: fPct ? (fPct / 100) : 1 };
    };

    const sz = {
      colHead: 10.5 * fs, term: 12.2 * fs, phaseT: 12.2 * fs, bullet: 10.8 * fs,
      gate: 10.8 * fs, pill: 9.6 * fs, bTag: 9.4 * fs, bObj: 11.4 * fs, bSub: 9.9 * fs,
      extT: 11.3 * fs, extSub: 10.0 * fs, optLbl: 9.5 * fs, constT: 10.2 * fs
    };

    const baseBasisW = clampNum(Number(lay.basisW), 140, 380) || DEFAULT_LAYOUT.basisW;
    const baseCenterW = clampNum(Number(lay.centerW), 260, 620) || DEFAULT_LAYOUT.centerW;
    const baseExtW = clampNum(Number(lay.extW), 140, 380) || DEFAULT_LAYOUT.extW;

    // Step 1: Measure every individual box using its own custom width, height & fontScale
    const measurePhase = (id, styleKey) => {
      const it = nd[id], cfg = getBoxCfg(id);
      const w = cfg.w || baseCenterW;
      const tFs = sz.phaseT * cfg.fsMul, bFs = sz.bullet * cfg.fsMul;
      const inW = Math.max(80, w - 30);
      const titleLines = wrapLines(it.title, inW, tFs, 700, false);
      const bulletBlocks = (it.bullets || []).map(b => wrapLines(b, inW - 14, bFs, 500, false));
      const titleLH = tFs * 1.32, bulletLH = bFs * 1.38;
      const bH = bulletBlocks.reduce((a, l) => a + l.length * bulletLH + 3, 0);
      const contentH = titleLines.length * titleLH + (bulletBlocks.length ? 6 + bH : 0);
      const autoH = Math.max(54, Math.ceil(12 + contentH + 10));
      const h = cfg.h ? Math.max(36, cfg.h) : autoH;
      return { id, styleKey, w, h, autoW: baseCenterW, autoH, contentH, titleLines, bulletBlocks, bulletLH, titleLH, tFs, bFs };
    };

    const measureBasis = (id, kind) => {
      const it = nd[id], cfg = getBoxCfg(id);
      const w = cfg.w || baseBasisW;
      const tagFs = sz.bTag * cfg.fsMul, objFs = sz.bObj * cfg.fsMul, subFs = sz.bSub * cfg.fsMul;
      const inW = Math.max(60, w - 22), tagH = tagFs + 9;
      const objLines = wrapLines(it.obj, inW, objFs, 700, true);
      const subLines = it.sub ? wrapLines(it.sub, inW, subFs, 400, false) : [];
      const contentH = tagH + 6 + objLines.length * objFs * 1.28 + (subLines.length ? subLines.length * subFs * 1.3 + 3 : 0);
      const autoH = Math.max(56, Math.ceil(10 + contentH + 8));
      const h = cfg.h ? Math.max(36, cfg.h) : autoH;
      return { id, kind, w, h, autoW: baseBasisW, autoH, contentH, tag: it.tag, objLines, subLines, tagH, tagFs, objFs, subFs };
    };

    const measureGate = id => {
      const it = nd[id], cfg = getBoxCfg(id);
      const gFs = sz.gate * cfg.fsMul;
      const maxWrap = cfg.w ? Math.max(64, cfg.w * 0.58) : Math.min(240, baseCenterW * 0.56);
      const qLines = wrapLines(it.question, maxWrap, gFs, 600, false), qLH = gFs * 1.28;
      const maxLW = Math.max(...qLines.map(l => measureTextWidth(l, gFs, 600, false)), 90);
      const autoW = Math.round(Math.min(baseCenterW - 24, Math.max(210, maxLW * 1.48 + 38)) * gateScale);
      const autoH = Math.round(Math.max(56, qLines.length * qLH * 1.85 + 22) * gateScale);
      const w = cfg.w ? Math.max(120, cfg.w) : autoW;
      const h = cfg.h ? Math.max(40, cfg.h) : autoH;
      return { id, w, h, autoW, autoH, qLines, qLH, gFs, yesLabel: it.yesLabel, noLabel: it.noLabel };
    };

    const measureTerm = id => {
      const cfg = getBoxCfg(id), tFs = sz.term * cfg.fsMul;
      const wrapW = cfg.w ? Math.max(60, cfg.w - 32) : (baseCenterW - 56);
      const lines = wrapLines(nd[id].title || '', wrapW, tFs, 700, false), lh = tFs * 1.3;
      const autoW = Math.round(Math.min(baseCenterW - 12, Math.max(...lines.map(l => measureTextWidth(l, tFs, 700, false)), 160) + 46));
      const autoH = Math.round(Math.max(36, lines.length * lh + 16));
      const w = cfg.w ? Math.max(100, cfg.w) : autoW;
      const h = cfg.h ? Math.max(28, cfg.h) : autoH;
      return { id, w, h, autoW, autoH, lines, lh, tFs };
    };

    const measureExt = (id, styleKey) => {
      const it = nd[id], cfg = getBoxCfg(id);
      const w = cfg.w || baseExtW;
      const tFs = sz.extT * cfg.fsMul, sFs = sz.extSub * cfg.fsMul;
      const inW = Math.max(60, w - 24);
      const tLines = wrapLines(it.title, inW, tFs, 700, false);
      const sLines = it.sub ? wrapLines(it.sub, inW, sFs, 500, false) : [];
      const contentH = tLines.length * tFs * 1.3 + (sLines.length ? 4 + sLines.length * sFs * 1.32 : 0);
      const autoH = Math.max(50, Math.ceil(12 + contentH + 10));
      const h = cfg.h ? Math.max(34, cfg.h) : autoH;
      return { id, styleKey, w, h, autoW: baseExtW, autoH, contentH, tLines, sLines, tFs, sFs };
    };

    const start = measureTerm('start'), end = measureTerm('end');
    const p0 = measurePhase('phase_p0', 'p0'), p1 = measurePhase('phase_p1', 'p1'), p28 = measurePhase('phase_p28', 'p28'), p9 = measurePhase('phase_p9', 'p9'), p10 = measurePhase('phase_p10', 'p10');
    const g1 = measureGate('gate_1'), g2 = measureGate('gate_2'), g3 = measureGate('gate_3'), g4 = measureGate('gate_4');
    const b0 = measureBasis('basis_p0', 'opt'), b1 = measureBasis('basis_p1', 'opt'), b28 = measureBasis('basis_p28', 'opt'), b9 = measureBasis('basis_p9', 'steady'), b10 = measureBasis('basis_p10', 'ref');
    const eHeat = measureExt('ext_heat', 'extHeat'), eO2 = measureExt('ext_o2', 'extO2'), eAsu = measureExt('ext_asu', 'extAsu');

    // Step 2: Compute column envelopes so widened individual boxes never collide
    const basisW = Math.max(baseBasisW, b0.w, b1.w, b28.w, b9.w, b10.w);
    const centerW = Math.max(baseCenterW, start.w, end.w, p0.w, p1.w, p28.w, p9.w, p10.w, g1.w, g2.w, g3.w, g4.w);
    const extW = Math.max(baseExtW, eHeat.w, eO2.w, eAsu.w);

    const padX = 28, loopGutter = vis.noLoops ? 172 : 44, extGutter = 78;
    let curX = padX, basisX = 0, basisCx = 0;
    if (vis.basisCol) { basisX = curX; basisCx = basisX + basisW / 2; curX += basisW + loopGutter; }
    else curX += vis.noLoops ? 160 : 16;

    const centerX = curX, centerCx = centerX + centerW / 2, centerRight = centerX + centerW;
    curX = centerRight;
    let extX = 0, extCx = 0, busX = 0;
    if (vis.extCol) { busX = centerRight + Math.round(extGutter * 0.52); extX = centerRight + extGutter; extCx = extX + extW / 2; curX = extX + extW + padX; }
    else curX += padX + 16;
    const totalW = Math.ceil(curX);

    // Assign horizontal coordinates centered on each column centerline
    [start, end, p0, p1, p28, p9, p10].forEach(o => { o.x = centerCx - o.w / 2; });
    [g1, g2, g3, g4].forEach(o => { o.cx = centerCx; o.x = centerCx - o.w / 2; });
    [b0, b1, b28, b9, b10].forEach(o => { o.x = basisCx - o.w / 2; });
    [eHeat, eO2, eAsu].forEach(o => { o.x = extCx - o.w / 2; });

    // Step 3: Vertical stacking
    let y = 22, outerHeader = null;
    if (includeFrame) {
      const titleLines = wrapLines(state.exportTitle || 'Allam Cycle Startup Control', totalW - padX * 2, 17, 700, false);
      const subLines = wrapLines(state.exportSubtitle || '', totalW - padX * 2, 11.5, 400, false);
      outerHeader = { y: 18, titleLines, subLines, ruleY: 18 + titleLines.length * 22 + (state.exportSubtitle ? subLines.length * 16 + 4 : 0) + 8 };
      y = outerHeader.ruleY + 18;
    }

    const colHdrCfg = getBoxCfg('colHeaders');
    const colHeadFs = sz.colHead * colHdrCfg.fsMul;
    let headerY = null, colHeaderBox = null;
    if (vis.colHeaders) {
      const autoColH = Math.round(colHeadFs + 18);
      const colH = colHdrCfg.h ? Math.max(24, colHdrCfg.h) : autoColH;
      headerY = y + colHeadFs;
      colHeaderBox = { x: padX, y, w: totalW - padX * 2, h: colH, autoW: totalW - padX * 2, autoH: autoColH, fs: colHeadFs };
      y += colH;
    }

    const place = o => { o.y = y; o.midY = y + o.h / 2; y += o.h; return o; };
    const placeRow = (ph, bs, ex) => {
      const pad = Math.max(0, (Math.max(vis.basisCol && bs ? bs.h : 0, vis.extCol && ex ? ex.h : 0) - ph.h) / 2);
      y += pad; place(ph);
      if (bs) { bs.y = ph.midY - bs.h / 2; bs.midY = ph.midY; }
      if (ex) { ex.y = ph.midY - ex.h / 2; ex.midY = ph.midY; }
      y += pad;
    };

    place(start); y += gap;
    placeRow(p0, b0, eHeat); y += gap; place(g1); y += gap + 6;
    placeRow(p1, b1, null); y += gap; place(g2); y += gap + 8;

    const optCfg = getBoxCfg('optFrame');
    const optLblFs = sz.optLbl * optCfg.fsMul;
    const optTopY = y; y += vis.optFrame ? (optLblFs + 22) : 6;
    const optEntryY = y - Math.max(10, Math.round(gap * 0.48));
    placeRow(p28, b28, eO2); y += gap; place(g3);
    const autoOptBotY = y + (vis.optFrame ? 14 : 4);
    const autoOptH = Math.round(autoOptBotY - optTopY);
    const optH = optCfg.h ? Math.max(autoOptH, optCfg.h) : autoOptH;
    const optBotY = optTopY + optH;
    y = optBotY + gap + 6;
    b28.y = p28.midY - b28.h / 2; b28.midY = p28.midY;

    placeRow(p9, b9, null); y += gap; place(g4); y += gap + 6;
    placeRow(p10, b10, eAsu); y += gap; place(end);

    if (vis.extCol) {
      const clamped = Math.max(eHeat.y + eHeat.h + 16 + eO2.h / 2, Math.min(eAsu.y - 16 - eO2.h / 2, (p1.midY + p9.midY) / 2));
      eO2.y = clamped - eO2.h / 2; eO2.midY = clamped;
    }

    const optBaseLeft = vis.noLoops ? Math.min(centerX, p28.x, g3.x) - 134 : Math.min(p28.x, g3.x) - 18;
    const optBaseRight = Math.max(p28.x + p28.w, g3.x + g3.w) + 18;
    const autoOptW = Math.round(optBaseRight - optBaseLeft);
    const optW = optCfg.w ? Math.max(200, optCfg.w) : autoOptW;
    const optX = optCfg.w ? (optBaseLeft + (autoOptW - optW) / 2) : optBaseLeft;
    const optFrame = { id: 'optFrame', x: optX, y: optTopY, w: optW, h: optH, autoW: autoOptW, autoH: autoOptH, label: nd.optFrame.label, lblFs: optLblFs };

    let constraintsBox = null;
    if (vis.constraints) {
      y += gap + 2;
      const cCfg = getBoxCfg('constraints');
      const cFs = sz.constT * cCfg.fsMul;
      const autoCW = totalW - padX * 2;
      const cW = cCfg.w ? Math.min(totalW - 16, Math.max(220, cCfg.w)) : autoCW;
      const cLines = wrapLines(nd.constraints.text, cW - 28, cFs, 500, false), lh = cFs * 1.38;
      const autoCH = Math.max(34, Math.ceil(cLines.length * lh + 16));
      const cH = cCfg.h ? Math.max(28, cCfg.h) : autoCH;
      constraintsBox = { id: 'constraints', x: (totalW - cW) / 2, y, w: cW, h: cH, autoW: autoCW, autoH: autoCH, lines: cLines, lh, cFs };
      y += constraintsBox.h;
    }

    let outerTakeaway = null;
    if (includeFrame && (state.takeaway || '').trim()) {
      y += 18;
      const tW = totalW - padX * 2, tLines = wrapLines(state.takeaway.trim(), tW - 28, 10.8, 500, false);
      outerTakeaway = { x: padX, y, w: tW, h: tLines.length * 16 + 18, lines: tLines };
      y += outerTakeaway.h;
    }

    const boxMap = {};
    [start, end, p0, p1, p28, p9, p10, g1, g2, g3, g4, b0, b1, b28, b9, b10, eHeat, eO2, eAsu, optFrame].forEach(o => {
      boxMap[o.id] = { x: o.x, y: o.y, w: Math.round(o.w), h: Math.round(o.h), autoW: Math.round(o.autoW), autoH: Math.round(o.autoH) };
    });
    if (colHeaderBox) boxMap.colHeaders = { x: colHeaderBox.x, y: colHeaderBox.y, w: Math.round(colHeaderBox.w), h: Math.round(colHeaderBox.h), autoW: Math.round(colHeaderBox.autoW), autoH: Math.round(colHeaderBox.autoH) };
    if (constraintsBox) boxMap.constraints = { x: constraintsBox.x, y: constraintsBox.y, w: Math.round(constraintsBox.w), h: Math.round(constraintsBox.h), autoW: Math.round(constraintsBox.autoW), autoH: Math.round(constraintsBox.autoH) };

    return {
      th, fs, r, gap, vis, sz, padX, basisX, basisW, basisCx, centerX, centerW, centerCx, centerRight,
      busX, extX, extW, extCx, totalW, totalH: Math.ceil(y + 22), outerHeader, outerTakeaway,
      headerY, colHeaderBox, start, p0, g1, p1, g2, p28, g3, p9, g4, p10, end,
      b0, b1, b28, b9, b10, eHeat, eO2, eAsu, optFrame, optEntryY, constraintsBox, boxMap
    };
  }

  function buildSVGString(state, { exportMode = false, includeFrame = false } = {}) {
    const g = computeFlowchartGeometry(state, includeFrame), { th, r, vis, sz } = g, sw = th.strokeW, out = [];
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', ui-monospace, monospace";
    const mkA = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1.2 L 9.2 5 L 0 8.8 z" fill="${col}"/></marker>`;

    out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${g.totalW}" height="${g.totalH}" viewBox="0 0 ${g.totalW} ${g.totalH}">`);
    out.push(`<defs>${mkA('arrMain', th.arrow)}${mkA('arrNo', th.arrowNo)}${mkA('arrExt', th.arrowExt)}</defs>`);
    out.push(`<rect x="0" y="0" width="${g.totalW}" height="${g.totalH}" fill="${th.bg}"/>`);

    if (includeFrame && g.outerHeader) {
      const oh = g.outerHeader;
      out.push(`<rect x="0" y="0" width="${g.totalW}" height="5" fill="${th.p10.stroke}"/>`);
      let ty = oh.y + 15;
      oh.titleLines.forEach(ln => { out.push(`<text x="${g.padX}" y="${f2(ty)}" font-family="${sans}" font-size="17" font-weight="700" fill="#0f172a">${escXml(ln)}</text>`); ty += 22; });
      if (state.exportSubtitle) { ty += 2; oh.subLines.forEach(ln => { out.push(`<text x="${g.padX}" y="${f2(ty)}" font-family="${sans}" font-size="11.5" fill="#475569">${escXml(ln)}</text>`); ty += 16; }); }
      out.push(`<line x1="${g.padX}" y1="${f2(oh.ruleY)}" x2="${g.totalW - g.padX}" y2="${f2(oh.ruleY)}" stroke="#e2e8f0" stroke-width="1.2"/>`);
    }

    const wrapNode = (id, bx, by, bw, bh, inner) => {
      if (exportMode) return inner;
      const p = 4, isSel = state.selectedNodeId === id;
      return `<g class="fc-node" data-node-id="${id}">${inner}<rect class="fc-hover-ring" x="${f2(bx - p)}" y="${f2(by - p)}" width="${f2(bw + p * 2)}" height="${f2(bh + p * 2)}" rx="${f2(Math.min(14, r + 3))}" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>${isSel ? `<rect class="fc-selection-box" x="${f2(bx - p)}" y="${f2(by - p)}" width="${f2(bw + p * 2)}" height="${f2(bh + p * 2)}" rx="${f2(Math.min(14, r + 3))}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>` : ''}</g>`;
    };

    if (vis.colHeaders && g.headerY !== null && g.colHeaderBox) {
      const ch = state.nodes.colHeaders, cFs = g.colHeaderBox.fs, parts = [];
      const addH = (x, w, t) => { parts.push(`<text x="${f2(x + w / 2)}" y="${f2(g.headerY)}" text-anchor="middle" font-family="${sans}" font-size="${f2(cFs)}" font-weight="800" letter-spacing="0.9" fill="${th.colHeaderText}">${escXml(t)}</text><line x1="${f2(x + 8)}" y1="${f2(g.headerY + 6)}" x2="${f2(x + w - 8)}" y2="${f2(g.headerY + 6)}" stroke="${th.colHeaderRule}" stroke-width="1.2"/>`); };
      if (vis.basisCol) addH(g.basisX, g.basisW, ch.left);
      addH(g.centerX, g.centerW, ch.center);
      if (vis.extCol) addH(g.extX, g.extW, ch.right);
      out.push(wrapNode('colHeaders', g.padX, g.headerY - cFs - 2, g.totalW - g.padX * 2, cFs + 10, parts.join('')));
    }

    if (vis.optFrame) {
      const of = g.optFrame, lw = measureTextWidth(of.label, of.lblFs, 700, true) + 16;
      out.push(wrapNode('optFrame', of.x, of.y, of.w, of.h, `<rect x="${f2(of.x)}" y="${f2(of.y)}" width="${f2(of.w)}" height="${f2(of.h)}" rx="${f2(Math.min(14, r + 4))}" fill="${th.optFrameFill}" stroke="${th.optFrameStroke}" stroke-width="${f2(sw * 0.95)}" stroke-dasharray="${th.optFrameDash}"/><rect x="${f2(of.x + 12)}" y="${f2(of.y + 6)}" width="${f2(Math.min(of.w - 24, lw))}" height="${f2(of.lblFs + 8)}" rx="4" fill="${th.bg}" stroke="${th.optFrameStroke}" stroke-width="0.9"/><text x="${f2(of.x + 20)}" y="${f2(of.y + 7 + of.lblFs)}" font-family="${mono}" font-size="${f2(of.lblFs)}" font-weight="700" fill="${th.optFrameText}">${escXml(of.label)}</text>`));
    }

    // Connectors (anchored to each individual box's actual coordinates)
    const conn = [];
    const downArr = (y1, y2, lbl) => {
      conn.push(`<line x1="${f2(g.centerCx)}" y1="${f2(y1)}" x2="${f2(g.centerCx)}" y2="${f2(y2 - 2)}" stroke="${th.arrow}" stroke-width="${f2(sw)}" marker-end="url(#arrMain)"/>`);
      if (lbl) {
        const lw = measureTextWidth(lbl, sz.pill, 700, false) + 14, lh = sz.pill + 7, my = (y1 + y2) / 2, px = g.centerCx + 8;
        conn.push(`<rect x="${f2(px)}" y="${f2(my - lh / 2)}" width="${f2(lw)}" height="${f2(lh)}" rx="${f2(lh / 2)}" fill="${th.gate.yesBg}" stroke="${th.gate.yesBorder}" stroke-width="1"/><text x="${f2(px + lw / 2)}" y="${f2(my + sz.pill * 0.34)}" text-anchor="middle" font-family="${sans}" font-size="${f2(sz.pill)}" font-weight="700" fill="${th.gate.yesText}">${escXml(lbl)}</text>`);
      }
    };
    downArr(g.start.y + g.start.h, g.p0.y); downArr(g.p0.y + g.p0.h, g.g1.y); downArr(g.g1.y + g.g1.h, g.p1.y, g.g1.yesLabel);
    downArr(g.p1.y + g.p1.h, g.g2.y); downArr(g.g2.y + g.g2.h, g.p28.y, g.g2.yesLabel); downArr(g.p28.y + g.p28.h, g.g3.y);
    downArr(g.g3.y + g.g3.h, g.p9.y, g.g3.yesLabel); downArr(g.p9.y + g.p9.h, g.g4.y); downArr(g.g4.y + g.g4.h, g.p10.y, g.g4.yesLabel);
    downArr(g.p10.y + g.p10.h, g.end.y);

    if (vis.noLoops) {
      const noLoop = (gt, ph) => {
        const sx = gt.cx - gt.w / 2, sy = gt.midY, lx = Math.min(sx, ph.x) - 44, ey = ph.y + ph.h * 0.74;
        conn.push(`<path d="M ${f2(sx)} ${f2(sy)} L ${f2(lx)} ${f2(sy)} L ${f2(lx)} ${f2(ey)} L ${f2(ph.x - 2)} ${f2(ey)}" fill="none" stroke="${th.arrowNo}" stroke-width="${f2(sw * 0.92)}" stroke-linejoin="round" marker-end="url(#arrNo)"/>`);
        if (gt.noLabel) {
          const lw = measureTextWidth(gt.noLabel, sz.pill, 700, false) + 14, lh = sz.pill + 7, py = (ph.y + ph.h + sy) / 2;
          const px = Math.max(vis.basisCol ? g.basisX + g.basisW + 6 : 8, Math.min(lx - lw / 2, sx - lw - 4));
          conn.push(`<rect x="${f2(px)}" y="${f2(py - lh / 2)}" width="${f2(lw)}" height="${f2(lh)}" rx="${f2(lh / 2)}" fill="${th.gate.noBg}" stroke="${th.gate.noBorder}" stroke-width="1"/><text x="${f2(px + lw / 2)}" y="${f2(py + sz.pill * 0.34)}" text-anchor="middle" font-family="${sans}" font-size="${f2(sz.pill)}" font-weight="700" fill="${th.gate.noText}">${escXml(gt.noLabel)}</text>`);
        }
      };
      noLoop(g.g1, g.p0); noLoop(g.g2, g.p1); noLoop(g.g4, g.p9);
      const sx = g.g3.cx - g.g3.w / 2, sy = g.g3.midY, lx = Math.min(sx, g.p28.x) - 62;
      conn.push(`<path d="M ${f2(sx)} ${f2(sy)} L ${f2(lx)} ${f2(sy)} L ${f2(lx)} ${f2(g.optEntryY)} L ${f2(g.centerCx - 3)} ${f2(g.optEntryY)}" fill="none" stroke="${th.arrowNo}" stroke-width="${f2(sw * 1.15)}" stroke-linejoin="round" marker-end="url(#arrNo)"/>`);
      if (g.g3.noLabel) {
        const lw = measureTextWidth(g.g3.noLabel, sz.pill, 700, false) + 14, lh = sz.pill + 8, px = Math.max(g.optFrame.x + 6, lx - lw / 2);
        conn.push(`<rect x="${f2(px)}" y="${f2(g.p28.midY - lh / 2)}" width="${f2(lw)}" height="${f2(lh)}" rx="${f2(lh / 2)}" fill="${th.gate.noBg}" stroke="${th.gate.noBorder}" stroke-width="1.2"/><text x="${f2(px + lw / 2)}" y="${f2(g.p28.midY + sz.pill * 0.34)}" text-anchor="middle" font-family="${sans}" font-size="${f2(sz.pill)}" font-weight="700" fill="${th.gate.noText}">${escXml(g.g3.noLabel)}</text>`);
      }
    }

    if (vis.basisCol) {
      const tick = (b, tx, ty) => {
        const x1 = b.x + b.w + 2, x2 = Math.max(x1 + 6, tx - 3);
        conn.push(`<line x1="${f2(x1)}" y1="${f2(ty)}" x2="${f2(x2)}" y2="${f2(ty)}" stroke="${th.tickLine}" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="${f2(x2 + 1)}" cy="${f2(ty)}" r="2.4" fill="${th.tickLine}"/>`);
      };
      tick(g.b0, g.p0.x, g.p0.y + g.p0.h * 0.28);
      tick(g.b1, g.p1.x, g.p1.y + g.p1.h * 0.28);
      tick(g.b28, vis.optFrame ? g.optFrame.x : (vis.noLoops ? Math.min(g.p28.x, g.g3.x) - 120 : g.p28.x), g.p28.midY);
      tick(g.b9, g.p9.x, g.p9.y + g.p9.h * 0.28);
      tick(g.b10, g.p10.x, g.p10.midY);
    }

    if (vis.extCol) {
      const bx = g.busX;
      conn.push(`<line x1="${f2(g.eHeat.x)}" y1="${f2(g.p0.midY)}" x2="${f2(g.p0.x + g.p0.w + 2)}" y2="${f2(g.p0.midY)}" stroke="${th.extHeat.stroke}" stroke-width="${f2(sw)}" marker-end="url(#arrExt)"/>`);
      conn.push(`<line x1="${f2(g.eO2.x)}" y1="${f2(g.eO2.midY)}" x2="${f2(bx)}" y2="${f2(g.eO2.midY)}" stroke="${th.extO2.stroke}" stroke-width="${f2(sw)}"/><line x1="${f2(bx)}" y1="${f2(g.p1.midY)}" x2="${f2(bx)}" y2="${f2(g.p9.midY)}" stroke="${th.extO2.stroke}" stroke-width="${f2(sw)}"/><circle cx="${f2(bx)}" cy="${f2(g.eO2.midY)}" r="3.2" fill="${th.extO2.stroke}"/>`);
      [g.p1, g.p28, g.p9].forEach(ph => conn.push(`<line x1="${f2(bx)}" y1="${f2(ph.midY)}" x2="${f2(ph.x + ph.w + 2)}" y2="${f2(ph.midY)}" stroke="${th.extO2.stroke}" stroke-width="${f2(sw)}" marker-end="url(#arrExt)"/>`));
      conn.push(`<line x1="${f2(g.eAsu.x)}" y1="${f2(g.p10.midY)}" x2="${f2(g.p10.x + g.p10.w + 2)}" y2="${f2(g.p10.midY)}" stroke="${th.extAsu.stroke}" stroke-width="${f2(sw)}" marker-end="url(#arrExt)"/>`);
    }
    out.push(`<g class="fc-connectors">${conn.join('')}</g>`);

    // Terminals
    const renderTerm = (t, fill, stroke, col) => {
      const sy = t.midY - ((t.lines.length - 1) * t.lh) / 2 + t.tFs * 0.35;
      out.push(wrapNode(t.id, t.x, t.y, t.w, t.h, `<rect x="${f2(t.x)}" y="${f2(t.y)}" width="${f2(t.w)}" height="${f2(t.h)}" rx="${f2(t.h / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="${f2(sw)}"/>` + t.lines.map((ln, i) => `<text x="${f2(g.centerCx)}" y="${f2(sy + i * t.lh)}" text-anchor="middle" font-family="${sans}" font-size="${f2(t.tFs)}" font-weight="700" fill="${col}">${escXml(ln)}</text>`).join('')));
    };
    renderTerm(g.start, th.startFill, th.startStroke, th.startText); renderTerm(g.end, th.endFill, th.endStroke, th.endText);

    // Phase Cards (vertically centered when custom height exceeds text height)
    [g.p0, g.p1, g.p28, g.p9, g.p10].forEach(ph => {
      const st = th[ph.styleKey], parts = [];
      parts.push(`<rect x="${f2(ph.x)}" y="${f2(ph.y)}" width="${f2(ph.w)}" height="${f2(ph.h)}" rx="${f2(r)}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${f2(sw)}"${st.dash ? ` stroke-dasharray="${st.dash}"` : ''}/>`);
      if (st.double) parts.push(`<rect x="${f2(ph.x + 3.5)}" y="${f2(ph.y + 3.5)}" width="${f2(ph.w - 7)}" height="${f2(ph.h - 7)}" rx="${f2(Math.max(0, r - 2.5))}" fill="none" stroke="${st.stroke}" stroke-width="1"/>`);
      else parts.push(`<rect x="${f2(ph.x)}" y="${f2(ph.y)}" width="5" height="${f2(ph.h)}" rx="${f2(Math.min(2.5, r))}" fill="${st.accent}"/>`);
      const topPad = Math.max(10, (ph.h - ph.contentH) / 2);
      let ty = ph.y + topPad + ph.tFs * 0.85, tx = ph.x + (st.double ? 16 : 15);
      ph.titleLines.forEach(ln => { parts.push(`<text x="${f2(tx)}" y="${f2(ty)}" font-family="${sans}" font-size="${f2(ph.tFs)}" font-weight="700" fill="${st.title}">${escXml(ln)}</text>`); ty += ph.titleLH; });
      ty += 4;
      ph.bulletBlocks.forEach(lns => { lns.forEach((ln, li) => { if (li === 0) parts.push(`<circle cx="${f2(tx + 3)}" cy="${f2(ty - ph.bFs * 0.34)}" r="2.1" fill="${st.accent}"/>`); parts.push(`<text x="${f2(tx + 12)}" y="${f2(ty)}" font-family="${sans}" font-size="${f2(ph.bFs)}" font-weight="500" fill="${st.text}">${escXml(ln)}</text>`); ty += ph.bulletLH; }); ty += 3; });
      out.push(wrapNode(ph.id, ph.x, ph.y, ph.w, ph.h, parts.join('')));
    });

    // Decision Gates
    [g.g1, g.g2, g.g3, g.g4].forEach(gt => {
      const pts = `${f2(gt.cx)},${f2(gt.y)} ${f2(gt.cx + gt.w / 2)},${f2(gt.midY)} ${f2(gt.cx)},${f2(gt.y + gt.h)} ${f2(gt.cx - gt.w / 2)},${f2(gt.midY)}`;
      const sy = gt.midY - ((gt.qLines.length - 1) * gt.qLH) / 2 + gt.gFs * 0.34;
      out.push(wrapNode(gt.id, gt.cx - gt.w / 2, gt.y, gt.w, gt.h, `<polygon points="${pts}" fill="${th.gate.fill}" stroke="${th.gate.stroke}" stroke-width="${f2(sw)}"/>` + gt.qLines.map((ln, i) => `<text x="${f2(gt.cx)}" y="${f2(sy + i * gt.qLH)}" text-anchor="middle" font-family="${sans}" font-size="${f2(gt.gFs)}" font-weight="600" fill="${th.gate.text}">${escXml(ln)}</text>`).join('')));
    });

    // Modeling Basis Cards
    if (vis.basisCol) [g.b0, g.b1, g.b28, g.b9, g.b10].forEach(b => {
      const bs = th.basis, tBg = b.kind === 'ref' ? bs.refTagBg : (b.kind === 'steady' ? bs.steadyTagBg : bs.tagBg), tCol = b.kind === 'ref' ? bs.refTagText : (b.kind === 'steady' ? bs.steadyTagText : bs.tagText);
      const tW = Math.min(b.w - 18, measureTextWidth(b.tag, b.tagFs, 700, false) + 14), parts = [];
      const topPad = Math.max(8, (b.h - b.contentH) / 2);
      parts.push(`<rect x="${f2(b.x)}" y="${f2(b.y)}" width="${f2(b.w)}" height="${f2(b.h)}" rx="${f2(r)}" fill="${bs.fill}" stroke="${bs.stroke}" stroke-width="${f2(sw * 0.85)}"/><rect x="${f2(b.x + 10)}" y="${f2(b.y + topPad)}" width="${f2(tW)}" height="${f2(b.tagH)}" rx="4" fill="${tBg}"/><text x="${f2(b.x + 17)}" y="${f2(b.y + topPad + b.tagH * 0.7)}" font-family="${sans}" font-size="${f2(b.tagFs)}" font-weight="700" fill="${tCol}">${escXml(b.tag)}</text>`);
      let ty = b.y + topPad + 6 + b.tagH + b.objFs * 0.85;
      b.objLines.forEach(ln => { parts.push(`<text x="${f2(b.x + 11)}" y="${f2(ty)}" font-family="${mono}" font-size="${f2(b.objFs)}" font-weight="700" fill="${bs.objText}">${escXml(ln)}</text>`); ty += b.objFs * 1.28; });
      if (b.subLines.length) { ty += 2; b.subLines.forEach(ln => { parts.push(`<text x="${f2(b.x + 11)}" y="${f2(ty)}" font-family="${sans}" font-size="${f2(b.subFs)}" fill="${bs.subText}">${escXml(ln)}</text>`); ty += b.subFs * 1.3; }); }
      out.push(wrapNode(b.id, b.x, b.y, b.w, b.h, parts.join('')));
    });

    // External Utility Input Cards
    if (vis.extCol) [g.eHeat, g.eO2, g.eAsu].forEach(ex => {
      const st = th[ex.styleKey], parts = [`<rect x="${f2(ex.x)}" y="${f2(ex.y)}" width="${f2(ex.w)}" height="${f2(ex.h)}" rx="${f2(r)}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${f2(sw)}"${st.dash ? ` stroke-dasharray="${st.dash}"` : ''}/>`];
      const topPad = Math.max(10, (ex.h - ex.contentH) / 2);
      let ty = ex.y + topPad + ex.tFs * 0.85;
      ex.tLines.forEach(ln => { parts.push(`<text x="${f2(ex.x + ex.w / 2)}" y="${f2(ty)}" text-anchor="middle" font-family="${sans}" font-size="${f2(ex.tFs)}" font-weight="700" fill="${st.title}">${escXml(ln)}</text>`); ty += ex.tFs * 1.3; });
      if (ex.sLines.length) { ty += 3; ex.sLines.forEach(ln => { parts.push(`<text x="${f2(ex.x + ex.w / 2)}" y="${f2(ty)}" text-anchor="middle" font-family="${mono}" font-size="${f2(ex.sFs)}" font-weight="500" fill="${st.sub}">${escXml(ln)}</text>`); ty += ex.sFs * 1.32; }); }
      out.push(wrapNode(ex.id, ex.x, ex.y, ex.w, ex.h, parts.join('')));
    });

    // Constraints Bar
    if (vis.constraints && g.constraintsBox) {
      const cb = g.constraintsBox, sy = cb.y + cb.h / 2 - ((cb.lines.length - 1) * cb.lh) / 2 + cb.cFs * 0.35;
      out.push(wrapNode('constraints', cb.x, cb.y, cb.w, cb.h, `<rect x="${f2(cb.x)}" y="${f2(cb.y)}" width="${f2(cb.w)}" height="${f2(cb.h)}" rx="${f2(Math.min(8, r))}" fill="${th.constraints.fill}" stroke="${th.constraints.stroke}" stroke-width="1.2"/>` + cb.lines.map((ln, i) => `<text x="${f2(cb.x + cb.w / 2)}" y="${f2(sy + i * cb.lh)}" text-anchor="middle" font-family="${mono}" font-size="${f2(cb.cFs)}" font-weight="600" fill="${th.constraints.text}">${escXml(ln)}</text>`).join('')));
    }

    if (includeFrame && g.outerTakeaway) {
      const ot = g.outerTakeaway;
      out.push(`<rect x="${f2(ot.x)}" y="${f2(ot.y)}" width="${f2(ot.w)}" height="${f2(ot.h)}" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/><rect x="${f2(ot.x)}" y="${f2(ot.y)}" width="4" height="${f2(ot.h)}" rx="2" fill="${th.p10.stroke}"/>`);
      ot.lines.forEach((ln, i) => out.push(`<text x="${f2(ot.x + 14)}" y="${f2(ot.y + 18 + i * 16)}" font-family="${sans}" font-size="10.8" font-weight="500" fill="#1e293b">${escXml(ln)}</text>`));
    }

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: g.totalW, height: g.totalH, boxMap: g.boxMap };
  }

  function texEsc(s) {
    return String(s || '').replace(/\\/g, '\\textbackslash{}').replace(/%/g, '\\%').replace(/&/g, '\\&').replace(/#/g, '\\#')
      .replace(/CO₂/g, '$\\mathrm{CO_2}$').replace(/O₂/g, '$\\mathrm{O_2}$').replace(/CH₄/g, '$\\mathrm{CH_4}$')
      .replace(/°C/g, '$^\\circ$C').replace(/→/g, '$\\rightarrow$').replace(/≈/g, '$\\approx$').replace(/≤/g, '$\\leq$')
      .replace(/−/g, '$-$').replace(/·/g, '$\\cdot$').replace(/–/g, '--').replace(/—/g, '---')
      .replace(/η_is/g, '$\\eta_{\\text{is}}$').replace(/W_turb/g, '$W_{\\text{turb}}$').replace(/W_gross/g, '$W_{\\text{gross}}$')
      .replace(/T_in/g, '$T_{\\text{in}}$').replace(/T_dil/g, '$T_{\\text{dil}}$').replace(/P_in/g, '$P_{\\text{in}}$')
      .replace(/P_exh/g, '$P_{\\text{exh}}$').replace(/P_crit/g, '$P_{\\text{crit}}$').replace(/_/g, '\\_');
  }

  function generateTikZCode(state) {
    const g = computeFlowchartGeometry(state, false);
    const nd = state.nodes, vis = state.vis, isBW = state.theme === 'bw';
    const pxToMm = px => (px * 0.19).toFixed(1);
    const phB = ph => [`\\textbf{${texEsc(ph.title)}}`, ...(ph.bullets || []).map(b => `\\scriptsize $\\bullet$ ${texEsc(b)}`)].join(' \\\\ ');
    const bsB = b => [`{\\scriptsize\\textbf{${texEsc(b.tag)}}}`, `\\texttt{\\textbf{${texEsc(b.obj)}}}`, ...(b.sub ? [`{\\scriptsize ${texEsc(b.sub)}}`] : [])].join(' \\\\ ');
    const exB = e => [`\\textbf{${texEsc(e.title)}}`, ...(e.sub ? [`{\\scriptsize\\texttt{${texEsc(e.sub)}}}`] : [])].join(' \\\\ ');
    const optSize = id => {
      const bm = g.boxMap[id];
      return bm ? `, text width=${pxToMm(bm.w - 28)}mm, minimum height=${pxToMm(bm.h)}mm` : '';
    };
    const L = [
      '% \\usepackage{tikz} + \\usetikzlibrary{shapes.geometric, arrows.meta, positioning, fit, calc}',
      '\\begin{figure*}[htbp]', '  \\centering', '  \\resizebox{\\textwidth}{!}{%',
      `  \\begin{tikzpicture}[font=\\sffamily\\footnotesize, node distance=${(state.verticalGap * 0.32).toFixed(1)}mm and 14mm, >={Stealth[length=2.4mm, width=1.8mm]},`,
      `    term/.style={rectangle, rounded corners=4mm, draw=black, fill=${isBW ? 'black!90' : 'blue!10!black'}, text=white, font=\\sffamily\\footnotesize\\bfseries, minimum height=7.5mm, inner xsep=5mm, align=center},`,
      `    phase/.style={rectangle, rounded corners=${(state.cornerRadius * 0.25).toFixed(1)}mm, draw=${isBW ? 'black' : 'blue!60!black'}, fill=${isBW ? 'black!3' : 'blue!4'}, thick, text width=${pxToMm(g.centerW - 28)}mm, align=left, inner sep=3mm},`,
      `    phaseP9/.style={phase, draw=${isBW ? 'black, dashed' : 'orange!80!black'}, fill=${isBW ? 'white' : 'orange!7'}},`,
      `    phaseP10/.style={phase, draw=${isBW ? 'black, double' : 'cyan!75!black'}, fill=${isBW ? 'black!6' : 'cyan!7'}},`,
      '    gate/.style={diamond, aspect=2.6, draw=black!80, fill=white, thick, text width=38mm, align=center, inner sep=1.2mm, font=\\sffamily\\scriptsize\\bfseries},',
      `    basis/.style={rectangle, rounded corners=1.8mm, draw=black!45, fill=white, text width=${pxToMm(g.basisW - 20)}mm, align=left, inner sep=2.2mm},`,
      `    ext/.style={rectangle, rounded corners=1.8mm, draw=${isBW ? 'black, dashed' : 'teal!75!black'}, fill=${isBW ? 'white' : 'teal!5'}, thick, text width=${pxToMm(g.extW - 20)}mm, align=center, inner sep=2.4mm},`,
      `    yeslbl/.style={rectangle, rounded corners=2mm, draw=${isBW ? 'black' : 'green!55!black'}, fill=white, font=\\sffamily\\scriptsize\\bfseries, inner sep=1.2mm},`,
      `    nolbl/.style={rectangle, rounded corners=2mm, draw=${isBW ? 'black' : 'red!70!black'}, fill=${isBW ? 'black!5' : 'red!5'}, font=\\sffamily\\scriptsize\\bfseries, inner sep=1.2mm}]`,
      `    \\node[term] (start) {${texEsc(nd.start.title)}};`,
      `    \\node[phase${optSize('phase_p0')}, below=of start] (p0) {${phB(nd.phase_p0)}};`,
      `    \\node[gate, below=of p0] (g1) {${texEsc(nd.gate_1.question)}};`,
      `    \\node[phase${optSize('phase_p1')}, below=8mm of g1] (p1) {${phB(nd.phase_p1)}};`,
      `    \\node[gate, below=of p1] (g2) {${texEsc(nd.gate_2.question)}};`,
      `    \\node[phase${optSize('phase_p28')}, below=12mm of g2] (p28) {${phB(nd.phase_p28)}};`,
      `    \\node[gate, below=of p28] (g3) {${texEsc(nd.gate_3.question)}};`,
      `    \\node[phaseP9${optSize('phase_p9')}, below=11mm of g3] (p9) {${phB(nd.phase_p9)}};`,
      `    \\node[gate, below=of p9] (g4) {${texEsc(nd.gate_4.question)}};`,
      `    \\node[phaseP10${optSize('phase_p10')}, below=8mm of g4] (p10) {${phB(nd.phase_p10)}};`,
      `    \\node[term, below=of p10] (end) {${texEsc(nd.end.title)}};`
    ];
    if (vis.optFrame) L.push(`    \\node[draw=${isBW ? 'black, dash pattern=on 4pt off 2pt on 1pt off 2pt' : 'blue!70, dashed'}, rounded corners=2.5mm, inner xsep=15mm, inner ysep=5mm, fit=(p28)(g3), label={[anchor=north west, font=\\ttfamily\\scriptsize\\bfseries, xshift=2mm, yshift=-1mm]north west:${texEsc(nd.optFrame.label)}}] (optbox) {};`);
    if (vis.basisCol) {
      L.push(`    \\node[basis${optSize('basis_p0')}, left=26mm of p0] (b0) {${bsB(nd.basis_p0)}};`, `    \\node[basis${optSize('basis_p1')}, left=26mm of p1] (b1) {${bsB(nd.basis_p1)}};`, `    \\node[basis${optSize('basis_p28')}, left=26mm of p28] (b28) {${bsB(nd.basis_p28)}};`, `    \\node[basis${optSize('basis_p9')}, left=26mm of p9] (b9) {${bsB(nd.basis_p9)}};`, `    \\node[basis${optSize('basis_p10')}, left=26mm of p10] (b10) {${bsB(nd.basis_p10)}};`, '    \\foreach \\b/\\p in {b0/p0, b1/p1, b9/p9, b10/p10} { \\draw[dotted, thick, black!50] (\\b.east) -- (\\p.west); }', vis.optFrame ? '    \\draw[dotted, thick, black!50] (b28.east) -- (optbox.west |- b28.east);' : '    \\draw[dotted, thick, black!50] (b28.east) -- (p28.west);');
    }
    if (vis.extCol) {
      L.push(`    \\node[ext${optSize('ext_heat')}, right=16mm of p0] (eheat) {${exB(nd.ext_heat)}};`, `    \\node[ext${optSize('ext_o2')}, right=16mm of p28] (eo2) {${exB(nd.ext_o2)}};`, `    \\node[ext${optSize('ext_asu')}, right=16mm of p10] (easu) {${exB(nd.ext_asu)}};`, '    \\draw[->, thick] (eheat.west) -- (p0.east);', '    \\coordinate (o2bus) at ($(p28.east)!0.5!(eo2.west)$);', '    \\draw[thick] (eo2.west) -- (o2bus); \\draw[thick] (o2bus |- p1.east) -- (o2bus |- p9.east);', '    \\foreach \\t in {p1, p28, p9} { \\draw[->, thick] (o2bus |- \\t.east) -- (\\t.east); }', '    \\draw[->, thick] (easu.west) -- (p10.east);');
    }
    L.push('    \\draw[->, thick] (start) -- (p0); \\draw[->, thick] (p0) -- (g1);', `    \\draw[->, thick] (g1) -- node[yeslbl, right=2mm] {${texEsc(nd.gate_1.yesLabel)}} (p1);`, '    \\draw[->, thick] (p1) -- (g2);', `    \\draw[->, thick] (g2) -- node[yeslbl, right=2mm] {${texEsc(nd.gate_2.yesLabel)}} (p28);`, '    \\draw[->, thick] (p28) -- (g3);', `    \\draw[->, thick] (g3) -- node[yeslbl, right=2mm] {${texEsc(nd.gate_3.yesLabel)}} (p9);`, '    \\draw[->, thick] (p9) -- (g4);', `    \\draw[->, thick] (g4) -- node[yeslbl, right=2mm] {${texEsc(nd.gate_4.yesLabel)}} (p10);`, '    \\draw[->, thick] (p10) -- (end);');
    if (vis.noLoops) {
      const nc = isBW ? 'black' : 'red!70!black';
      L.push(`    \\draw[->, thick, ${nc}] (g1.west) -- ++(-10mm,0) |- node[nolbl, pos=0.25] {${texEsc(nd.gate_1.noLabel)}} ([yshift=-3mm]p0.west);`, `    \\draw[->, thick, ${nc}] (g2.west) -- ++(-10mm,0) |- node[nolbl, pos=0.25] {${texEsc(nd.gate_2.noLabel)}} ([yshift=-3mm]p1.west);`, `    \\draw[->, very thick, ${nc}] (g3.west) -- ++(-13mm,0) |- node[nolbl, pos=0.35] {${texEsc(nd.gate_3.noLabel)}} ([yshift=4mm]p28.north);`, `    \\draw[->, thick, ${nc}] (g4.west) -- ++(-10mm,0) |- node[nolbl, pos=0.25] {${texEsc(nd.gate_4.noLabel)}} ([yshift=-3mm]p9.west);`);
    }
    if (vis.constraints) L.push(`    \\node[below=6mm of end, draw=black!50, fill=black!3, rounded corners=1.5mm, inner sep=2.4mm, font=\\ttfamily\\scriptsize, align=center] {${texEsc(nd.constraints.text)}};`);
    L.push('  \\end{tikzpicture}%', '  }', `  \\caption{${texEsc(state.takeaway)}}`, '  \\label{fig:allam_startup_control_flowchart}', '\\end{figure*}');
    return L.join('\n');
  }

  global.ALLAM_FLOWCHART = {
    THEMES,
    DEFAULT_LAYOUT,
    NODE_CATALOG,
    SHOW_HIDE_ITEMS,
    EXPORT_PRESETS,
    buildPresets,
    computeFlowchartGeometry,
    buildSVGString,
    generateTikZCode
  };
})(window);
