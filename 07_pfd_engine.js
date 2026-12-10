/**
 * Allam Cycle Suite — Studio 07 Planar PFD (+ Diffuser), 2x2 Matrix & Recuperator CV Engine
 * Exclusive ASU / Compressor thermal integration · 100% CO2 lumped basis · Zero air-cooling refs.
 */
(function (global) {
  'use strict';

  const THEMES = {
    web: {
      name: 'Web Academic', bg: '#ffffff', text: '#0f172a', sub: '#475569', muted: '#94a3b8',
      hot: '#dc2626', warm: '#d97706', diffuser: '#7c3aed', cold: '#0284c7', dense: '#0f766e',
      fuel: '#b45309', o2: '#0d9488', heat: '#ea580c', bleed: '#be123c', shaft: '#334155',
      boxFill: '#ffffff', boxStroke: '#334155', recupFill: '#f8fafc', zoneHot: '#fef2f2', zoneCold: '#f0f9ff', zoneInt: '#fff7ed',
      idleFill: '#f8fafc', idleStroke: '#cbd5e1', idleText: '#94a3b8', pillBg: '#ffffff', strokeW: 2.2, fontBump: 1.0
    },
    viva: {
      name: 'Viva Slide', bg: '#ffffff', text: '#0f172a', sub: '#334155', muted: '#64748b',
      hot: '#b91c1c', warm: '#b45309', diffuser: '#6d28d9', cold: '#0369a1', dense: '#0f766e',
      fuel: '#92400e', o2: '#0d9488', heat: '#c2410c', bleed: '#9f1239', shaft: '#0f172a',
      boxFill: '#ffffff', boxStroke: '#0f172a', recupFill: '#f1f5f9', zoneHot: '#fee2e2', zoneCold: '#e0f2fe', zoneInt: '#ffedd5',
      idleFill: '#f1f5f9', idleStroke: '#94a3b8', idleText: '#64748b', pillBg: '#ffffff', strokeW: 2.7, fontBump: 1.07
    },
    journal: {
      name: 'Journal Print (Okabe-Ito)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#D55E00', warm: '#E69F00', diffuser: '#332288', cold: '#0072B2', dense: '#009E73',
      fuel: '#E69F00', o2: '#009E73', heat: '#D55E00', bleed: '#CC79A7', shaft: '#000000',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#fff7ed', zoneCold: '#f0f7fc', zoneInt: '#fefce8',
      idleFill: '#fafafa', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    },
    bw: {
      name: 'B&W Print (Monochrome)', bg: '#ffffff', text: '#000000', sub: '#262626', muted: '#737373',
      hot: '#000000', warm: '#262626', diffuser: '#000000', cold: '#404040', dense: '#171717',
      fuel: '#262626', o2: '#404040', heat: '#000000', bleed: '#000000', shaft: '#000000',
      boxFill: '#ffffff', boxStroke: '#000000', recupFill: '#fafafa', zoneHot: '#f5f5f5', zoneCold: '#ffffff', zoneInt: '#f5f5f5',
      idleFill: '#ffffff', idleStroke: '#a3a3a3', idleText: '#737373', pillBg: '#ffffff', strokeW: 2.0, fontBump: 1.0
    }
  };

  // Every editable equipment box, sub-zone, and stream label in Studio 07
  const LABEL_CATALOG = [
    { id: 'eq_comb',      group: 'Equipment Boxes',  label: 'Combustor Title',          def: 'Oxy-Fuel Combustor' },
    { id: 'eq_comb_sub',  group: 'Equipment Boxes',  label: 'Combustor Subtitle',       def: '100% CO₂ Lumped Basis' },
    { id: 'eq_turb',      group: 'Equipment Boxes',  label: 'Turbine Title',            def: '6-Stage sCO₂ Turbine' },
    { id: 'eq_diff',      group: 'Equipment Boxes',  label: 'Diffuser Title',           def: 'Diffuser' },
    { id: 'eq_diff_sub',  group: 'Equipment Boxes',  label: 'Diffuser Subtitle',        def: 'Static P/T Recovery' },
    { id: 'eq_gen',       group: 'Equipment Boxes',  label: 'Generator Title',          def: 'Generator (η=98%)' },
    { id: 'eq_recup',     group: 'Recuperator Zones',label: 'Recuperator Title',        def: 'Multi-Stream Recuperator' },
    { id: 'rz_hot',       group: 'Recuperator Zones',label: 'Zone 1 (Hot Exhaust)',     def: 'Hot Exhaust Pass (LP CO₂)' },
    { id: 'rz_cold',      group: 'Recuperator Zones',label: 'Zone 2 (HP Recycle)',      def: 'HP Recycle & Diluent Pass' },
    { id: 'rz_cool',      group: 'Recuperator Zones',label: 'Zone 3 (Coolant / Heat)',  def: 'Blade Coolant + ASU/Comp Heat' },
    { id: 'eq_cooler',    group: 'Equipment Boxes',  label: 'CO₂ Cooler / Knockout',    def: 'CO₂ Cooler & Knockout' },
    { id: 'eq_cooler_sub',group: 'Equipment Boxes',  label: 'Cooler Subtitle',          def: 'H₂O Separation · 15 °C' },
    { id: 'eq_comp',      group: 'Equipment Boxes',  label: 'Main CO₂ Compressor',      def: 'Main CO₂ Compressor' },
    { id: 'eq_pump',      group: 'Equipment Boxes',  label: '3-Stage sCO₂ Pump',        def: '3-Stage sCO₂ Pump' },
    { id: 'eq_fuel',      group: 'Utilities & Feeds',label: 'Fuel Supply / Comp.',      def: 'CH₄ Fuel Compressor' },
    { id: 'eq_lox',       group: 'Utilities & Feeds',label: 'Stored LOX / Backup O₂',   def: 'Stored LOX / Backup O₂' },
    { id: 'eq_preheat',   group: 'Utilities & Feeds',label: 'External Preheat Boiler',  def: 'External Preheat Source' },
    { id: 'eq_asu',       group: 'Utilities & Feeds',label: 'Integrated ASU Block',     def: 'Integrated ASU + Heat Recovery' },
    { id: 'eq_bleed',     group: 'Utilities & Feeds',label: 'Loop Mass Bleed (V-CUS)',  def: 'CO₂ Loop Bleed (V-CUS)' },
    { id: 'st_tit',       group: 'Stream Labels',    label: 'Stream 1: Turbine Inlet',  def: '' },
    { id: 'st_s6',        group: 'Stream Labels',    label: 'Stream 2: S6 Exit',        def: '' },
    { id: 'st_exh',       group: 'Stream Labels',    label: 'Stream 3: Diffuser Exit',  def: '' },
    { id: 'st_cool_in',   group: 'Stream Labels',    label: 'Stream 4: Recup Cold Out', def: '' },
    { id: 'st_80bar',     group: 'Stream Labels',    label: 'Stream 5: 80 bar Suction', def: '' },
    { id: 'st_hp_cold',   group: 'Stream Labels',    label: 'Stream 6: Pump Discharge', def: '' },
    { id: 'st_dil',       group: 'Stream Labels',    label: 'Stream 7: Diluent CO₂',    def: '' },
    { id: 'st_blade',     group: 'Stream Labels',    label: 'Stream 8: Blade Coolant',  def: '' },
    { id: 'st_qint',      group: 'Stream Labels',    label: 'Stream 9: Comp/ASU Heat',  def: '' },
    { id: 'st_bleed',     group: 'Stream Labels',    label: 'Stream 10: Bleed Flow',    def: '' }
  ];

  const DEFAULT_LABELS = Object.fromEntries(LABEL_CATALOG.map(x => [x.id, x.def]));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f = n => Number(n.toFixed(1));

  function getLbl(state, id, autoText) {
    const ov = state.labels && state.labels[id];
    if (ov !== undefined && ov !== '') return ov;
    return autoText !== undefined ? autoText : (DEFAULT_LABELS[id] || '');
  }

  function buildMarkers(th) {
    const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto-start-reverse"><path d="M 0 1.4 L 9.2 5 L 0 8.6 z" fill="${col}"/></marker>`;
    return `<defs>${mk('aHot', th.hot)}${mk('aDiff', th.diffuser)}${mk('aWarm', th.warm)}${mk('aCold', th.cold)}${mk('aDense', th.dense)}${mk('aFuel', th.fuel)}${mk('aO2', th.o2)}${mk('aHeat', th.heat)}${mk('aBleed', th.bleed)}${mk('aIdle', th.idleStroke)}</defs>`;
  }

  function editableWrap(id, state, exportMode, bx, by, bw, bh, inner) {
    if (exportMode) return inner;
    const isSel = state.selectedId === id;
    return `<g class="pfd-editable" data-edit-id="${id}">${inner}<rect class="pfd-hover" x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="6" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="4 3" opacity="0" pointer-events="none"/>${isSel ? `<rect x="${f(bx - 3)}" y="${f(by - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" rx="6" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>` : ''}</g>`;
  }

  function drawPill(id, state, exportMode, cx, cy, line1, line2, strokeCol, th, mono = true) {
    if (!state.vis.telemetryPills && !line1) return '';
    const w = Math.max(82, Math.max((line1 || '').length, (line2 || '').length) * 6.5 + 16);
    const h = line2 ? 29 : 18, x = cx - w / 2, y = cy - h / 2;
    const sans = "'Inter', system-ui, sans-serif", mf = "'JetBrains Mono', monospace";
    const body = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="5" fill="${th.pillBg}" fill-opacity="0.95" stroke="${strokeCol}" stroke-width="1.2"/>` +
      `<text x="${f(cx)}" y="${f(y + (line2 ? 11.5 : 12.2))}" text-anchor="middle" font-family="${mono ? mf : sans}" font-size="${f(9.2 * th.fontBump)}" font-weight="700" fill="${strokeCol}">${esc(line1)}</text>` +
      (line2 ? `<text x="${f(cx)}" y="${f(y + 23.5)}" text-anchor="middle" font-family="${mf}" font-size="${f(8.5 * th.fontBump)}" font-weight="500" fill="${th.sub}">${esc(line2)}</text>` : '');
    return editableWrap(id, state, exportMode, x, y, w, h, body);
  }

  // =========================================================================
  // 1. FULL ZERO-CROSSING PLANAR PFD (+ DIFFUSER, NO AIR-COOLING)
  // =========================================================================
  function buildPlanarPFD(d, state, { exportMode = false, compact = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, sw = th.strokeW, vis = state.vis;
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1240, H = 680;
    const isP0 = d.p === 0, isP10 = d.p === 10, isFired = d.p >= 1, isBleed = d.extraction > 0.01, isPump = d.pumpMW > 0.01;
    const out = [];

    out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
    out.push(buildMarkers(th));
    out.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`);

    // Subtle regime banner at top-left
    if (!compact) {
      const tag = d.p === 0 ? 'P0 · Zero-Fuel Motoring (η_is = 0)' : (d.p === 1 ? 'P1 · FSNL Ignition' : (d.p === 9 ? 'P9 · Base Load (ASU Decoupled)' : (d.p === 10 ? 'P10 · Design Point (ASU Integrated)' : `P${d.p} · Part-Load Ramp (${d.cond})`)));
      out.push(`<rect x="18" y="14" width="380" height="32" rx="7" fill="#f8fafc" stroke="${isP10 ? th.cold : (d.p === 9 ? th.warm : th.boxStroke)}" stroke-width="1.3"/>`);
      out.push(`<text x="30" y="34" font-family="${sans}" font-size="${f(11.5 * th.fontBump)}" font-weight="800" fill="${th.text}">${esc(tag)}</text>`);
      out.push(`<text x="414" y="34" font-family="${mono}" font-size="${f(10.2 * th.fontBump)}" font-weight="600" fill="${th.sub}">W_elec: ${d.grossMW.toFixed(1)} MW · Eff: ${d.eff === null ? 'N/A' : d.eff.toFixed(1) + '%'} · Comp: ${d.compMW.toFixed(1)} MW · Pump: ${d.pumpMW.toFixed(1)} MW</text>`);
    }

    // ---- PIPES (ZERO CROSSINGS) ----
    const pipe = (pathD, col, mEnd, dash = '', wMul = 1) =>
      `<path d="${pathD}" fill="none" stroke="${col}" stroke-width="${f(sw * wMul)}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${mEnd ? ` marker-end="url(#${mEnd})"` : ''}/>`;

    // 1. Top Gas Spine: Combustor(340,210) -> Turbine(418,210) -> Diffuser(650,210) -> Recuperator(860,210)
    out.push(pipe('M 340 210 L 416 210', isFired ? th.hot : th.warm, 'aHot', '', 1.25));
    out.push(pipe('M 584 210 L 648 210', th.diffuser, 'aDiff', '', 1.2));
    out.push(pipe('M 745 210 L 858 210', isFired ? th.warm : th.cold, 'aWarm', '', 1.2));

    // 2. Generator shaft: Turbine top (500,154) -> Generator bottom (500,114)
    out.push(`<line x1="500" y1="154" x2="500" y2="114" stroke="${th.shaft}" stroke-width="4.5"/><line x1="500" y1="154" x2="500" y2="114" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="4 3"/>`);

    // 3. Feeds into Combustor (Left): Fuel, LOX, External Preheat
    out.push(pipe('M 145 148 L 172 148 L 172 184 L 193 184', isFired ? th.fuel : th.idleStroke, isFired ? 'aFuel' : 'aIdle', isFired ? '' : '5 3'));
    out.push(pipe('M 145 214 L 193 214', (isFired && !isP10) ? th.o2 : th.idleStroke, (isFired && !isP10) ? 'aO2' : 'aIdle', (isFired && !isP10) ? '' : '5 3'));
    out.push(pipe('M 145 280 L 172 280 L 172 242 L 193 242', isP0 ? th.heat : th.idleStroke, isP0 ? 'aHeat' : 'aIdle', isP0 ? '' : '5 3'));

    // 4. Integrated ASU -> Online O2 along top sky lane (y=42) to Combustor top (268,162) + Thermal Integration down to Recup top (962,145)
    out.push(pipe('M 860 54 L 268 54 L 268 160', isP10 ? th.o2 : th.idleStroke, isP10 ? 'aO2' : 'aIdle', isP10 ? '' : '6 4'));
    if (vis.thermalInt) {
      out.push(pipe('M 962 106 L 962 143', isP10 ? th.heat : th.idleStroke, isP10 ? 'aHeat' : 'aIdle', '5 3', 1.1));
      // Main CO2 Compressor intercooler thermal integration (exclusive heat integration — NO air cooling!)
      out.push(pipe('M 718 492 L 718 442 L 902 442 L 902 387', th.heat, 'aHeat', '5 3', 1.0));
    }

    // 5. Recuperator Bottom-Right (995,385) -> CO2 Cooler & Knockout (995,492)
    out.push(pipe('M 995 385 L 995 490', th.cold, 'aCold', '', 1.15));

    // 6. Loop Mass Bleed (V-CUS): Cooler Right (1048,528) -> Bleed Export (1098,528)
    out.push(pipe('M 1048 528 L 1096 528', isBleed ? th.bleed : th.idleStroke, isBleed ? 'aBleed' : 'aIdle', isBleed ? '' : '5 3'));

    // 7. Bottom Cold Spine: Cooler Left (892,528) -> Main CO2 Compressor (802,528) -> 80 bar -> 3-Stage Pump (545,528)
    out.push(pipe('M 892 528 L 802 528', th.cold, 'aCold', '', 1.15));
    out.push(pipe('M 635 528 L 547 528', th.dense, 'aDense', '', 1.2));

    // 8. Pump Discharge -> Corridor Lane 3 (y=386) -> Recuperator Cold Inlet (860,360)
    out.push(pipe('M 380 528 L 210 528 L 210 386 L 818 386 L 818 360 L 858 360', isPump ? th.dense : th.cold, isPump ? 'aDense' : 'aCold', '', 1.2));

    // 9. Diluent CO2 (Corridor Lane 2, y=332): Recuperator (860,332) -> Combustor bottom (268,262)
    out.push(pipe('M 860 332 L 268 332 L 268 264', th.warm, 'aWarm', '', 1.15));

    // 10. 400 °C Turbine Blade Coolant (Corridor Lane 1, y=296): Recuperator (860,296) -> Turbine bottom (500,266)
    out.push(pipe('M 860 296 L 500 296 L 500 268', th.cold, 'aCold', '5 3', 1.0));

    // ---- EQUIPMENT BOXES (ALL CLICK-TO-EDIT) ----
    const drawBox = (id, subId, x, y, w, h, titleTxt, subTxt, fill, stroke, tCol, active = true) => {
      const fCol = active ? fill : th.idleFill, sCol = active ? stroke : th.idleStroke, txtC = active ? tCol : th.idleText;
      const body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fCol}" stroke="${sCol}" stroke-width="${f(active ? sw : 1.4)}"${active ? '' : ' stroke-dasharray="5 3"'}/>` +
        `<text x="${f(x + w / 2)}" y="${f(y + (subTxt ? h * 0.43 : h * 0.54))}" text-anchor="middle" font-family="${sans}" font-size="${f(11 * th.fontBump)}" font-weight="700" fill="${txtC}">${esc(titleTxt)}</text>` +
        (subTxt ? `<text x="${f(x + w / 2)}" y="${f(y + h * 0.72)}" text-anchor="middle" font-family="${mono}" font-size="${f(9.2 * th.fontBump)}" font-weight="500" fill="${active ? th.sub : th.idleText}">${esc(subTxt)}</text>` : '');
      return editableWrap(id, state, exportMode, x, y, w, h, body);
    };

    // Combustor
    out.push(drawBox('eq_comb', 'eq_comb_sub', 195, 162, 145, 100, getLbl(state, 'eq_comb'), getLbl(state, 'eq_comb_sub'), isFired ? '#fef2f2' : '#f8fafc', isFired ? th.hot : th.boxStroke, th.text, true));

    // 6-Stage sCO2 Turbine (Expanding Trapezoid)
    const turbTitle = getLbl(state, 'eq_turb');
    const turbSub = `η_is=${d.turbineStages[0].eta.toFixed(2)} · ΣW=${d.turbMechMW.toFixed(1)} MW`;
    out.push(editableWrap('eq_turb', state, exportMode, 418, 154, 166, 112,
      `<polygon points="418,176 584,154 584,266 418,244" fill="#eef2ff" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="501" y="205" text-anchor="middle" font-family="${sans}" font-size="${f(11 * th.fontBump)}" font-weight="800" fill="${th.text}">${esc(turbTitle)}</text>` +
      `<text x="501" y="224" text-anchor="middle" font-family="${mono}" font-size="${f(9.2 * th.fontBump)}" font-weight="600" fill="${th.sub}">${esc(turbSub)}</text>`
    ));

    // Diffuser (Diverging Recovery Duct between S6 Exit and Recuperator!)
    out.push(editableWrap('eq_diff', state, exportMode, 650, 172, 95, 76,
      `<polygon points="650,184 745,172 745,248 650,236" fill="#f5f3ff" stroke="${th.diffuser}" stroke-width="${f(sw)}"/>` +
      `<text x="698" y="206" text-anchor="middle" font-family="${sans}" font-size="${f(10.5 * th.fontBump)}" font-weight="800" fill="${th.diffuser}">${esc(getLbl(state, 'eq_diff'))}</text>` +
      `<text x="698" y="222" text-anchor="middle" font-family="${mono}" font-size="${f(8.5 * th.fontBump)}" fill="${th.sub}">${esc(getLbl(state, 'eq_diff_sub'))}</text>`
    ));

    // Generator
    out.push(drawBox('eq_gen', null, 434, 68, 132, 46, getLbl(state, 'eq_gen'), `${d.grossMW.toFixed(1)} MW Elec.`, '#eff6ff', th.cold, th.text, true));

    // Multi-Stream Recuperator + 3 Editable Sub-Zones
    out.push(editableWrap('eq_recup', state, exportMode, 860, 145, 205, 240,
      `<rect x="860" y="145" width="205" height="240" rx="10" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="${f(sw)}"/>` +
      `<text x="962.5" y="166" text-anchor="middle" font-family="${sans}" font-size="${f(11 * th.fontBump)}" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup'))}</text>`
    ));
    out.push(editableWrap('rz_hot', state, exportMode, 872, 178, 181, 56,
      `<rect x="872" y="178" width="181" height="56" rx="6" fill="${th.zoneHot}" stroke="${th.warm}" stroke-width="1.1"/>` +
      `<text x="962.5" y="202" text-anchor="middle" font-family="${sans}" font-size="${f(9.6 * th.fontBump)}" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_hot'))}</text>` +
      `<text x="962.5" y="220" text-anchor="middle" font-family="${mono}" font-size="${f(8.8 * th.fontBump)}" fill="${th.sub}">In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(1)} bar</text>`
    ));
    out.push(editableWrap('rz_cold', state, exportMode, 872, 244, 181, 56,
      `<rect x="872" y="244" width="181" height="56" rx="6" fill="${th.zoneCold}" stroke="${th.cold}" stroke-width="1.1"/>` +
      `<text x="962.5" y="268" text-anchor="middle" font-family="${sans}" font-size="${f(9.6 * th.fontBump)}" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cold'))}</text>` +
      `<text x="962.5" y="286" text-anchor="middle" font-family="${mono}" font-size="${f(8.8 * th.fontBump)}" fill="${th.sub}">T_dil Out: ${d.tDil.toFixed(1)} °C</text>`
    ));
    out.push(editableWrap('rz_cool', state, exportMode, 872, 310, 181, 62,
      `<rect x="872" y="310" width="181" height="62" rx="6" fill="${th.zoneInt}" stroke="${th.heat}" stroke-width="1.1" stroke-dasharray="4 2"/>` +
      `<text x="962.5" y="334" text-anchor="middle" font-family="${sans}" font-size="${f(9.4 * th.fontBump)}" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cool'))}</text>` +
      `<text x="962.5" y="352" text-anchor="middle" font-family="${mono}" font-size="${f(8.6 * th.fontBump)}" fill="${th.sub}">Coolant ${d.tCoolSupply.toFixed(0)} °C · ${isP10 ? 'ASU ON' : 'Comp Q_rej'}</text>`
    ));

    // Cooler/Knockout, Main CO2 Compressor, 3-Stage sCO2 Pump
    out.push(drawBox('eq_cooler', 'eq_cooler_sub', 892, 492, 156, 72, getLbl(state, 'eq_cooler'), getLbl(state, 'eq_cooler_sub'), '#f0f9ff', th.cold, th.text, true));
    out.push(drawBox('eq_comp', null, 635, 492, 167, 72, getLbl(state, 'eq_comp'), `${d.activeCompStages} Stg · ${d.compMW.toFixed(1)} MW (Q ${d.compQRejTotalMW.toFixed(1)})`, '#eef2ff', th.boxStroke, th.text, true));
    out.push(drawBox('eq_pump', null, 380, 492, 165, 72, getLbl(state, 'eq_pump'), isPump ? `${d.activePumpStages} Stg · ${d.pumpMW.toFixed(1)} MW` : 'IDLE (P_in < 80 bar)', '#f0fdfa', th.dense, th.text, isPump));

    // External Utilities: Fuel Comp, LOX, Preheat, Integrated ASU, Bleed
    out.push(drawBox('eq_fuel', null, 18, 120, 127, 56, getLbl(state, 'eq_fuel'), isFired ? `${d.fuel.toFixed(2)} kg/s · ${d.wFuelCompMW.toFixed(1)} MW` : 'OFF (0 kg/s)', '#fffbeb', th.fuel, th.text, isFired));
    out.push(drawBox('eq_lox', null, 18, 186, 127, 56, getLbl(state, 'eq_lox'), (isFired && !isP10) ? `${d.o2.toFixed(2)} kg/s LOX` : (isP10 ? 'STANDBY (ASU ON)' : 'OFF'), '#f0fdfa', th.o2, th.text, isFired && !isP10));
    out.push(drawBox('eq_preheat', null, 18, 252, 127, 56, getLbl(state, 'eq_preheat'), isP0 ? `ACTIVE · ${d.qPreheatMW.toFixed(2)} MW` : 'OFF (Fired)', '#fff7ed', th.heat, th.text, isP0));
    out.push(drawBox('eq_asu', null, 860, 26, 205, 80, getLbl(state, 'eq_asu'), isP10 ? `ONLINE · O₂ ${d.o2.toFixed(1)} kg/s (+40.5°C)` : 'DECOUPLED / STANDBY', '#f0f9ff', th.cold, th.text, isP10));
    out.push(drawBox('eq_bleed', null, 1098, 494, 124, 68, getLbl(state, 'eq_bleed'), isBleed ? `OPEN · ${d.extraction.toFixed(1)} kg/s` : 'CLOSED (0 kg/s)', '#fff1f2', th.bleed, th.text, isBleed));

    // ---- STREAM TELEMETRY PILLS (ALL CLICK-TO-EDIT) ----
    if (vis.telemetryPills) {
      out.push(drawPill('st_tit', state, exportMode, 378, 182, getLbl(state, 'st_tit', `${d.tin.toFixed(1)} °C`), `${d.pin.toFixed(1)} bar`, th.hot, th));
      out.push(drawPill('st_s6', state, exportMode, 616, 182, getLbl(state, 'st_s6', `S6: ${d.s6OutT.toFixed(0)} °C`), `${d.s6OutP.toFixed(1)} bar`, th.diffuser, th));
      out.push(drawPill('st_exh', state, exportMode, 800, 182, getLbl(state, 'st_exh', `Diff: ${d.texh.toFixed(0)} °C`), `${d.pexh.toFixed(1)} bar · ${d.exhFlow.toFixed(0)} kg/s`, th.warm, th));
      out.push(drawPill('st_80bar', state, exportMode, 590, 560, getLbl(state, 'st_80bar', '80.0 bar / 15 °C'), 'Pump Suction Split', th.dense, th));
      out.push(drawPill('st_hp_cold', state, exportMode, 515, 386, getLbl(state, 'st_hp_cold', `HP CO₂: ${d.hpFlow.toFixed(0)} kg/s`), `${d.pMax.toFixed(1)} bar`, th.dense, th));
      out.push(drawPill('st_dil', state, exportMode, 430, 332, getLbl(state, 'st_dil', `Diluent: ${d.tDil.toFixed(1)} °C`), `${d.dilFlow.toFixed(0)} kg/s CO₂`, th.warm, th));
      out.push(drawPill('st_blade', state, exportMode, 690, 296, getLbl(state, 'st_blade', `Coolant: ${d.tCoolSupply.toFixed(0)} °C`), `${d.coolFlow.toFixed(1)} kg/s`, th.cold, th));
      if (vis.thermalInt) out.push(drawPill('st_qint', state, exportMode, 805, 442, getLbl(state, 'st_qint', `Comp Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW`), 'Exclusive Heat Integration', th.heat, th));
      if (isBleed) out.push(drawPill('st_bleed', state, exportMode, 1160, 466, getLbl(state, 'st_bleed', `Bleed = ${d.extraction.toFixed(2)} kg/s`), 'Matches Fuel + O₂', th.bleed, th));
    }

    // Bottom Basis Note
    if (vis.basisNote && !compact) {
      out.push(`<rect x="18" y="622" width="${W - 36}" height="40" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>`);
      out.push(`<text x="${W / 2}" y="646" text-anchor="middle" font-family="${mono}" font-size="${f(10 * th.fontBump)}" font-weight="600" fill="${th.sub}">Model Basis: 100% CO₂ Lumped Working Fluid · Exclusive ASU/Compressor Thermal Integration (No Air Cooling) · 80.0 bar / 15 °C Pump Boundary · Diffuser Recovery Included</text>`);
    }

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H };
  }

  // =========================================================================
  // 2. 2×2 STARTUP PROGRESSION MATRIX (P0, P1, P9, P10)
  // =========================================================================
  function buildMatrix2x2(phases, state, { exportMode = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web;
    const W = 1280, H = 760, pw = 612, ph = 352;
    const slots = [
      { d: phases[0],  x: 18,  y: 18,  title: 'A. P0 — Zero-Fuel Motoring (η_is = 0, Preheat ON)' },
      { d: phases[1],  x: 650, y: 18,  title: 'B. P1 — FSNL Ignition (LOX + Pump ON, W_elec = 0)' },
      { d: phases[9],  x: 18,  y: 390, title: 'C. P9 — Base Load (ASU Decoupled, V-CUS Bleed OPEN)' },
      { d: phases[10], x: 650, y: 390, title: 'D. P10 — Design Point (ASU Integrated, 583.2 MW / 76.0%)' }
    ];
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    slots.forEach(s => {
      const inner = buildPlanarPFD(s.d, state, { exportMode: true, compact: true });
      const innerBody = inner.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      out.push(`<g transform="translate(${s.x} ${s.y})">`);
      out.push(`<rect x="0" y="0" width="${pw}" height="${ph}" rx="10" fill="#ffffff" stroke="${s.d.p === 10 ? th.cold : (s.d.p === 9 ? th.warm : '#cbd5e1')}" stroke-width="1.6"/>`);
      out.push(`<rect x="0" y="0" width="${pw}" height="28" rx="10" fill="#f8fafc"/><line x1="0" y1="28" x2="${pw}" y2="28" stroke="#e2e8f0" stroke-width="1"/>`);
      out.push(`<text x="12" y="18.5" font-family="'Inter', sans-serif" font-size="11.5" font-weight="800" fill="${th.text}">${esc(s.title)}</text>`);
      out.push(`<g transform="translate(6 32) scale(0.483 0.468)">${innerBody}</g>`);
      out.push(`</g>`);
    });
    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H };
  }

  // =========================================================================
  // 3. RECUPERATOR & EXCLUSIVE THERMAL INTEGRATION CONTROL VOLUME (CV)
  // =========================================================================
  function buildRecupCV(d, phases, state, { exportMode = false } = {}) {
    const th = THEMES[state.theme] || THEMES.web, p9 = phases[9], p10 = phases[10];
    const sans = "'Inter', system-ui, sans-serif", mono = "'JetBrains Mono', monospace";
    const W = 1140, H = 560, isP10 = d.p === 10;
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, buildMarkers(th), `<rect x="0" y="0" width="${W}" height="${H}" fill="${th.bg}"/>`];

    out.push(`<text x="28" y="34" font-family="${sans}" font-size="15" font-weight="800" fill="${th.text}">Multi-Stream Recuperator &amp; Exclusive Thermal Integration Control Volume — P${d.p} (${esc(d.mode)})</text>`);
    out.push(`<text x="28" y="54" font-family="${mono}" font-size="11" fill="${th.sub}">Post-Diffuser Hot Exhaust vs. Cold HP CO₂ Recycle · ASU/Compressor Heat Recovery (No Air Cooling)</text>`);

    // Dashed CV Boundary
    out.push(`<rect x="290" y="88" width="560" height="360" rx="14" fill="${th.recupFill}" stroke="${th.boxStroke}" stroke-width="2.2" stroke-dasharray="7 4"/>`);
    out.push(`<text x="570" y="116" text-anchor="middle" font-family="${sans}" font-size="13" font-weight="800" fill="${th.text}">${esc(getLbl(state, 'eq_recup'))} (Control Volume)</text>`);

    // 3 Internal Channels
    out.push(`<rect x="330" y="140" width="480" height="72" rx="8" fill="${th.zoneHot}" stroke="${th.warm}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="170" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_hot'))}</text>`);
    out.push(`<text x="570" y="192" text-anchor="middle" font-family="${mono}" font-size="10.5" fill="${th.sub}">Diffuser Exit In: ${d.texh.toFixed(1)} °C · ${d.pexh.toFixed(2)} bar · h = ${d.recup.hHotIn.toFixed(1)} kJ/kg (S6: ${d.s6OutT.toFixed(1)} °C / ${d.s6OutP.toFixed(2)} bar)</text>`);

    out.push(`<rect x="330" y="232" width="480" height="78" rx="8" fill="${th.zoneCold}" stroke="${th.cold}" stroke-width="1.5"/>`);
    out.push(`<text x="570" y="262" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cold'))}</text>`);
    out.push(`<text x="570" y="284" text-anchor="middle" font-family="${mono}" font-size="10.5" fill="${th.sub}">HP CO₂ In: ${d.hpFlow.toFixed(1)} kg/s (h = ${d.recup.hColdIn.toFixed(1)} kJ/kg) → Diluent Out: ${d.tDil.toFixed(1)} °C (${d.dilFlow.toFixed(1)} kg/s)</text>`);

    out.push(`<rect x="330" y="330" width="480" height="84" rx="8" fill="${th.zoneInt}" stroke="${th.heat}" stroke-width="1.5" stroke-dasharray="5 3"/>`);
    out.push(`<text x="570" y="358" text-anchor="middle" font-family="${sans}" font-size="12" font-weight="700" fill="${th.text}">${esc(getLbl(state, 'rz_cool'))}</text>`);
    out.push(`<text x="570" y="378" text-anchor="middle" font-family="${mono}" font-size="10.5" fill="${th.sub}">Blade Coolant Bleed: ${d.coolFlow.toFixed(1)} kg/s @ ${d.tCoolSupply.toFixed(1)} °C</text>`);
    out.push(`<text x="570" y="398" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.heat}">Comp Intercooler Q_rej: ${d.compQRejTotalMW.toFixed(1)} MW · ASU Heat Integration: ${isP10 ? 'ACTIVE (+40.5 °C T_dil lift)' : 'DECOUPLED'}</text>`);

    // External Streams Entering/Leaving CV
    const arr = (p, col, m) => `<path d="${p}" fill="none" stroke="${col}" stroke-width="2.6" marker-end="url(#${m})"/>`;
    out.push(arr('M 42 176 L 326 176', th.warm, 'aWarm'));
    out.push(`<text x="175" y="164" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.warm}">From Diffuser: ${d.texh.toFixed(1)} °C / ${d.pexh.toFixed(1)} bar</text>`);

    out.push(arr('M 810 176 L 1094 176', th.cold, 'aCold'));
    out.push(`<text x="955" y="164" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.cold}">To CO₂ Cooler &amp; Knockout (${d.exhFlow.toFixed(1)} kg/s)</text>`);

    out.push(arr('M 1094 271 L 814 271', th.dense, 'aDense'));
    out.push(`<text x="955" y="258" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.dense}">From 3-Stage Pump (${d.pMax.toFixed(1)} bar · ${d.hpFlow.toFixed(1)} kg/s)</text>`);

    out.push(arr('M 330 271 L 46 271', th.hot, 'aHot'));
    out.push(`<text x="180" y="258" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.hot}">To Combustor Diluent: ${d.tDil.toFixed(1)} °C</text>`);

    out.push(arr('M 330 372 L 46 372', th.cold, 'aCold'));
    out.push(`<text x="180" y="359" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.cold}">To 6-Stage Turbine Cooling (${d.tCoolSupply.toFixed(0)} °C)</text>`);

    out.push(arr('M 1094 372 L 814 372', th.heat, 'aHeat'));
    out.push(`<text x="955" y="359" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="700" fill="${th.heat}">${isP10 ? 'ASU + Comp Heat Integration (ON)' : 'Comp Intercooling Q_rej (' + d.compQRejTotalMW.toFixed(1) + ' MW)'}</text>`);

    // P9 -> P10 Thermal Integration Benchmark Strip
    out.push(`<rect x="28" y="476" width="${W - 56}" height="62" rx="9" fill="#f0f9ff" stroke="${th.cold}" stroke-width="1.4"/>`);
    out.push(`<text x="48" y="500" font-family="${sans}" font-size="11.5" font-weight="800" fill="${th.cold}">P9 → P10 ASU Thermal Integration Impact (Rev3 Verified)</text>`);
    out.push(`<text x="48" y="522" font-family="${mono}" font-size="10.8" fill="${th.text}">T_dil: ${p9.tDil.toFixed(1)} → ${p10.tDil.toFixed(1)} °C (+${(p10.tDil - p9.tDil).toFixed(1)} °C) · Fuel Heat Input: ${p9.qInMW.toFixed(1)} → ${p10.qInMW.toFixed(1)} MW (−${(p9.qInMW - p10.qInMW).toFixed(1)} MW) · Gross: ${p9.grossMW.toFixed(1)} → ${p10.grossMW.toFixed(1)} MW (+${(p10.grossMW - p9.grossMW).toFixed(1)} MW)</text>`);

    out.push(`</svg>`);
    return { svg: out.join('\n'), width: W, height: H };
  }

  global.ALLAM_PFD = {
    THEMES,
    LABEL_CATALOG,
    DEFAULT_LABELS,
    buildPlanarPFD,
    buildMatrix2x2,
    buildRecupCV
  };
})(window);