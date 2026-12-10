/**
 * Allam Cycle Suite — Shared Chart.js Plugins, Draggable Callouts & PNG/SVG Export Engine
 * Used by Studios 01–05 alongside allam_data.js and allam_studio_ui.js.
 */
(function (global) {
  'use strict';

  const UI = () => global.ALLAM_UI;

  const tooltipBase = {
    backgroundColor: 'rgba(15, 23, 42, 0.94)',
    titleColor: '#f8fafc', bodyColor: '#e2e8f0', borderColor: '#334155', borderWidth: 1,
    padding: 10, cornerRadius: 8, usePointStyle: true,
    titleFont: { size: 11.5, weight: '700' },
    bodyFont: { size: 11, family: "'JetBrains Mono', monospace" }
  };

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
    ctx.beginPath();
    ctx.moveTo(x + rad.tl, y);
    ctx.lineTo(x + w - rad.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad.tr);
    ctx.lineTo(x + w, y + h - rad.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad.br, y + h);
    ctx.lineTo(x + rad.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad.bl);
    ctx.lineTo(x, y + rad.tl);
    ctx.quadraticCurveTo(x, y, x + rad.tl, y);
    ctx.closePath();
  }

  function mapBrokenFlow(val, isZoom, p) {
    if (isZoom) return p === 0 ? null : val;
    if (val <= 400) return val;
    if (val >= 1100) return 500 + (val - 1100);
    return 400 + ((val - 400) / 700) * 100;
  }

  function regimePointColors(vis, baseCol, th) {
    return vis.map(d => d.p === 10 ? th.p10 : (d.p === 9 ? th.p9 : (d.p === 1 ? th.p1 : (d.p === 0 ? th.p0 : baseCol))));
  }

  function makePhaseInter(vis, onHoverP, onClickP) {
    return {
      onHover: (evt, els, ch) => {
        let nextP = null;
        if (els && els.length > 0 && vis[els[0].index]) nextP = vis[els[0].index].p;
        else {
          try {
            const pos = Chart.helpers.getRelativePosition(evt, ch);
            if (pos.x >= ch.chartArea.left && pos.x <= ch.chartArea.right && pos.y >= ch.chartArea.top && pos.y <= ch.chartArea.bottom) {
              const idx = ch.scales.x.getValueForPixel(pos.x);
              if (idx >= 0 && idx < vis.length) nextP = vis[idx].p;
            }
          } catch (_) {}
        }
        if (onHoverP) onHoverP(nextP);
      },
      onClick: (evt, els) => {
        if (els && els.length > 0 && vis[els[0].index] && onClickP) onClickP(vis[els[0].index].p);
      }
    };
  }

  function syncStackedAxisWidth(chTop, chBot, sf = 1) {
    if (!chTop || !chBot || !chTop.scales || !chBot.scales) return;
    const getLeftId = ch => ['y', 'y1', 'y2'].find(id => ch.scales[id] && ch.options.scales[id] && ch.options.scales[id].display !== false && ch.options.scales[id].position === 'left');
    ['y', 'y1', 'y2'].forEach(id => {
      if (chTop.options.scales[id]) delete chTop.options.scales[id].afterFit;
      if (chBot.options.scales[id]) delete chBot.options.scales[id].afterFit;
    });
    chTop.options.layout = { padding: { right: Math.round(12 * sf) } };
    chBot.options.layout = { padding: { right: Math.round(12 * sf) } };
    chTop.update('none');
    chBot.update('none');

    const topL = getLeftId(chTop), botL = getLeftId(chBot);
    if (topL && botL) {
      const w = Math.ceil(Math.max(chTop.scales[topL].width, chBot.scales[botL].width) + 4 * sf);
      chTop.options.scales[topL].afterFit = a => { a.width = w; };
      chBot.options.scales[botL].afterFit = a => { a.width = w; };
    }
    let botR = 0;
    ['y1', 'y2'].forEach(id => {
      if (chBot.scales[id] && chBot.options.scales[id] && chBot.options.scales[id].display !== false && chBot.options.scales[id].position === 'right') {
        botR += chBot.scales[id].width || 0;
      }
    });
    if (botR > 0) chTop.options.layout = { padding: { right: Math.ceil(botR + 12 * sf) } };
    chTop.update('none');
    chBot.update('none');
  }

  function computePressureSplitPolygons(vis, xScale, yScale, pMid = 80) {
    const y80 = yScale.getPixelForValue(pMid);
    const upper = [], lower = [];
    if (vis.length >= 2) {
      const topPts = [];
      for (let i = 0; i < vis.length; i++) {
        const d = vis[i], px = xScale.getPixelForValue(i);
        if (d.pin >= pMid) {
          if (i > 0 && vis[i - 1].pin < pMid) {
            const prev = vis[i - 1], t = (pMid - prev.pin) / (d.pin - prev.pin);
            topPts.push({ x: xScale.getPixelForValue(i - 1) + t * (px - xScale.getPixelForValue(i - 1)), y: y80 });
          }
          topPts.push({ x: px, y: yScale.getPixelForValue(d.pin) });
        }
      }
      if (topPts.length >= 2) {
        upper.push({ x: topPts[0].x, y: y80 }, ...topPts, { x: topPts[topPts.length - 1].x, y: y80 });
      }
      lower.push({ x: xScale.getPixelForValue(0), y: y80 });
      vis.forEach((d, i) => lower.push({ x: xScale.getPixelForValue(i), y: yScale.getPixelForValue(Math.min(pMid, d.pexh)) }));
      lower.push({ x: xScale.getPixelForValue(vis.length - 1), y: y80 });
    }
    return { upper, lower, y80 };
  }

  // =========================================================================
  // 1. UNIFIED CHART.JS PLUGINS
  // =========================================================================
  const whiteBgPlugin = {
    id: 'whiteBg',
    beforeDraw(chart) {
      const { ctx, width, height } = chart;
      ctx.save(); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); ctx.restore();
    }
  };

  const phaseDecorPlugin = {
    id: 'phaseDecor',
    beforeDatasetsDraw(chart, args, opts) {
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea, scales } = chart;
      const x = scales.x, y = scales.y;
      const vis = opts.visibleData || [];
      if (!chartArea || !x) return;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const REGIMES = UI().REGIMES;
      const step = vis.length > 1 ? (x.getPixelForValue(1) - x.getPixelForValue(0)) : (chartArea.right - chartArea.left);
      const half = step / 2;
      const getBand = (s, e) => {
        const left = Math.max(chartArea.left, x.getPixelForValue(s) - half);
        const right = Math.min(chartArea.right, x.getPixelForValue(e) + half);
        return { left, right, width: Math.max(0, right - left) };
      };

      ctx.save();
      if (opts.showRegimeShading && vis.length) {
        REGIMES.forEach(reg => {
          const sIdx = vis.findIndex(d => d.p >= reg.startP && d.p <= reg.endP);
          if (sIdx === -1) return;
          let eIdx = sIdx;
          for (let i = sIdx; i < vis.length; i++) if (vis[i].p <= reg.endP) eIdx = i;
          const { left, width } = getBand(sIdx, eIdx);
          if (width > 0) { ctx.fillStyle = reg.fill; ctx.fillRect(left, chartArea.top, width, chartArea.bottom - chartArea.top); }
        });
      }

      if (opts.showTopStrip && vis.length) {
        const stripH = 19 * sf, stripY = chartArea.top - stripH - 5 * sf;
        if (stripY >= 0) {
          REGIMES.forEach(reg => {
            const sIdx = vis.findIndex(d => d.p >= reg.startP && d.p <= reg.endP);
            if (sIdx === -1) return;
            let eIdx = sIdx;
            for (let i = sIdx; i < vis.length; i++) if (vis[i].p <= reg.endP) eIdx = i;
            const { left, width } = getBand(sIdx, eIdx);
            if (width <= 3 * sf) return;
            const bx = left + 1.5 * sf, bw = Math.max(2, width - 3 * sf);
            ctx.fillStyle = reg.stripBg; ctx.strokeStyle = reg.stripBorder; ctx.lineWidth = 1 * sf;
            drawRoundRect(ctx, bx, stripY, bw, stripH, 4 * sf); ctx.fill(); ctx.stroke();
            ctx.font = `600 ${(9.1 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
            ctx.fillStyle = reg.textColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            let txt = reg.fullLabel;
            if (ctx.measureText(txt).width > bw - 6 * sf) txt = reg.shortLabel;
            if (ctx.measureText(txt).width > bw - 4 * sf) txt = reg.key;
            if (ctx.measureText(txt).width <= bw - 2 * sf) ctx.fillText(txt, bx + bw / 2, stripY + stripH / 2 + 0.5 * sf);
          });
        }
      }

      if (opts.dtEnvelope && y && chart.options.scales.y.display !== false && vis.length >= 2) {
        ctx.fillStyle = th.fillRed; ctx.beginPath();
        vis.forEach((d, i) => (i === 0 ? ctx.moveTo(x.getPixelForValue(i), y.getPixelForValue(d.tin)) : ctx.lineTo(x.getPixelForValue(i), y.getPixelForValue(d.tin))));
        for (let i = vis.length - 1; i >= 0; i--) ctx.lineTo(x.getPixelForValue(i), y.getPixelForValue(vis[i].texh));
        ctx.closePath(); ctx.fill();
      }

      if (opts.flowSplit && y && chart.options.scales.y.display !== false && vis.length >= 2) {
        const sp = vis.map((d, i) => ({ i, d })).filter(it => it.d.p >= 8);
        if (sp.length >= 2) {
          ctx.fillStyle = th.fillSky; ctx.beginPath();
          sp.forEach((it, k) => {
            const px = x.getPixelForValue(it.i), py = y.getPixelForValue(mapBrokenFlow(it.d.exhFlow, !!opts.isZoom, it.d.p));
            k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          });
          for (let k = sp.length - 1; k >= 0; k--) {
            ctx.lineTo(x.getPixelForValue(sp[k].i), y.getPixelForValue(mapBrokenFlow(sp[k].d.hpFlow, !!opts.isZoom, sp[k].d.p)));
          }
          ctx.closePath(); ctx.fill();
        }
      }

      if (opts.pressureSplit && y && chart.options.scales.y.display !== false && vis.length >= 2) {
        const { upper, lower } = computePressureSplitPolygons(vis, x, y, opts.pMid || 80);
        if (opts.hasPin && upper.length >= 3) {
          ctx.fillStyle = th.fillTeal; ctx.beginPath();
          upper.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath(); ctx.fill();
        }
        if (opts.hasPexh && lower.length >= 3) {
          ctx.fillStyle = th.fillIndigo; ctx.beginPath();
          lower.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath(); ctx.fill();
        }
      }

      if (opts.vDividers && opts.vDividers.length) {
        opts.vDividers.forEach(vd => {
          const vx = (x.getPixelForValue(vd.idxL) + x.getPixelForValue(vd.idxR)) / 2;
          if (vd.shadeRight) { ctx.fillStyle = vd.shadeRight; ctx.fillRect(vx, chartArea.top, chartArea.right - vx, chartArea.bottom - chartArea.top); }
          ctx.beginPath(); ctx.strokeStyle = vd.color; ctx.lineWidth = 1.5 * sf;
          ctx.setLineDash([5 * sf, 4 * sf]); ctx.moveTo(vx, chartArea.top); ctx.lineTo(vx, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
          ctx.font = `700 ${(8.3 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
          ctx.fillStyle = vd.color; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          ctx.fillText(vd.label || '', Math.min(vx, chartArea.right - 45 * sf), chartArea.top + 4 * sf);
        });
      }

      if (opts.showDivider && vis.length) {
        const i9 = vis.findIndex(d => d.p === 9), i10 = vis.findIndex(d => d.p === 10);
        if (i9 !== -1 && i10 !== -1) {
          const divX = (x.getPixelForValue(i9) + x.getPixelForValue(i10)) / 2;
          ctx.beginPath(); ctx.strokeStyle = th.divider; ctx.lineWidth = 1.6 * sf;
          ctx.setLineDash([5 * sf, 4 * sf]); ctx.moveTo(divX, chartArea.top); ctx.lineTo(divX, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
          if (opts.showTopStrip) {
            ctx.font = `700 ${(8.5 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
            ctx.fillStyle = th.dividerText; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
            ctx.fillText('ASU Integration', Math.min(divX, chartArea.right - 36 * sf), chartArea.top - 26 * sf);
          }
        }
      }

      if (!opts.isExport && opts.activeP !== null && opts.activeP !== undefined && vis.length) {
        const aIdx = vis.findIndex(d => d.p === opts.activeP);
        if (aIdx !== -1) {
          const { left, width } = getBand(aIdx, aIdx), cx = x.getPixelForValue(aIdx);
          const isPin = opts.pinnedP === opts.activeP;
          ctx.fillStyle = isPin ? 'rgba(37, 99, 235, 0.10)' : 'rgba(15, 23, 42, 0.045)';
          ctx.fillRect(left, chartArea.top, width, chartArea.bottom - chartArea.top);
          ctx.beginPath(); ctx.strokeStyle = isPin ? 'rgba(29, 78, 216, 0.85)' : 'rgba(71, 85, 105, 0.55)';
          ctx.lineWidth = (isPin ? 1.6 : 1.1) * sf; ctx.setLineDash([3 * sf, 3 * sf]);
          ctx.moveTo(cx, chartArea.top); ctx.lineTo(cx, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      ctx.restore();
    },
    afterDatasetsDraw(chart, args, opts) {
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea, scales } = chart;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const hList = opts.hRefs ? opts.hRefs : (opts.hRef ? [opts.hRef] : []);
      ctx.save();

      hList.forEach(hr => {
        if (!hr) return;
        const sid = hr.scaleId || 'y', sc = scales[sid];
        if (!sc || !chart.options.scales[sid] || chart.options.scales[sid].display === false) return;
        const py = sc.getPixelForValue(hr.value);
        if (py < chartArea.top || py > chartArea.bottom) return;
        ctx.beginPath(); ctx.strokeStyle = hr.color; ctx.lineWidth = 1.4 * sf;
        ctx.setLineDash((hr.dash || [5, 4]).map(v => v * sf));
        ctx.moveTo(chartArea.left, py); ctx.lineTo(chartArea.right, py); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = `600 ${(8.5 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
        const bw = ctx.measureText(hr.label).width + 12 * sf, bh = 15 * sf;
        const bx = hr.align === 'right' ? (chartArea.right - bw - 8 * sf) : (chartArea.left + 8 * sf);
        const by = hr.below ? (py + 3 * sf) : (py - bh - 3.5 * sf);
        ctx.fillStyle = 'rgba(255,255,255,0.93)'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.8 * sf;
        drawRoundRect(ctx, bx, by, bw, bh, 3.5 * sf); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hr.color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(hr.label, bx + 6 * sf, by + bh / 2 + 0.5 * sf);
      });

      if (opts.brokenAxis && scales.y && chart.options.scales.y.display !== false) {
        const yTop = scales.y.getPixelForValue(500), yBot = scales.y.getPixelForValue(400), yMid = (yTop + yBot) / 2;
        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.fillRect(chartArea.left + 1, yTop, chartArea.right - chartArea.left - 2, yBot - yTop);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1 * sf; ctx.setLineDash([3 * sf, 3 * sf]);
        ctx.beginPath(); ctx.moveTo(chartArea.left, yTop); ctx.lineTo(chartArea.right, yTop); ctx.moveTo(chartArea.left, yBot); ctx.lineTo(chartArea.right, yBot); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = th.spine; ctx.lineWidth = 1.6 * sf;
        [-3.5, 3.5].forEach(dy => { ctx.beginPath(); ctx.moveTo(chartArea.left - 6 * sf, yMid + (dy + 3) * sf); ctx.lineTo(chartArea.left + 6 * sf, yMid + (dy - 3) * sf); ctx.stroke(); });
        ctx.font = `600 ${(8.2 * sf * th.fontBump).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#64748b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('axis break (400 – 1,100 kg/s omitted)', (chartArea.left + chartArea.right) / 2, yMid);
      }

      if (th.plotBox) {
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2 * sf;
        ctx.strokeRect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top);
      }
      ctx.restore();
    }
  };

  const smartLabelsPlugin = {
    id: 'smartLabels',
    afterDatasetsDraw(chart, args, opts) {
      chart.$resolvedLabels = [];
      if (!opts || !opts.enabled || opts.labelMode === 'off') return;
      const { ctx, chartArea } = chart;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const vis = opts.visibleData || null;
      const isM = opts.labelMode === 'milestones';
      const ms = opts.milestoneSet || UI().MILESTONE_PHASES;
      const placed = [], markers = [];

      chart.data.datasets.forEach((ds, di) => {
        if ((ds.type || chart.config.type) !== 'line') return;
        const meta = chart.getDatasetMeta(di);
        if (!meta || !meta.data) return;
        meta.data.forEach((pt, i) => { if (ds.data[i] != null && !Number.isNaN(ds.data[i])) markers.push({ x: pt.x, y: pt.y, r: 7.5 * sf }); });
      });
      const overlaps = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
      const hitsM = (box, sx, sy) => markers.some(m => {
        if (Math.abs(m.x - sx) < 1 && Math.abs(m.y - sy) < 1) return false;
        const cx = Math.max(box.x1, Math.min(m.x, box.x2)), cy = Math.max(box.y1, Math.min(m.y, box.y2));
        return (m.x - cx) ** 2 + (m.y - cy) ** 2 < m.r * m.r;
      });

      const fontSize = 9.0 * sf * th.fontBump;
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const floating = [];

      chart.data.datasets.forEach((ds, di) => {
        if (!ds.yLabelCfg) return;
        if (opts.primaryOnlyOnMilestones && isM && !ds._isPrimaryLabel) return;
        const cfg = ds.yLabelCfg, meta = chart.getDatasetMeta(di);
        if (!meta || !meta.data) return;
        const dsType = ds.type || chart.config.type;

        meta.data.forEach((pt, idx) => {
          const d = vis ? vis[idx] : null;
          if (vis && !d) return;
          const rawVal = cfg.realValFn ? cfg.realValFn(d, idx) : ds.data[idx];
          if (rawVal === null || rawVal === undefined || Number.isNaN(rawVal)) return;
          const phaseKey = d ? d.p : idx;
          if (!opts.primaryOnlyOnMilestones && !opts.isWaterfall && isM && vis && !ms.has(phaseKey)) return;
          if (cfg.skipFn && cfg.skipFn(rawVal, phaseKey, isM)) return;
          const text = cfg.format ? cfg.format(rawVal, phaseKey) : String(rawVal);

          if (dsType === 'bar' && rawVal > 0 && pt.base !== undefined) {
            const p = pt.getProps ? pt.getProps(['x', 'y', 'base', 'width'], true) : pt;
            const barH = Math.abs(p.base - p.y), barW = p.width || 22 * sf;
            ctx.font = `700 ${fontSize.toFixed(1)}px "JetBrains Mono", monospace`;
            const tw = ctx.measureText(text).width;
            if (barH >= 22 * sf && tw <= barW + 4 * sf) {
              const ty = cfg.centerBar ? (p.y + p.base) / 2 : Math.min(p.base - 9 * sf, p.y + 11 * sf);
              ctx.fillStyle = '#ffffff'; ctx.fillText(text, p.x, ty);
              placed.push({ x1: p.x - tw / 2 - 2 * sf, y1: ty - fontSize * 0.6, x2: p.x + tw / 2 + 2 * sf, y2: ty + fontSize * 0.6 });
              chart.$resolvedLabels.push({ text, x: p.x, y: ty, align: 'center', color: '#ffffff', halo: false, bold: true, fontSize });
              return;
            }
            if (cfg.insideOnly) return;
          }
          floating.push({ cfg, pt, rawVal, phaseKey, text });
        });
      });

      if (opts.stackTotals && vis) {
        const bMetas = chart.data.datasets.map((ds, i) => ({ ds, meta: chart.getDatasetMeta(i) })).filter(x => (x.ds.type || chart.config.type) === 'bar');
        if (bMetas.length) {
          vis.forEach((d, idx) => {
            if (isM && !ms.has(d.p)) return;
            let tot = 0, topY = chartArea.bottom, px = null;
            bMetas.forEach(({ ds, meta }) => { tot += Number(ds.data[idx] || 0); if (meta.data[idx]) { topY = Math.min(topY, meta.data[idx].y); px = meta.data[idx].x; } });
            if (tot <= 0 || px === null) return;
            const fmt = opts.stackFormat || (v => `${Math.round(v)}`);
            floating.push({ cfg: { color: '#0f172a', offsetY: -12, bold: true }, pt: { x: px, y: topY }, rawVal: tot, phaseKey: d.p, text: fmt(tot) });
          });
        }
      }

      ctx.lineWidth = 3.1 * sf; ctx.strokeStyle = 'rgba(255,255,255,0.96)';
      floating.forEach(({ cfg, pt, rawVal, phaseKey, text }) => {
        ctx.font = `${cfg.bold ? 700 : 600} ${fontSize.toFixed(1)}px "JetBrains Mono", monospace`;
        const tw = ctx.measureText(text).width, lh = fontSize * 1.18, pad = 2 * sf;
        const pref = typeof cfg.offsetFn === 'function' ? cfg.offsetFn(rawVal, phaseKey) : (cfg.offsetY !== undefined ? cfg.offsetY : -13);
        const cands = pref < 0 ? [pref, -pref + 2, pref - 12, -pref + 14, pref - 24] : [pref, -pref - 2, pref + 12, -pref - 14, pref + 24];
        let best = null, bestPen = Infinity;
        for (let i = 0; i < cands.length; i++) {
          const tx = Math.max(chartArea.left + tw / 2 + 4 * sf, Math.min(chartArea.right - tw / 2 - 4 * sf, pt.x));
          const ty = Math.max(chartArea.top + lh / 2 + 3 * sf, Math.min(chartArea.bottom - lh / 2 - 3 * sf, pt.y + cands[i] * sf));
          const box = { x1: tx - tw / 2 - pad, y1: ty - lh / 2 - pad, x2: tx + tw / 2 + pad, y2: ty + lh / 2 + pad };
          let pen = i * 0.5;
          for (let p = 0; p < placed.length; p++) if (overlaps(box, placed[p])) pen += 100;
          if (hitsM(box, pt.x, pt.y)) pen += 50;
          if (pen < bestPen) { bestPen = pen; best = { tx, ty, box }; if (pen < 1) break; }
        }
        if (best) {
          ctx.strokeText(text, best.tx, best.ty); ctx.fillStyle = cfg.color || '#0f172a'; ctx.fillText(text, best.tx, best.ty);
          placed.push(best.box);
          chart.$resolvedLabels.push({ text, x: best.tx, y: best.ty, align: 'center', color: cfg.color || '#0f172a', halo: true, bold: !!cfg.bold, fontSize });
        }
      });
      ctx.restore();
    }
  };

  const scatterDecorPlugin = {
    id: 'scatterDecor',
    beforeDatasetsDraw(chart, args, opts) {
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea, scales } = chart;
      const x = scales.x, y = scales.y;
      if (!chartArea || !x || !y) return;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');

      ctx.save();
      if (opts.vLineX !== undefined) {
        const vx = x.getPixelForValue(opts.vLineX);
        if (vx >= chartArea.left && vx <= chartArea.right) {
          ctx.beginPath(); ctx.strokeStyle = th.spine; ctx.lineWidth = 1.4 * sf;
          ctx.setLineDash([5 * sf, 4 * sf]); ctx.moveTo(vx, chartArea.top); ctx.lineTo(vx, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
          ctx.save(); ctx.translate(vx + 5 * sf, chartArea.top + 8 * sf); ctx.rotate(Math.PI / 2);
          ctx.font = `600 ${(8.5 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
          ctx.fillStyle = th.spine; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
          ctx.fillText(opts.vLineLabel || '', 0, 0); ctx.restore();
        }
      }

      if (opts.parityIdentity) {
        ctx.beginPath(); ctx.rect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top); ctx.clip();
        const vMin = x.min, vMax = x.max, tol = (opts.tolPct || 0) / 100;
        if (tol > 0) {
          const p1 = { x: x.getPixelForValue(vMin), y: y.getPixelForValue(vMin * (1 + tol)) };
          const p2 = { x: x.getPixelForValue(vMax), y: y.getPixelForValue(vMax * (1 + tol)) };
          const p3 = { x: x.getPixelForValue(vMax), y: y.getPixelForValue(vMax * (1 - tol)) };
          const p4 = { x: x.getPixelForValue(vMin), y: y.getPixelForValue(vMin * (1 - tol)) };
          ctx.fillStyle = th.fillTol; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = th.emerald; ctx.lineWidth = 1.1 * sf; ctx.setLineDash([4 * sf, 3 * sf]);
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.moveTo(p4.x, p4.y); ctx.lineTo(p3.x, p3.y); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.strokeStyle = th.zeroGrid; ctx.lineWidth = 1.5 * sf;
        ctx.beginPath(); ctx.moveTo(x.getPixelForValue(vMin), y.getPixelForValue(vMin)); ctx.lineTo(x.getPixelForValue(vMax), y.getPixelForValue(vMax)); ctx.stroke();
        ctx.font = `700 ${(8.5 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = '#334155'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        ctx.fillText(`1:1 Identity${tol > 0 ? ` (±${opts.tolPct}%)` : ''}`, chartArea.right - 8 * sf, chartArea.top + 16 * sf);
      }
      ctx.restore();
    },
    afterDatasetsDraw(chart, args, opts) {
      chart.$resolvedLabels = [];
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea } = chart;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const ms = opts.milestoneSet || UI().MILESTONE_PHASES;
      const isM = opts.labelMode === 'milestones';
      const placed = [], overlaps = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

      ctx.save();
      if (th.plotBox) { ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2 * sf; ctx.strokeRect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top); }

      chart.data.datasets.forEach((ds, di) => {
        if (!ds._isTrajectory && !opts.parityIdentity) return;
        const meta = chart.getDatasetMeta(di);
        if (!meta || !meta.data) return;
        const pts = meta.data;

        if (ds._isTrajectory && opts.showArrows !== false) {
          for (let i = 1; i < pts.length; i++) {
            const pA = pts[i - 1], pB = pts[i], rawB = ds.data[i];
            const isP10 = rawB && rawB.p === 10;
            const dx = pB.x - pA.x, dy = pB.y - pA.y, dist = Math.hypot(dx, dy);
            if (!isP10 && (!opts.allArrows || dist < 20 * sf)) continue;
            if (dist < 10 * sf) continue;
            const ang = Math.atan2(dy, dx), head = (isP10 ? 9.5 : 6.0) * sf;
            const tx = isP10 ? (pB.x - Math.cos(ang) * (th.ptR * sf + 2.5 * sf)) : (pA.x + dx * 0.58);
            const ty = isP10 ? (pB.y - Math.sin(ang) * (th.ptR * sf + 2.5 * sf)) : (pA.y + dy * 0.58);
            ctx.fillStyle = isP10 ? th.divider : ds.borderColor;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - head * Math.cos(ang - 0.44), ty - head * Math.sin(ang - 0.44)); ctx.lineTo(tx - head * Math.cos(ang + 0.44), ty - head * Math.sin(ang + 0.44)); ctx.closePath(); ctx.fill();
          }
        }

        if (!opts.isExport) {
          pts.forEach((pt, i) => {
            const raw = ds.data[i];
            const match = (opts.activeP != null && raw && raw.p === opts.activeP) || (opts.activeId && raw && raw.row && raw.row.id === opts.activeId);
            if (match) { ctx.beginPath(); ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.4 * sf; ctx.arc(pt.x, pt.y, (th.ptR + 4) * sf, 0, Math.PI * 2); ctx.stroke(); }
          });
        }

        if (opts.labelMode !== 'off' && !ds._noPointLabels) {
          const fontSize = 8.7 * sf * th.fontBump;
          ctx.font = `600 ${fontSize.toFixed(1)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
          ctx.lineWidth = 3 * sf; ctx.strokeStyle = 'rgba(255,255,255,0.96)';

          pts.forEach((pt, i) => {
            const raw = ds.data[i];
            if (!raw) return;
            let txt = null, col = ds._labelColor || '#0f172a', prefDown = !!ds._labelBelow;
            if (opts.parityIdentity && raw.row) {
              if (isM && opts.keyIds && !opts.keyIds.has(raw.row.id)) return;
              txt = raw.row.short;
              prefDown = raw.row.pctDiff < -5;
            } else if (raw.lbl) {
              txt = raw.lbl;
            } else if (raw.p !== undefined) {
              if (opts.clusterP1P5 && raw.p >= 2 && raw.p <= 4) return;
              if (isM && !ms.has(raw.p)) return;
              txt = (opts.clusterP1P5 && raw.p === 5) ? 'P2–P5' : `P${raw.p}`;
              col = raw.p === 10 ? th.p10 : (raw.p === 9 ? th.p9 : col);
              if (raw.p === 9) prefDown = true;
            }
            if (!txt) return;
            const tw = ctx.measureText(txt).width, lh = fontSize * 1.15;
            const cands = prefDown ? [[0, 15], [16, 12], [-16, 12], [0, -13]] : [[0, -13], [0, 15], [-16, -10], [16, -10], [16, 12]];
            let best = null, bestPen = Infinity;
            for (let c = 0; c < cands.length; c++) {
              const tx = Math.max(chartArea.left + tw / 2 + 4 * sf, Math.min(chartArea.right - tw / 2 - 4 * sf, pt.x + cands[c][0] * sf));
              const ty = Math.max(chartArea.top + lh / 2 + 3 * sf, Math.min(chartArea.bottom - lh / 2 - 3 * sf, pt.y + cands[c][1] * sf));
              const box = { x1: tx - tw / 2 - 2 * sf, y1: ty - lh / 2 - 2 * sf, x2: tx + tw / 2 + 2 * sf, y2: ty + lh / 2 + 2 * sf };
              let pen = c * 0.5;
              for (let p = 0; p < placed.length; p++) if (overlaps(box, placed[p])) pen += 100;
              if (pen < bestPen) { bestPen = pen; best = { tx, ty, box }; if (pen < 1) break; }
            }
            if (best) {
              ctx.strokeText(txt, best.tx, best.ty); ctx.fillStyle = col; ctx.fillText(txt, best.tx, best.ty);
              placed.push(best.box);
              chart.$resolvedLabels.push({ text: txt, x: best.tx, y: best.ty, align: 'center', color: col, halo: true, bold: false, fontSize });
            }
          });
        }
      });
      ctx.restore();
    }
  };

  const divergingLabelsPlugin = {
    id: 'divergingLabels',
    beforeDatasetsDraw(chart, args, opts) {
      if (!opts || !opts.enabled || !opts.showTol || !(opts.tolPct > 0)) return;
      const { ctx, chartArea, scales } = chart;
      const x = scales.x, sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      if (!chartArea || !x) return;
      ctx.save();
      const xL = Math.max(chartArea.left, x.getPixelForValue(-opts.tolPct));
      const xR = Math.min(chartArea.right, x.getPixelForValue(opts.tolPct));
      ctx.fillStyle = th.fillTol; ctx.fillRect(xL, chartArea.top, xR - xL, chartArea.bottom - chartArea.top);
      ctx.strokeStyle = th.emerald; ctx.lineWidth = 1.2 * sf; ctx.setLineDash([4 * sf, 3 * sf]);
      ctx.beginPath(); ctx.moveTo(xL, chartArea.top); ctx.lineTo(xL, chartArea.bottom); ctx.moveTo(xR, chartArea.top); ctx.lineTo(xR, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = `700 ${(8.5 * sf * th.fontBump).toFixed(1)}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = th.emerald; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(`±${opts.tolPct}% Tolerance`, (xL + xR) / 2, chartArea.top + 4 * sf);
      ctx.restore();
    },
    afterDatasetsDraw(chart, args, opts) {
      chart.$resolvedLabels = [];
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea } = chart;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const rows = opts.rows || [], meta = chart.getDatasetMeta(0);
      ctx.save();
      if (th.plotBox) { ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2 * sf; ctx.strokeRect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top); }
      if (opts.labelMode !== 'off' && meta && meta.data) {
        const fontSize = 8.9 * sf * th.fontBump;
        ctx.font = `600 ${fontSize.toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3 * sf; ctx.strokeStyle = 'rgba(255,255,255,0.96)';
        meta.data.forEach((bar, i) => {
          const r = rows[i]; if (!r) return;
          const p = bar.getProps(['x', 'y', 'base'], true);
          const txt = typeof opts.labelFn === 'function' ? opts.labelFn(r) : r.labelText;
          const val = r.barVal !== undefined ? r.barVal : r.pctDiff;
          const tw = ctx.measureText(txt).width;
          let tx, align;
          if (val >= 0) {
            if (p.x + 6 * sf + tw <= chartArea.right - 2 * sf) { tx = p.x + 6 * sf; align = 'left'; } else { tx = p.x - 6 * sf; align = 'right'; }
          } else {
            if (p.x - 6 * sf - tw >= chartArea.left + 2 * sf) { tx = p.x - 6 * sf; align = 'right'; } else { tx = p.x + 6 * sf; align = 'left'; }
          }
          const inside = (val >= 0.5 && align === 'right') || (val <= -0.5 && align === 'left');
          const col = inside ? '#ffffff' : (r.labelColor || '#0f172a');
          ctx.textAlign = align;
          if (!inside) ctx.strokeText(txt, tx, p.y);
          ctx.fillStyle = col; ctx.fillText(txt, tx, p.y);
          chart.$resolvedLabels.push({ text: txt, x: tx, y: p.y, align, color: col, halo: !inside, bold: false, fontSize });
        });
      }
      ctx.restore();
    }
  };

  const groupedPairLabelsPlugin = {
    id: 'groupedPairLabels',
    afterDatasetsDraw(chart, args, opts) {
      chart.$resolvedLabels = [];
      if (!opts || !opts.enabled) return;
      const { ctx, chartArea } = chart;
      const sf = opts.scaleFactor || 1, th = opts.theme || UI().getTheme('web');
      const rows = opts.rows || [];
      ctx.save();
      if (th.plotBox) { ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.2 * sf; ctx.strokeRect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top); }
      if (opts.labelMode !== 'off') {
        const fontSize = 8.6 * sf * th.fontBump;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        chart.data.datasets.forEach((ds, di) => {
          const meta = chart.getDatasetMeta(di); if (!meta || !meta.data) return;
          meta.data.forEach((bar, i) => {
            const raw = ds.data[i]; if (raw == null) return;
            const p = bar.getProps(['x', 'y', 'base', 'width'], true), bh = Math.abs(p.base - p.y);
            const txt = opts.fmtValFn ? opts.fmtValFn(rows[i], raw, ds) : Number(raw.toFixed(1)).toLocaleString();
            ctx.font = `700 ${fontSize.toFixed(1)}px "JetBrains Mono", monospace`;
            const tw = ctx.measureText(txt).width;
            if (bh >= 22 * sf && tw <= p.width + 6 * sf) {
              const ty = Math.min(p.base - 9 * sf, p.y + 11 * sf);
              ctx.fillStyle = '#ffffff'; ctx.fillText(txt, p.x, ty);
              chart.$resolvedLabels.push({ text: txt, x: p.x, y: ty, align: 'center', color: '#ffffff', halo: false, bold: true, fontSize });
            } else if (opts.labelMode === 'all') {
              const ty = Math.max(chartArea.top + 10 * sf, p.y - 9 * sf);
              ctx.lineWidth = 3 * sf; ctx.strokeStyle = 'rgba(255,255,255,0.96)';
              ctx.strokeText(txt, p.x, ty); ctx.fillStyle = '#0f172a'; ctx.fillText(txt, p.x, ty);
              chart.$resolvedLabels.push({ text: txt, x: p.x, y: ty, align: 'center', color: '#0f172a', halo: true, bold: false, fontSize });
            }
          });
        });
        if (opts.showDeltaBadge && opts.deltaFn && chart.data.datasets.length) {
          const metas = chart.data.datasets.map((_, i) => chart.getDatasetMeta(i));
          const bFont = 8.9 * sf * th.fontBump;
          ctx.font = `700 ${bFont.toFixed(1)}px "JetBrains Mono", monospace`;
          rows.forEach((r, i) => {
            const bars = metas.map(m => m && m.data[i]).filter(Boolean);
            if (!bars.length) return;
            const cx = bars.reduce((a, b) => a + b.x, 0) / bars.length;
            const topY = Math.min(...bars.map(b => b.y));
            const res = opts.deltaFn(r, th); if (!res) return;
            const ty = Math.max(chartArea.top + 11 * sf, topY - (opts.labelMode === 'all' ? 22 : 12) * sf);
            ctx.lineWidth = 3.1 * sf; ctx.strokeStyle = 'rgba(255,255,255,0.96)';
            ctx.strokeText(res.text, cx, ty); ctx.fillStyle = res.color; ctx.fillText(res.text, cx, ty);
            chart.$resolvedLabels.push({ text: res.text, x: cx, y: ty, align: 'center', color: res.color, halo: true, bold: true, fontSize: bFont });
          });
        }
      }
      ctx.restore();
    }
  };

  let pluginsRegistered = false;
  function registerPlugins() {
    if (pluginsRegistered || !global.Chart) return;
    global.Chart.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
    global.Chart.defaults.font.size = 11;
    global.Chart.defaults.color = '#334155';
    global.Chart.defaults.devicePixelRatio = Math.max(window.devicePixelRatio || 1, 2);
    global.Chart.register(whiteBgPlugin, phaseDecorPlugin, smartLabelsPlugin, scatterDecorPlugin, divergingLabelsPlugin, groupedPairLabelsPlugin);
    pluginsRegistered = true;
  }

  // =========================================================================
  // 2. INTERACTIVE DRAGGABLE CALLOUTS ENGINE
  // =========================================================================
  function redrawStageLeaderLines(chartKey, { chart, callouts, isVisible, getAnchor }) {
    const svg = document.getElementById(`svg-${chartKey}`);
    if (!svg) return;
    svg.innerHTML = '';
    if (!chart) return;
    const ns = 'http://www.w3.org/2000/svg';
    callouts.filter(c => c.chartKey === chartKey && isVisible(c)).forEach(c => {
      const card = document.getElementById(`callout-${c.id}`), anchor = getAnchor(c, chart);
      if (!card || !anchor) return;
      const bx = parseFloat(card.style.left) || 0, by = parseFloat(card.style.top) || 0;
      const cx = Math.max(bx + 6, Math.min(anchor.x, bx + card.offsetWidth - 6));
      const cy = Math.max(by + 4, Math.min(anchor.y, by + card.offsetHeight - 4));
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', cx); line.setAttribute('y1', cy); line.setAttribute('x2', anchor.x); line.setAttribute('y2', anchor.y);
      line.setAttribute('stroke', c.accent); line.setAttribute('stroke-width', '1.6'); line.setAttribute('stroke-dasharray', '4 3');
      svg.appendChild(line);
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', anchor.x); dot.setAttribute('cy', anchor.y); dot.setAttribute('r', '4');
      dot.setAttribute('fill', c.accent); dot.setAttribute('stroke', '#ffffff'); dot.setAttribute('stroke-width', '1.5');
      svg.appendChild(dot);
    });
  }

  function renderStageCallouts(chartKey, cfg) {
    const { chart, callouts, isVisible, getAnchor, onDelete } = cfg;
    const stage = document.getElementById(`stage-${chartKey}`);
    const layer = document.getElementById(`layer-${chartKey}`);
    const svg = document.getElementById(`svg-${chartKey}`);
    if (!stage || !layer || !svg) return;
    layer.innerHTML = ''; svg.innerHTML = '';
    if (!chart || stage.offsetParent === null) return;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (sw < 10 || sh < 10) return;

    callouts.filter(c => c.chartKey === chartKey && isVisible(c)).forEach(c => {
      if (!getAnchor(c, chart)) return;
      const card = document.createElement('div');
      card.id = `callout-${c.id}`;
      card.className = 'drag-callout absolute pointer-events-auto bg-white/95 rounded-lg border border-slate-300 shadow-sm px-2.5 py-1.5 max-w-[235px]';
      card.style.borderLeftWidth = '3.5px'; card.style.borderLeftColor = c.accent;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="c-title text-[10.5px] font-bold text-slate-900 leading-tight">${UI().escapeHtml(c.title)}</span>
          <button type="button" class="c-del text-[12px] text-slate-400 hover:text-rose-600 font-bold leading-none px-0.5 cursor-pointer" title="Remove callout">&times;</button>
        </div>
        <div class="c-detail text-[10px] font-mono text-slate-600 leading-tight mt-0.5">${UI().escapeHtml(c.detail)}</div>
      `;
      layer.appendChild(card);

      const lx = Math.max(4, Math.min(c.x * sw, sw - card.offsetWidth - 4));
      const ty = Math.max(4, Math.min(c.y * sh, sh - card.offsetHeight - 4));
      card.style.left = `${lx}px`; card.style.top = `${ty}px`;

      card.querySelector('.c-del').addEventListener('click', e => {
        e.stopPropagation();
        if (onDelete) onDelete(c.id);
      });
      ['c-title', 'c-detail'].forEach(cls => {
        const el = card.querySelector(`.${cls}`);
        el.addEventListener('dblclick', e => { e.stopPropagation(); el.contentEditable = 'true'; el.focus(); });
        el.addEventListener('blur', () => {
          el.contentEditable = 'false';
          if (cls === 'c-title') c.title = el.textContent.trim() || c.title;
          else c.detail = el.textContent.trim() || c.detail;
          redrawStageLeaderLines(chartKey, cfg);
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
      });

      let sx = 0, sy = 0, ol = 0, ot = 0, active = false;
      card.addEventListener('pointerdown', e => {
        if (e.target.isContentEditable || e.target.closest('.c-del')) return;
        e.preventDefault(); active = true; card.classList.add('is-dragging'); card.setPointerCapture(e.pointerId);
        sx = e.clientX; sy = e.clientY; ol = parseFloat(card.style.left) || 0; ot = parseFloat(card.style.top) || 0;
      });
      card.addEventListener('pointermove', e => {
        if (!active) return;
        const cw = stage.clientWidth, chH = stage.clientHeight;
        const nl = Math.max(4, Math.min(ol + (e.clientX - sx), cw - card.offsetWidth - 4));
        const nt = Math.max(4, Math.min(ot + (e.clientY - sy), chH - card.offsetHeight - 4));
        card.style.left = `${nl}px`; card.style.top = `${nt}px`;
        c.x = nl / Math.max(1, cw); c.y = nt / Math.max(1, chH);
        redrawStageLeaderLines(chartKey, cfg);
      });
      const stop = e => { if (!active) return; active = false; card.classList.remove('is-dragging'); try { card.releasePointerCapture(e.pointerId); } catch (_) {} };
      card.addEventListener('pointerup', stop); card.addEventListener('pointercancel', stop);
    });
    redrawStageLeaderLines(chartKey, cfg);
  }

  // =========================================================================
  // 3. 300-DPI PNG & DIRECT VECTOR SVG EXPORT ENGINE
  // =========================================================================
  function wrapText(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/), lines = [];
    let cur = '';
    words.forEach(w => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function computeExportLayout(preset, mCtx, journalClean, takeawayText) {
    const W = preset.width, H = preset.height, sf = preset.scale;
    const padX = Math.round(28 * sf), padTop = Math.round(18 * sf), contentW = W - padX * 2;
    let topY = padTop, header = null;
    if (!journalClean) {
      header = { titleY: topY, subY: topY + Math.round(21 * sf), ruleY: topY + Math.round(37 * sf) };
      topY += Math.round(46 * sf);
    }
    let takeawayLines = [], takeawayH = 0;
    if (!journalClean && (takeawayText || '').trim()) {
      mCtx.font = `500 ${(9.5 * sf).toFixed(1)}px Inter, system-ui, sans-serif`;
      takeawayLines = wrapText(mCtx, takeawayText.trim(), contentW - 24 * sf);
      takeawayH = Math.round((14 + takeawayLines.length * 13.5 + 8) * sf);
    }
    const bottomPad = Math.round(14 * sf);
    const availH = Math.max(240, H - topY - (takeawayH > 0 ? takeawayH + Math.round(10 * sf) : 0) - bottomPad);
    return { W, H, sf, padX, contentW, topY, availH, header, takeawayLines, takeawayH, bottomPad };
  }

  function buildExportSlots(plan, padX, topY, contentW, availH, sf) {
    if (plan.mode === 'single') return [{ key: plan.keys[0], x: padX, y: topY, w: contentW, h: availH }];
    if (plan.mode === 'side') {
      const gap = Math.round(22 * sf), frac = plan.splitFrac || 0.50;
      const wL = Math.floor((contentW - gap) * frac), wR = contentW - gap - wL;
      return [{ key: plan.keys[0], x: padX, y: topY, w: wL, h: availH }, { key: plan.keys[1], x: padX + wL + gap, y: topY, w: wR, h: availH }];
    }
    const gap = Math.round(12 * sf), hTop = Math.floor((availH - gap) * 0.49), hBot = availH - gap - hTop;
    return [{ key: plan.keys[0], x: padX, y: topY, w: contentW, h: hTop }, { key: plan.keys[1], x: padX, y: topY + hTop + gap, w: contentW, h: hBot }];
  }

  function drawCalloutsOnCanvas(ctx, chartKey, ch, ox, oy, drawW, drawH, sf, callouts, isVis, getAnchor) {
    if (!callouts || !getAnchor) return;
    callouts.filter(c => c.chartKey === chartKey && isVis(c)).forEach(c => {
      const a = getAnchor(c, ch); if (!a) return;
      const ax = ox + a.x, ay = oy + a.y;
      ctx.save();
      ctx.font = `700 ${(9.8 * sf).toFixed(1)}px Inter, system-ui, sans-serif`; const tW = ctx.measureText(c.title).width;
      ctx.font = `500 ${(9 * sf).toFixed(1)}px "JetBrains Mono", monospace`; const dW = ctx.measureText(c.detail).width;
      const bw = Math.max(tW, dW) + 18 * sf, bh = 32 * sf;
      const bx = ox + Math.max(4 * sf, Math.min(c.x * drawW, drawW - bw - 4 * sf));
      const by = oy + Math.max(4 * sf, Math.min(c.y * drawH, drawH - bh - 4 * sf));
      const cx = Math.max(bx + 6 * sf, Math.min(ax, bx + bw - 6 * sf)), cy = Math.max(by + 4 * sf, Math.min(ay, by + bh - 4 * sf));
      ctx.beginPath(); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.6 * sf; ctx.setLineDash([4 * sf, 3 * sf]); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.fillStyle = c.accent; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5 * sf; ctx.arc(ax, ay, 4 * sf, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1 * sf; drawRoundRect(ctx, bx, by, bw, bh, 6 * sf); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.accent; drawRoundRect(ctx, bx, by, 3.5 * sf, bh, { tl: 6 * sf, bl: 6 * sf, tr: 0, br: 0 }); ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = '#0f172a'; ctx.font = `700 ${(9.8 * sf).toFixed(1)}px Inter, system-ui, sans-serif`; ctx.fillText(c.title, bx + 9 * sf, by + 5.5 * sf);
      ctx.fillStyle = '#475569'; ctx.font = `500 ${(9 * sf).toFixed(1)}px "JetBrains Mono", monospace`; ctx.fillText(c.detail, bx + 9 * sf, by + 18 * sf);
      ctx.restore();
    });
  }

  function svgMarker(out, style, x, y, r, fill, stroke, sw, f) {
    if (style === 'crossRot') {
      const d = r * 0.8;
      out.push(`<line x1="${f(x - d)}" y1="${f(y - d)}" x2="${f(x + d)}" y2="${f(y + d)}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
      out.push(`<line x1="${f(x - d)}" y1="${f(y + d)}" x2="${f(x + d)}" y2="${f(y - d)}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
    } else if (style === 'rect') {
      out.push(`<rect x="${f(x - r)}" y="${f(y - r)}" width="${f(r * 2)}" height="${f(r * 2)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
    } else if (style === 'rectRot') {
      out.push(`<polygon points="${f(x)},${f(y - r * 1.15)} ${f(x + r * 1.15)},${f(y)} ${f(x)},${f(y + r * 1.15)} ${f(x - r * 1.15)},${f(y)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
    } else if (style === 'triangle') {
      out.push(`<polygon points="${f(x)},${f(y - r * 1.15)} ${f(x - r)},${f(y + r * 0.85)} ${f(x + r)},${f(y + r * 0.85)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
    } else {
      out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`);
    }
  }

  function serializeChartSVG(out, mCtx, ch, chartKey, ox, oy, w, h, sf, th, callouts, isVis, getAnchor) {
    const f = n => (Number.isFinite(n) ? Number(n.toFixed(2)) : 0);
    const esc = UI().escapeHtml, fb = th.fontBump, opts = ch.options;
    out.push(`<g transform="translate(${ox} ${oy})">`);

    // --- RADAR ---
    if (ch.config.type === 'radar') {
      const rS = ch.scales.r;
      if (rS) {
        const cx = rS.xCenter, cy = rS.yCenter, labels = ch.data.labels || [], nAx = labels.length;
        if (opts.plugins.legend && opts.plugins.legend.display && ch.data.datasets.length) {
          let lx = 12 * sf, ly = 13 * sf; const lf = 9.6 * sf * fb; mCtx.font = `500 ${lf.toFixed(1)}px Inter, system-ui, sans-serif`;
          ch.data.datasets.forEach(ds => {
            const iw = mCtx.measureText(ds.label).width + 24 * sf;
            if (lx > 12 * sf && lx + iw > w - 10 * sf) { lx = 12 * sf; ly += 14 * sf; }
            out.push(`<line x1="${f(lx)}" y1="${f(ly)}" x2="${f(lx + 12 * sf)}" y2="${f(ly)}" stroke="${ds.borderColor}" stroke-width="${f(2.2 * sf)}"${ds.borderDash ? ` stroke-dasharray="${f(4 * sf)} ${f(3 * sf)}"` : ''}/>`);
            out.push(`<text x="${f(lx + 15 * sf)}" y="${f(ly + lf * 0.34)}" font-family="Inter, system-ui, sans-serif" font-size="${f(lf)}" font-weight="500" fill="#0f172a">${esc(ds.label)}</text>`);
            lx += iw;
          });
        }
        [25, 50, 75, 100].forEach(v => {
          const pts = []; for (let i = 0; i < nAx; i++) { const p = rS.getPointPositionForValue(i, v); pts.push(`${f(p.x)},${f(p.y)}`); }
          out.push(`<polygon points="${pts.join(' ')}" fill="none" stroke="${th.grid}" stroke-width="${f(1 * sf)}"/>`);
          const tp = rS.getPointPositionForValue(0, v);
          out.push(`<text x="${f(tp.x + 3 * sf)}" y="${f(tp.y - 2 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(8.5 * sf * fb)}" fill="#64748b">${v}%</text>`);
        });
        for (let i = 0; i < nAx; i++) {
          const oPt = rS.getPointPositionForValue(i, 100), lPt = rS.getPointPositionForValue(i, 114);
          out.push(`<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(oPt.x)}" y2="${f(oPt.y)}" stroke="${th.grid}" stroke-width="${f(1 * sf)}"/>`);
          const dx = lPt.x - cx, anch = Math.abs(dx) < 8 * sf ? 'middle' : (dx > 0 ? 'start' : 'end');
          out.push(`<text x="${f(lPt.x)}" y="${f(lPt.y + 3 * sf)}" text-anchor="${anch}" font-family="Inter, system-ui, sans-serif" font-size="${f(10 * sf * fb)}" font-weight="700" fill="#0f172a">${esc(labels[i])}</text>`);
        }
        ch.data.datasets.forEach(ds => {
          const pts = ds.data.map((v, i) => rS.getPointPositionForValue(i, v));
          out.push(`<polygon points="${pts.map(p => `${f(p.x)},${f(p.y)}`).join(' ')}" fill="${ds.backgroundColor}" stroke="${ds.borderColor}" stroke-width="${f(ds.borderWidth)}"${ds.borderDash ? ` stroke-dasharray="${f(5 * sf)} ${f(3 * sf)}"` : ''}/>`);
          pts.forEach(p => out.push(`<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(ds.pointRadius || 4 * sf)}" fill="${ds.borderColor}" stroke="#ffffff" stroke-width="${f(1.4 * sf)}"/>`));
        });
      }
      out.push(`</g>`);
      return;
    }

    const { chartArea, scales } = ch;
    if (!chartArea || !scales.x) { out.push(`</g>`); return; }
    const xS = scales.x, yS = scales.y, y1S = scales.y1, y2S = scales.y2;
    const isHoriz = opts.indexAxis === 'y', isScatter = ch.config.type === 'scatter';
    const pOpts = opts.plugins && opts.plugins.phaseDecor;
    const sOpts = opts.plugins && opts.plugins.scatterDecor;
    const dOpts = opts.plugins && opts.plugins.divergingLabels;
    const vis = (pOpts && pOpts.visibleData) || [];

    // 1. Regime Shading & Top Strip
    if (pOpts && pOpts.enabled && vis.length) {
      const REGIMES = UI().REGIMES;
      const step = vis.length > 1 ? (xS.getPixelForValue(1) - xS.getPixelForValue(0)) : (chartArea.right - chartArea.left), half = step / 2;
      const getB = (s, e) => { const l = Math.max(chartArea.left, xS.getPixelForValue(s) - half), r = Math.min(chartArea.right, xS.getPixelForValue(e) + half); return { left: l, width: Math.max(0, r - l) }; };
      if (pOpts.showRegimeShading) {
        REGIMES.forEach(reg => {
          const sI = vis.findIndex(d => d.p >= reg.startP && d.p <= reg.endP); if (sI === -1) return;
          let eI = sI; for (let i = sI; i < vis.length; i++) if (vis[i].p <= reg.endP) eI = i;
          const { left, width } = getB(sI, eI);
          if (width > 0) out.push(`<rect x="${f(left)}" y="${f(chartArea.top)}" width="${f(width)}" height="${f(chartArea.bottom - chartArea.top)}" fill="${reg.fill}"/>`);
        });
      }
      if (pOpts.showTopStrip) {
        const sH = 19 * sf, sY = chartArea.top - sH - 5 * sf;
        mCtx.font = `600 ${(9.1 * sf * fb).toFixed(1)}px Inter, system-ui, sans-serif`;
        REGIMES.forEach(reg => {
          const sI = vis.findIndex(d => d.p >= reg.startP && d.p <= reg.endP); if (sI === -1) return;
          let eI = sI; for (let i = sI; i < vis.length; i++) if (vis[i].p <= reg.endP) eI = i;
          const { left, width } = getB(sI, eI); if (width <= 3 * sf) return;
          const bx = left + 1.5 * sf, bw = Math.max(2, width - 3 * sf);
          out.push(`<rect x="${f(bx)}" y="${f(sY)}" width="${f(bw)}" height="${f(sH)}" rx="${f(4 * sf)}" fill="${reg.stripBg}" stroke="${reg.stripBorder}" stroke-width="${f(1 * sf)}"/>`);
          let txt = reg.fullLabel;
          if (mCtx.measureText(txt).width > bw - 6 * sf) txt = reg.shortLabel;
          if (mCtx.measureText(txt).width > bw - 4 * sf) txt = reg.key;
          if (mCtx.measureText(txt).width <= bw - 2 * sf) out.push(`<text x="${f(bx + bw / 2)}" y="${f(sY + sH / 2 + 3.2 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(9.1 * sf * fb)}" font-weight="600" fill="${reg.textColor}">${esc(txt)}</text>`);
        });
      }
      if (pOpts.dtEnvelope && yS && opts.scales.y.display !== false && vis.length >= 2) {
        const pts = vis.map((d, i) => `${f(xS.getPixelForValue(i))},${f(yS.getPixelForValue(d.tin))}`);
        for (let i = vis.length - 1; i >= 0; i--) pts.push(`${f(xS.getPixelForValue(i))},${f(yS.getPixelForValue(vis[i].texh))}`);
        out.push(`<polygon points="${pts.join(' ')}" fill="${th.fillRed}"/>`);
      }
      if (pOpts.flowSplit && yS && opts.scales.y.display !== false && vis.length >= 2) {
        const sp = vis.map((d, i) => ({ i, d })).filter(it => it.d.p >= 8);
        if (sp.length >= 2) {
          const pts = sp.map(it => `${f(xS.getPixelForValue(it.i))},${f(yS.getPixelForValue(mapBrokenFlow(it.d.exhFlow, !!pOpts.isZoom, it.d.p)))}`);
          for (let k = sp.length - 1; k >= 0; k--) pts.push(`${f(xS.getPixelForValue(sp[k].i))},${f(yS.getPixelForValue(mapBrokenFlow(sp[k].d.hpFlow, !!pOpts.isZoom, sp[k].d.p)))}`);
          out.push(`<polygon points="${pts.join(' ')}" fill="${th.fillSky}"/>`);
        }
      }
      if (pOpts.pressureSplit && yS && opts.scales.y.display !== false) {
        const { upper, lower } = computePressureSplitPolygons(vis, xS, yS, pOpts.pMid || 80);
        if (pOpts.hasPin && upper.length >= 3) out.push(`<polygon points="${upper.map(p => `${f(p.x)},${f(p.y)}`).join(' ')}" fill="${th.fillTeal}"/>`);
        if (pOpts.hasPexh && lower.length >= 3) out.push(`<polygon points="${lower.map(p => `${f(p.x)},${f(p.y)}`).join(' ')}" fill="${th.fillIndigo}"/>`);
      }
    }

    // 2. Tolerance Bands, Parity Cones & Dividers
    if (dOpts && dOpts.enabled && dOpts.showTol && dOpts.tolPct > 0) {
      const xL = Math.max(chartArea.left, xS.getPixelForValue(-dOpts.tolPct)), xR = Math.min(chartArea.right, xS.getPixelForValue(dOpts.tolPct));
      out.push(`<rect x="${f(xL)}" y="${f(chartArea.top)}" width="${f(xR - xL)}" height="${f(chartArea.bottom - chartArea.top)}" fill="${th.fillTol}"/>`);
      out.push(`<line x1="${f(xL)}" y1="${f(chartArea.top)}" x2="${f(xL)}" y2="${f(chartArea.bottom)}" stroke="${th.emerald}" stroke-width="${f(1.2 * sf)}" stroke-dasharray="${f(4 * sf)} ${f(3 * sf)}"/>`);
      out.push(`<line x1="${f(xR)}" y1="${f(chartArea.top)}" x2="${f(xR)}" y2="${f(chartArea.bottom)}" stroke="${th.emerald}" stroke-width="${f(1.2 * sf)}" stroke-dasharray="${f(4 * sf)} ${f(3 * sf)}"/>`);
      out.push(`<text x="${f((xL + xR) / 2)}" y="${f(chartArea.top + 12 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(8.5 * sf * fb)}" font-weight="700" fill="${th.emerald}">±${dOpts.tolPct}% Tolerance</text>`);
    }

    // Gridlines
    if (isHoriz || isScatter) {
      xS.ticks.forEach(tk => {
        const px = xS.getPixelForValue(tk.value), isZ = isHoriz && tk.value === 0;
        out.push(`<line x1="${f(px)}" y1="${f(chartArea.top)}" x2="${f(px)}" y2="${f(chartArea.bottom)}" stroke="${isZ ? th.zeroGrid : th.grid}" stroke-width="${f((isZ ? 1.6 : 1) * sf)}"/>`);
      });
    }
    const pY = (yS && opts.scales.y && opts.scales.y.display !== false) ? yS : ((y1S && opts.scales.y1 && opts.scales.y1.display !== false) ? y1S : (y2S && opts.scales.y2 && opts.scales.y2.display !== false ? y2S : null));
    if (!isHoriz && pY) {
      pY.ticks.forEach(tk => {
        const py = pY.getPixelForValue(tk.value), isZ = tk.value === 0 && opts.scales.y && opts.scales.y.min < 0;
        out.push(`<line x1="${f(chartArea.left)}" y1="${f(py)}" x2="${f(chartArea.right)}" y2="${f(py)}" stroke="${isZ ? th.zeroGrid : th.grid}" stroke-width="${f((isZ ? 1.5 : 1) * sf)}"/>`);
      });
    }

    if (sOpts && sOpts.enabled && sOpts.parityIdentity && yS) {
      const cid = `clip_${chartKey}_${ox}`;
      out.push(`<defs><clipPath id="${cid}"><rect x="${f(chartArea.left)}" y="${f(chartArea.top)}" width="${f(chartArea.right - chartArea.left)}" height="${f(chartArea.bottom - chartArea.top)}"/></clipPath></defs>`);
      const vMin = xS.min, vMax = xS.max, tol = (sOpts.tolPct || 0) / 100;
      out.push(`<g clip-path="url(#${cid})">`);
      if (tol > 0) {
        const pts = `${f(xS.getPixelForValue(vMin))},${f(yS.getPixelForValue(vMin * (1 + tol)))} ${f(xS.getPixelForValue(vMax))},${f(yS.getPixelForValue(vMax * (1 + tol)))} ${f(xS.getPixelForValue(vMax))},${f(yS.getPixelForValue(vMax * (1 - tol)))} ${f(xS.getPixelForValue(vMin))},${f(yS.getPixelForValue(vMin * (1 - tol)))}`;
        out.push(`<polygon points="${pts}" fill="${th.fillTol}"/>`);
      }
      out.push(`<line x1="${f(xS.getPixelForValue(vMin))}" y1="${f(yS.getPixelForValue(vMin))}" x2="${f(xS.getPixelForValue(vMax))}" y2="${f(yS.getPixelForValue(vMax))}" stroke="${th.zeroGrid}" stroke-width="${f(1.5 * sf)}"/></g>`);
    }

    if (sOpts && sOpts.enabled && sOpts.vLineX !== undefined) {
      const vx = xS.getPixelForValue(sOpts.vLineX);
      if (vx >= chartArea.left && vx <= chartArea.right) {
        out.push(`<line x1="${f(vx)}" y1="${f(chartArea.top)}" x2="${f(vx)}" y2="${f(chartArea.bottom)}" stroke="${th.spine}" stroke-width="${f(1.4 * sf)}" stroke-dasharray="${f(5 * sf)} ${f(4 * sf)}"/>`);
        out.push(`<text x="${f(vx + 5 * sf)}" y="${f(chartArea.top + 8 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(8.5 * sf * fb)}" font-weight="600" fill="${th.spine}" transform="rotate(90 ${f(vx + 5 * sf)} ${f(chartArea.top + 8 * sf)})">${esc(sOpts.vLineLabel || '')}</text>`);
      }
    }

    if (pOpts && pOpts.enabled && pOpts.vDividers) {
      pOpts.vDividers.forEach(vd => {
        const vx = (xS.getPixelForValue(vd.idxL) + xS.getPixelForValue(vd.idxR)) / 2;
        if (vd.shadeRight) out.push(`<rect x="${f(vx)}" y="${f(chartArea.top)}" width="${f(chartArea.right - vx)}" height="${f(chartArea.bottom - chartArea.top)}" fill="${vd.shadeRight}"/>`);
        out.push(`<line x1="${f(vx)}" y1="${f(chartArea.top)}" x2="${f(vx)}" y2="${f(chartArea.bottom)}" stroke="${vd.color}" stroke-width="${f(1.5 * sf)}" stroke-dasharray="${f(5 * sf)} ${f(4 * sf)}"/>`);
        out.push(`<text x="${f(Math.min(vx, chartArea.right - 45 * sf))}" y="${f(chartArea.top + 12 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(8.3 * sf * fb)}" font-weight="700" fill="${vd.color}">${esc(vd.label || '')}</text>`);
      });
    }

    if (pOpts && pOpts.enabled && pOpts.showDivider && vis.length) {
      const i9 = vis.findIndex(d => d.p === 9), i10 = vis.findIndex(d => d.p === 10);
      if (i9 !== -1 && i10 !== -1) {
        const dx = (xS.getPixelForValue(i9) + xS.getPixelForValue(i10)) / 2;
        out.push(`<line x1="${f(dx)}" y1="${f(chartArea.top)}" x2="${f(dx)}" y2="${f(chartArea.bottom)}" stroke="${th.divider}" stroke-width="${f(1.6 * sf)}" stroke-dasharray="${f(5 * sf)} ${f(4 * sf)}"/>`);
        if (pOpts.showTopStrip) out.push(`<text x="${f(Math.min(dx, chartArea.right - 36 * sf))}" y="${f(chartArea.top - 28 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(8.5 * sf * fb)}" font-weight="700" fill="${th.dividerText}">ASU Integration</text>`);
      }
    }

    // 3. Legend
    if (opts.plugins && opts.plugins.legend && opts.plugins.legend.display && ch.data.datasets.length) {
      let lx = chartArea.left, ly = 12 * sf; const lf = 9.6 * sf * fb;
      mCtx.font = `500 ${lf.toFixed(1)}px Inter, system-ui, sans-serif`;
      ch.data.datasets.forEach(ds => {
        const isBar = (ds.type || ch.config.type) === 'bar';
        const col = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : (ds.borderColor || ds.backgroundColor);
        const iw = mCtx.measureText(ds.label).width + 24 * sf;
        if (lx > chartArea.left && lx + iw > chartArea.right) { lx = chartArea.left; ly += 14 * sf; }
        if (isBar) out.push(`<rect x="${f(lx)}" y="${f(ly - 4 * sf)}" width="${f(10 * sf)}" height="${f(8 * sf)}" rx="${f(1.5 * sf)}" fill="${col}"/>`);
        else out.push(`<line x1="${f(lx)}" y1="${f(ly)}" x2="${f(lx + 12 * sf)}" y2="${f(ly)}" stroke="${col}" stroke-width="${f(2.1 * sf)}"${ds.borderDash ? ` stroke-dasharray="${f(4 * sf)} ${f(3 * sf)}"` : ''}/>`);
        out.push(`<text x="${f(lx + 15 * sf)}" y="${f(ly + lf * 0.34)}" font-family="Inter, system-ui, sans-serif" font-size="${f(lf)}" font-weight="500" fill="#0f172a">${esc(ds.label)}</text>`);
        lx += iw;
      });
    }

    // 4. Bars
    ch.data.datasets.forEach((ds, di) => {
      if ((ds.type || ch.config.type) !== 'bar') return;
      ch.getDatasetMeta(di).data.forEach((bar, i) => {
        const p = bar.getProps(['x', 'y', 'base', 'width', 'height'], true);
        const fill = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[i] : ds.backgroundColor;
        if (isHoriz) {
          const left = Math.min(p.x, p.base), bw = Math.abs(p.x - p.base);
          if (bw >= 0.2) out.push(`<rect x="${f(left)}" y="${f(p.y - p.height / 2)}" width="${f(bw)}" height="${f(p.height)}" rx="${f(2.5 * sf)}" fill="${fill}"/>`);
        } else {
          const top = Math.min(p.y, p.base), bh = Math.abs(p.base - p.y);
          if (bh >= 0.2) out.push(`<rect x="${f(p.x - p.width / 2)}" y="${f(top)}" width="${f(p.width)}" height="${f(bh)}" rx="${f(2.5 * sf)}" fill="${fill}"/>`);
        }
      });
    });

    // 5. Lines & Scatter
    ch.data.datasets.forEach((ds, di) => {
      if ((ds.type || ch.config.type) === 'bar') return;
      const meta = ch.getDatasetMeta(di), pts = [];
      meta.data.forEach((pt, i) => {
        const raw = ds.data[i];
        if (raw !== null && raw !== undefined && !(typeof raw === 'number' && Number.isNaN(raw))) {
          pts.push({ x: pt.x, y: pt.y, i, p: (raw && raw.p !== undefined) ? raw.p : (vis[i] ? vis[i].p : null) });
        }
      });
      if (ds.showLine !== false && (ds.borderWidth === undefined || ds.borderWidth > 0)) {
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          if (!ds.spanGaps && !isScatter && b.i - a.i > 1) continue;
          const isD = !!ds.borderDash || (vis.length && b.p === 10 && !sOpts);
          out.push(`<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="${ds.borderColor}" stroke-width="${f(ds.borderWidth || 2 * sf)}"${isD ? ` stroke-dasharray="${f(5.5 * sf)} ${f(4 * sf)}"` : ''}/>`);
          if (ds._isTrajectory && sOpts && sOpts.showArrows !== false) {
            const isP10 = b.p === 10, dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
            if ((isP10 || (sOpts.allArrows && dist >= 20 * sf)) && dist >= 10 * sf) {
              const ang = Math.atan2(dy, dx), hd = (isP10 ? 9.5 : 6.0) * sf;
              const tx = isP10 ? (b.x - Math.cos(ang) * (th.ptR * sf + 2.5 * sf)) : (a.x + dx * 0.58);
              const ty = isP10 ? (b.y - Math.sin(ang) * (th.ptR * sf + 2.5 * sf)) : (a.y + dy * 0.58);
              out.push(`<polygon points="${f(tx)},${f(ty)} ${f(tx - hd * Math.cos(ang - 0.44))},${f(ty - hd * Math.sin(ang - 0.44))} ${f(tx - hd * Math.cos(ang + 0.44))},${f(ty - hd * Math.sin(ang + 0.44))}" fill="${isP10 ? th.divider : ds.borderColor}"/>`);
            }
          }
        }
      }
      if (ds.pointRadius !== 0) {
        pts.forEach(pt => {
          const r = Array.isArray(ds.pointRadius) ? ds.pointRadius[pt.i] : (ds.pointRadius || 4.8 * sf);
          if (r <= 0) return;
          const fill = Array.isArray(ds.pointBackgroundColor) ? ds.pointBackgroundColor[pt.i] : (ds.pointBackgroundColor || ds.backgroundColor || '#ffffff');
          svgMarker(out, ds.pointStyle || 'circle', pt.x, pt.y, r, fill, ds.pointBorderColor || ds.borderColor, ds.pointBorderWidth || 1.7 * sf, f);
        });
      }
    });

    // 6. Horizontal Reference Lines & Broken Axis
    const hList = pOpts && pOpts.enabled ? (pOpts.hRefs || (pOpts.hRef ? [pOpts.hRef] : [])) : [];
    hList.forEach(hr => {
      if (!hr) return;
      const sid = hr.scaleId || 'y', sc = scales[sid];
      if (!sc || !opts.scales[sid] || opts.scales[sid].display === false) return;
      const py = sc.getPixelForValue(hr.value);
      if (py < chartArea.top || py > chartArea.bottom) return;
      out.push(`<line x1="${f(chartArea.left)}" y1="${f(py)}" x2="${f(chartArea.right)}" y2="${f(py)}" stroke="${hr.color}" stroke-width="${f(1.4 * sf)}" stroke-dasharray="${f(5 * sf)} ${f(4 * sf)}"/>`);
      mCtx.font = `600 ${(8.5 * sf * fb).toFixed(1)}px Inter, system-ui, sans-serif`;
      const bw = mCtx.measureText(hr.label).width + 12 * sf, bh = 15 * sf;
      const bx = hr.align === 'right' ? (chartArea.right - bw - 8 * sf) : (chartArea.left + 8 * sf), by = hr.below ? (py + 3 * sf) : (py - bh - 3.5 * sf);
      out.push(`<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="${f(3.5 * sf)}" fill="#ffffff" fill-opacity="0.93" stroke="#94a3b8" stroke-width="${f(0.8 * sf)}"/>`);
      out.push(`<text x="${f(bx + 6 * sf)}" y="${f(by + bh / 2 + 2.8 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(8.5 * sf * fb)}" font-weight="600" fill="${hr.color}">${esc(hr.label)}</text>`);
    });

    if (pOpts && pOpts.enabled && pOpts.brokenAxis && yS && opts.scales.y.display !== false) {
      const yT = yS.getPixelForValue(500), yB = yS.getPixelForValue(400), yM = (yT + yB) / 2;
      out.push(`<rect x="${f(chartArea.left + 1)}" y="${f(yT)}" width="${f(chartArea.right - chartArea.left - 2)}" height="${f(yB - yT)}" fill="#f1f5f9" fill-opacity="0.92"/>`);
      out.push(`<text x="${f((chartArea.left + chartArea.right) / 2)}" y="${f(yM + 3 * sf)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="${f(8.2 * sf * fb)}" font-weight="600" fill="#64748b">axis break (400 – 1,100 kg/s omitted)</text>`);
    }

    // 7. Spines, Ticks & Titles
    out.push(`<line x1="${f(chartArea.left)}" y1="${f(chartArea.bottom)}" x2="${f(chartArea.right)}" y2="${f(chartArea.bottom)}" stroke="${th.spine}" stroke-width="${f(1.2 * sf)}"/>`);
    if (opts.scales.x.ticks && opts.scales.x.ticks.display !== false) {
      const cbX = opts.scales.x.ticks.callback;
      xS.ticks.forEach((tk, i) => {
        const val = tk.value, px = xS.getPixelForValue(val);
        const lbl = cbX ? cbX(val, i, xS.ticks) : (ch.data.labels && !isScatter && !isHoriz ? ch.data.labels[i] : String(val));
        if (lbl === '' || lbl == null) return;
        out.push(`<line x1="${f(px)}" y1="${f(chartArea.bottom)}" x2="${f(px)}" y2="${f(chartArea.bottom + 5 * sf)}" stroke="${th.spine}" stroke-width="${f(1 * sf)}"/>`);
        out.push(`<text x="${f(px)}" y="${f(chartArea.bottom + 15.5 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(9.8 * sf * fb)}" font-weight="${isScatter || isHoriz ? 500 : 600}" fill="#0f172a">${esc(lbl)}</text>`);
      });
      if (opts.scales.x.title && opts.scales.x.title.display) {
        out.push(`<text x="${f((chartArea.left + chartArea.right) / 2)}" y="${f(h - 4 * sf)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(10.3 * sf * fb)}" font-weight="700" fill="${opts.scales.x.title.color || th.spine}">${esc(opts.scales.x.title.text)}</text>`);
      }
    }

    const lyMid = (chartArea.top + chartArea.bottom) / 2;
    ['y', 'y1', 'y2'].forEach(id => {
      const sc = scales[id], so = opts.scales[id];
      if (!sc || !so || so.display === false) return;
      const isLeft = so.position !== 'right';
      const sx = isLeft ? sc.right : sc.left;
      const col = (so.border && so.border.color) || th.spine;
      const tCol = (so.ticks && so.ticks.color) || '#0f172a';
      out.push(`<line x1="${f(sx)}" y1="${f(chartArea.top)}" x2="${f(sx)}" y2="${f(chartArea.bottom)}" stroke="${col}" stroke-width="${f(1.2 * sf)}"/>`);
      const cb = so.ticks && so.ticks.callback;
      sc.ticks.forEach((tk, i) => {
        const py = sc.getPixelForValue(tk.value);
        const lbl = isHoriz && id === 'y' ? (ch.data.labels[i] || '') : (cb ? cb(tk.value, i, sc.ticks) : Number(tk.value).toLocaleString());
        if (lbl === '' || lbl == null) return;
        if (!isHoriz) out.push(`<line x1="${f(isLeft ? sx - 5 * sf : sx)}" y1="${f(py)}" x2="${f(isLeft ? sx : sx + 5 * sf)}" y2="${f(py)}" stroke="${col}" stroke-width="${f(1 * sf)}"/>`);
        out.push(`<text x="${f(isLeft ? sx - 8 * sf : sx + 8 * sf)}" y="${f(py + 3.5 * sf)}" text-anchor="${isLeft ? 'end' : 'start'}" font-family="Inter, system-ui, sans-serif" font-size="${f(9.6 * sf * fb)}" font-weight="${isHoriz ? 600 : 500}" fill="${tCol}">${esc(lbl)}</text>`);
      });
      if (so.title && so.title.display) {
        const tx = isLeft ? Math.max(12 * sf, sc.left + 12 * sf) : Math.min(w - 10 * sf, sc.right - 10 * sf);
        out.push(`<text x="${f(tx)}" y="${f(lyMid)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${f(10.2 * sf * fb)}" font-weight="700" fill="${so.title.color || tCol}" transform="rotate(${isLeft ? -90 : 90} ${f(tx)} ${f(lyMid)})">${esc(so.title.text)}</text>`);
      }
    });

    if (th.plotBox) out.push(`<rect x="${f(chartArea.left)}" y="${f(chartArea.top)}" width="${f(chartArea.right - chartArea.left)}" height="${f(chartArea.bottom - chartArea.top)}" fill="none" stroke="#000000" stroke-width="${f(1.2 * sf)}"/>`);

    // 8. Resolved Labels & Callouts
    (ch.$resolvedLabels || []).forEach(lbl => {
      const anch = lbl.align === 'right' ? 'end' : (lbl.align === 'left' ? 'start' : 'middle'), wgt = lbl.bold ? '700' : '600';
      if (lbl.halo) out.push(`<text x="${f(lbl.x)}" y="${f(lbl.y + lbl.fontSize * 0.35)}" text-anchor="${anch}" font-family="JetBrains Mono, monospace" font-size="${f(lbl.fontSize)}" font-weight="${wgt}" fill="none" stroke="#ffffff" stroke-width="${f(3 * sf)}" stroke-linejoin="round">${esc(lbl.text)}</text>`);
      out.push(`<text x="${f(lbl.x)}" y="${f(lbl.y + lbl.fontSize * 0.35)}" text-anchor="${anch}" font-family="JetBrains Mono, monospace" font-size="${f(lbl.fontSize)}" font-weight="${wgt}" fill="${lbl.color}">${esc(lbl.text)}</text>`);
    });

    if (callouts && getAnchor) {
      callouts.filter(c => c.chartKey === chartKey && isVis(c)).forEach(c => {
        const a = getAnchor(c, ch); if (!a) return;
        mCtx.font = `700 ${(9.8 * sf).toFixed(1)}px Inter, system-ui, sans-serif`; const tW = mCtx.measureText(c.title).width;
        mCtx.font = `500 ${(9 * sf).toFixed(1)}px "JetBrains Mono", monospace`; const dW = mCtx.measureText(c.detail).width;
        const bw = Math.max(tW, dW) + 18 * sf, bh = 32 * sf;
        const bx = Math.max(4 * sf, Math.min(c.x * w, w - bw - 4 * sf)), by = Math.max(4 * sf, Math.min(c.y * h, h - bh - 4 * sf));
        const cx = Math.max(bx + 6 * sf, Math.min(a.x, bx + bw - 6 * sf)), cy = Math.max(by + 4 * sf, Math.min(a.y, by + bh - 4 * sf));
        out.push(`<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(a.x)}" y2="${f(a.y)}" stroke="${c.accent}" stroke-width="${f(1.6 * sf)}" stroke-dasharray="${f(4 * sf)} ${f(3 * sf)}"/>`);
        out.push(`<circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(4 * sf)}" fill="${c.accent}" stroke="#ffffff" stroke-width="${f(1.5 * sf)}"/>`);
        out.push(`<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="${f(6 * sf)}" fill="#ffffff" stroke="#cbd5e1" stroke-width="${f(1 * sf)}"/>`);
        out.push(`<rect x="${f(bx)}" y="${f(by)}" width="${f(3.5 * sf)}" height="${f(bh)}" rx="${f(2 * sf)}" fill="${c.accent}"/>`);
        out.push(`<text x="${f(bx + 9 * sf)}" y="${f(by + 14 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(9.8 * sf)}" font-weight="700" fill="#0f172a">${esc(c.title)}</text>`);
        out.push(`<text x="${f(bx + 9 * sf)}" y="${f(by + 26 * sf)}" font-family="JetBrains Mono, monospace" font-size="${f(9 * sf)}" font-weight="500" fill="#475569">${esc(c.detail)}</text>`);
      });
    }
    out.push(`</g>`);
  }

  function exportPNG({ presetKey, plan, builders, journalClean, takeawayText, callouts, isCalloutVisible, getAnchor, accentBarColor = '#1d4ed8', filePrefix = 'sCO2_Studio', syncStacked = true }) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
    document.body.appendChild(host);
    const temps = [];
    try {
      const preset = UI().EXPORT_PRESETS[presetKey] || UI().EXPORT_PRESETS['thesis-4x3'];
      const outCv = document.createElement('canvas'); outCv.width = preset.width; outCv.height = preset.height;
      const ctx = outCv.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, preset.width, preset.height);
      const { W, H, sf, padX, contentW, topY, availH, header, takeawayLines, takeawayH, bottomPad } = computeExportLayout(preset, ctx, journalClean, takeawayText);

      if (!journalClean && header) {
        ctx.fillStyle = accentBarColor; ctx.fillRect(0, 0, W, Math.round(4 * sf));
        ctx.fillStyle = '#0f172a'; ctx.font = `700 ${(15 * sf).toFixed(1)}px Inter, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(plan.title, padX, header.titleY);
        ctx.fillStyle = '#475569'; ctx.font = `400 ${(9.5 * sf).toFixed(1)}px Inter, system-ui, sans-serif`;
        ctx.fillText(plan.sub || '', padX, header.subY);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1 * sf; ctx.beginPath(); ctx.moveTo(padX, header.ruleY); ctx.lineTo(W - padX, header.ruleY); ctx.stroke();
      }

      const slots = buildExportSlots(plan, padX, topY, contentW, availH, sf);
      const built = slots.map(s => {
        const cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h; cv.style.width = `${s.w}px`; cv.style.height = `${s.h}px`;
        host.appendChild(cv);
        const ch = new global.Chart(cv.getContext('2d'), builders[s.key](sf, true));
        ch.update('none'); temps.push(ch);
        return { s, cv, ch };
      });
      if (syncStacked && plan.mode === 'stack' && built.length === 2) syncStackedAxisWidth(built[0].ch, built[1].ch, sf);

      built.forEach(({ s, cv, ch }) => {
        ch.draw(); ctx.drawImage(cv, s.x, s.y, s.w, s.h);
        drawCalloutsOnCanvas(ctx, s.key, ch, s.x, s.y, s.w, s.h, sf, callouts, isCalloutVisible, getAnchor);
      });

      if (!journalClean && takeawayLines.length) {
        const boxY = H - bottomPad - takeawayH;
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1 * sf; drawRoundRect(ctx, padX, boxY, contentW, takeawayH, 6 * sf); ctx.fill(); ctx.stroke();
        ctx.fillStyle = accentBarColor; drawRoundRect(ctx, padX, boxY, 3.5 * sf, takeawayH, { tl: 6 * sf, bl: 6 * sf, tr: 0, br: 0 }); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = `500 ${(9.5 * sf).toFixed(1)}px Inter, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        takeawayLines.forEach((ln, i) => ctx.fillText(ln, padX + 12 * sf, boxY + (8 + i * 13.5) * sf));
      }

      const fname = `${filePrefix}_${plan.tag}_${journalClean ? 'JournalClean' : 'ThesisSlide'}_${preset.tag}.png`;
      const a = document.createElement('a'); a.download = fname; a.href = outCv.toDataURL('image/png', 1.0);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      UI().showToast(`Exported ${fname}`);
    } catch (err) {
      console.error('PNG export error:', err);
      UI().showToast('PNG export failed — see console');
    } finally {
      temps.forEach(c => { try { c.destroy(); } catch (_) {} });
      if (host.parentNode) host.parentNode.removeChild(host);
    }
  }

  function exportSVG({ presetKey, plan, builders, journalClean, takeawayText, theme, callouts, isCalloutVisible, getAnchor, accentBarColor = '#1d4ed8', filePrefix = 'sCO2_Studio', syncStacked = true }) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
    document.body.appendChild(host);
    const temps = [];
    try {
      const preset = UI().EXPORT_PRESETS[presetKey] || UI().EXPORT_PRESETS['thesis-4x3'];
      const mCtx = document.createElement('canvas').getContext('2d');
      const { W, H, sf, padX, contentW, topY, availH, header, takeawayLines, takeawayH, bottomPad } = computeExportLayout(preset, mCtx, journalClean, takeawayText);
      const esc = UI().escapeHtml, f = n => Number(n.toFixed(2)), out = [];
      out.push(`<?xml version="1.0" encoding="UTF-8"?>`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`);

      if (!journalClean && header) {
        out.push(`<rect x="0" y="0" width="${W}" height="${f(4 * sf)}" fill="${accentBarColor}"/>`);
        out.push(`<text x="${padX}" y="${f(header.titleY + 13 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(15 * sf)}" font-weight="700" fill="#0f172a">${esc(plan.title)}</text>`);
        out.push(`<text x="${padX}" y="${f(header.subY + 8.5 * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(9.5 * sf)}" fill="#475569">${esc(plan.sub || '')}</text>`);
        out.push(`<line x1="${padX}" y1="${header.ruleY}" x2="${W - padX}" y2="${header.ruleY}" stroke="#e2e8f0" stroke-width="${f(1 * sf)}"/>`);
      }

      const slots = buildExportSlots(plan, padX, topY, contentW, availH, sf);
      const built = slots.map(s => {
        const cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h; cv.style.width = `${s.w}px`; cv.style.height = `${s.h}px`;
        host.appendChild(cv);
        const ch = new global.Chart(cv.getContext('2d'), builders[s.key](sf, true));
        ch.update('none'); temps.push(ch);
        return { s, ch };
      });
      if (syncStacked && plan.mode === 'stack' && built.length === 2) syncStackedAxisWidth(built[0].ch, built[1].ch, sf);

      built.forEach(({ s, ch }) => {
        ch.draw();
        serializeChartSVG(out, mCtx, ch, s.key, s.x, s.y, s.w, s.h, sf, theme, callouts, isCalloutVisible, getAnchor);
      });

      if (!journalClean && takeawayLines.length) {
        const boxY = H - bottomPad - takeawayH;
        out.push(`<rect x="${padX}" y="${boxY}" width="${contentW}" height="${takeawayH}" rx="${f(6 * sf)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="${f(1 * sf)}"/>`);
        out.push(`<rect x="${padX}" y="${boxY}" width="${f(3.5 * sf)}" height="${takeawayH}" rx="${f(2 * sf)}" fill="${accentBarColor}"/>`);
        takeawayLines.forEach((ln, i) => out.push(`<text x="${f(padX + 12 * sf)}" y="${f(boxY + (16 + i * 13.5) * sf)}" font-family="Inter, system-ui, sans-serif" font-size="${f(9.5 * sf)}" font-weight="500" fill="#0f172a">${esc(ln)}</text>`));
      }
      out.push(`</svg>`);

      const fname = `${filePrefix}_${plan.tag}_${journalClean ? 'JournalClean' : 'ThesisSlide'}_${preset.tag}.svg`;
      UI().downloadFile(out.join('\n'), fname, 'image/svg+xml;charset=utf-8');
    } catch (err) {
      console.error('SVG export error:', err);
      UI().showToast('SVG export failed — see console');
    } finally {
      temps.forEach(c => { try { c.destroy(); } catch (_) {} });
      if (host.parentNode) host.parentNode.removeChild(host);
    }
  }

  global.ALLAM_CHARTS = {
    tooltipBase,
    drawRoundRect,
    mapBrokenFlow,
    regimePointColors,
    makePhaseInter,
    syncStackedAxisWidth,
    registerPlugins,
    renderStageCallouts,
    redrawStageLeaderLines,
    exportPNG,
    exportSVG
  };
})(window);