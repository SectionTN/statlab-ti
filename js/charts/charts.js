/* charts.js — bibliothèque de graphiques vanilla (Canvas 2D), zéro dépendance.
   Tous les tracés du cours : bâtons, tuyaux d'orgue, secteurs, histogramme,
   courbe cumulative (escalier + polygone), nuage de points + régression. */
(function () {
  function theme() {
    const cs = getComputedStyle(document.documentElement);
    return {
      ink: cs.getPropertyValue('--text').trim() || '#111',
      soft: cs.getPropertyValue('--text-faint').trim() || '#888',
      grid: cs.getPropertyValue('--border').trim() || '#ddd',
      bg: cs.getPropertyValue('--bg-elev').trim() || '#fff',
      c1: cs.getPropertyValue('--c1').trim() || '#4f46e5',
      c2: cs.getPropertyValue('--c2').trim() || '#0ea5e9',
      c3: cs.getPropertyValue('--c3').trim() || '#16a34a',
      c4: cs.getPropertyValue('--c4').trim() || '#d946ef',
    };
  }

  // Prépare canvas HiDPI ; retourne ctx + dimensions logiques + padding.
  function setup(cv, h) {
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 600; h = h || 340;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h, pad: { l: 48, r: 18, t: 18, b: 42 } };
  }

  function axes(ctx, w, h, pad, t, xlabel, ylabel) {
    ctx.strokeStyle = t.grid; ctx.lineWidth = 1; ctx.fillStyle = t.soft;
    ctx.font = '12px system-ui';
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b);
    ctx.stroke();
    if (xlabel) { ctx.textAlign = 'right'; ctx.fillText(xlabel, w - pad.r, h - 6); }
    if (ylabel) { ctx.save(); ctx.translate(12, pad.t + 4); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'right'; ctx.fillText(ylabel, 0, 0); ctx.restore(); }
  }

  function yticks(ctx, pad, w, h, max, t, fmt) {
    fmt = fmt || (v => v);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = t.soft;
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const v = max * i / n, y = (h - pad.b) - (h - pad.b - pad.t) * i / n;
      ctx.strokeStyle = t.grid; ctx.globalAlpha = .5;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillText(fmt(v), pad.l - 6, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  const C = {
    theme,
    /* Diagramme en bâtons / tuyaux d'orgue. data: [{label, value}] */
    bars(cv, data, opt) {
      opt = opt || {}; const t = theme(); const { ctx, w, h, pad } = setup(cv, opt.height);
      const max = Math.max(...data.map(d => d.value)) * 1.12 || 1;
      yticks(ctx, pad, w, h, max, t, opt.fmtY);
      axes(ctx, w, h, pad, t, opt.xlabel, opt.ylabel || 'effectif');
      const iw = (w - pad.l - pad.r) / data.length;
      const bw = opt.thin ? 6 : iw * 0.55;
      data.forEach((d, i) => {
        const x = pad.l + iw * i + iw / 2;
        const bh = (h - pad.b - pad.t) * d.value / max;
        const y = (h - pad.b) - bh;
        ctx.fillStyle = opt.color || t.c1;
        if (opt.thin) { ctx.strokeStyle = opt.color || t.c1; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, h - pad.b); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
        else { ctx.fillRect(x - bw / 2, y, bw, bh); }
        ctx.fillStyle = t.ink; ctx.textAlign = 'center'; ctx.font = '11px system-ui';
        ctx.fillText(d.value, x, y - 6);
        ctx.fillStyle = t.soft; ctx.fillText(d.label, x, h - pad.b + 16);
      });
    },

    /* Diagramme à secteurs (camembert). data: [{label,value}] */
    pie(cv, data, opt) {
      opt = opt || {}; const t = theme(); const { ctx, w, h } = setup(cv, opt.height || 320);
      const total = data.reduce((a, d) => a + d.value, 0) || 1;
      const cx = w * 0.36, cy = h / 2, r = Math.min(cx, cy) - 14;
      const cols = [t.c1, t.c2, t.c3, t.c4, '#f59e0b', '#ef4444', '#8b5cf6'];
      let a0 = -Math.PI / 2;
      data.forEach((d, i) => {
        const a1 = a0 + d.value / total * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
        ctx.fillStyle = cols[i % cols.length]; ctx.fill();
        ctx.strokeStyle = t.bg; ctx.lineWidth = 2; ctx.stroke();
        const mid = (a0 + a1) / 2;
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
        const deg = Math.round(d.value / total * 360);
        if (deg > 18) ctx.fillText(deg + '°', cx + Math.cos(mid) * r * .62, cy + Math.sin(mid) * r * .62 + 4);
        a0 = a1;
      });
      // légende
      let ly = 30; ctx.textAlign = 'left'; ctx.font = '13px system-ui';
      data.forEach((d, i) => {
        ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(w * 0.68, ly - 10, 14, 14);
        ctx.fillStyle = t.ink; ctx.fillText(`${d.label} (${d.value})`, w * 0.68 + 20, ly + 2); ly += 24;
      });
    },

    /* Histogramme (classes contiguës). data: [{l0,l1,value}] hauteur = densité si amplitudes inégales */
    histogram(cv, data, opt) {
      opt = opt || {}; const t = theme(); const { ctx, w, h, pad } = setup(cv, opt.height);
      const useDensity = opt.density;
      const heights = data.map(d => useDensity ? d.value / (d.l1 - d.l0) : d.value);
      const max = Math.max(...heights) * 1.12 || 1;
      const xmin = data[0].l0, xmax = data[data.length - 1].l1, span = xmax - xmin || 1;
      const X = v => pad.l + (w - pad.l - pad.r) * (v - xmin) / span;
      yticks(ctx, pad, w, h, max, t, opt.fmtY);
      axes(ctx, w, h, pad, t, opt.xlabel, useDensity ? 'densité' : 'effectif');
      data.forEach((d, i) => {
        const x0 = X(d.l0), x1 = X(d.l1);
        const bh = (h - pad.b - pad.t) * heights[i] / max, y = (h - pad.b) - bh;
        ctx.fillStyle = (opt.color || t.c3) + 'cc';
        ctx.fillRect(x0, y, x1 - x0, bh);
        ctx.strokeStyle = t.bg; ctx.strokeRect(x0, y, x1 - x0, bh);
        ctx.fillStyle = t.ink; ctx.textAlign = 'center'; ctx.font = '11px system-ui';
        ctx.fillText(d.value, (x0 + x1) / 2, y - 5);
      });
      // bornes
      ctx.fillStyle = t.soft; ctx.font = '10px system-ui';
      data.forEach(d => { ctx.fillText(d.l0, X(d.l0), h - pad.b + 14); });
      ctx.fillText(xmax, X(xmax), h - pad.b + 14);
    },

    /* Courbe cumulative. mode 'step' (discret) ou 'polygon' (continu).
       pts: [{x, F}] avec F dans [0,1] (ou effectifs si max donné). */
    cumulative(cv, pts, opt) {
      opt = opt || {}; const t = theme(); const { ctx, w, h, pad } = setup(cv, opt.height);
      const xmin = opt.xmin != null ? opt.xmin : pts[0].x;
      const xmax = opt.xmax != null ? opt.xmax : pts[pts.length - 1].x;
      const max = opt.max || 1, span = (xmax - xmin) || 1;
      const X = v => pad.l + (w - pad.l - pad.r) * (v - xmin) / span;
      const Y = v => (h - pad.b) - (h - pad.b - pad.t) * v / max;
      yticks(ctx, pad, w, h, max, t, opt.fmtY || (v => (v).toFixed(max <= 1 ? 2 : 0)));
      axes(ctx, w, h, pad, t, opt.xlabel, opt.ylabel || (max <= 1 ? 'F(x)' : 'N(x)'));
      ctx.strokeStyle = opt.color || t.c2; ctx.lineWidth = 2.5; ctx.beginPath();
      if (opt.mode === 'step') {
        ctx.moveTo(X(xmin), Y(0));
        let prev = 0;
        pts.forEach(p => { ctx.lineTo(X(p.x), Y(prev)); ctx.lineTo(X(p.x), Y(p.F)); prev = p.F; });
        ctx.lineTo(X(xmax), Y(prev));
      } else {
        ctx.moveTo(X(xmin), Y(0));
        pts.forEach(p => ctx.lineTo(X(p.x), Y(p.F)));
        ctx.lineTo(X(xmax), Y(max));
      }
      ctx.stroke();
      // points
      ctx.fillStyle = opt.color || t.c2;
      pts.forEach(p => { ctx.beginPath(); ctx.arc(X(p.x), Y(p.F), 3.5, 0, 7); ctx.fill(); });
      // ligne médiane 0.5 si demandée
      if (opt.median != null) {
        ctx.strokeStyle = t.c4; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
        const y = Y(max * 0.5);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(X(opt.median), y); ctx.lineTo(X(opt.median), h - pad.b); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle = t.c4; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
        ctx.fillText('Me≈' + opt.median.toFixed(2), X(opt.median), pad.t + 10);
      }
      // graduations X
      ctx.fillStyle = t.soft; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      pts.forEach(p => ctx.fillText(typeof p.x === 'number' ? (Number.isInteger(p.x) ? p.x : p.x.toFixed(2)) : p.x, X(p.x), h - pad.b + 14));
    },

    /* Nuage de points + droite de régression optionnelle. pts:[{x,y}] */
    scatter(cv, pts, opt) {
      opt = opt || {}; const t = theme(); const { ctx, w, h, pad } = setup(cv, opt.height);
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
      const sx = (xmax - xmin) || 1, sy = (ymax - ymin) || 1;
      const X = v => pad.l + (w - pad.l - pad.r) * (v - xmin + sx * .05) / (sx * 1.1);
      const Y = v => (h - pad.b) - (h - pad.b - pad.t) * (v - ymin + sy * .05) / (sy * 1.1);
      // grille y
      ctx.strokeStyle = t.grid; ctx.globalAlpha = .5;
      for (let i = 0; i <= 4; i++) { const y = pad.t + (h - pad.b - pad.t) * i / 4; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke(); }
      ctx.globalAlpha = 1;
      axes(ctx, w, h, pad, t, opt.xlabel || 'X', opt.ylabel || 'Y');
      // droite régression
      if (opt.line) {
        const { a, b } = opt.line;
        ctx.strokeStyle = t.c4; ctx.lineWidth = 2.5; ctx.beginPath();
        ctx.moveTo(X(xmin), Y(a * xmin + b)); ctx.lineTo(X(xmax), Y(a * xmax + b)); ctx.stroke();
      }
      ctx.fillStyle = t.c1;
      pts.forEach(p => { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 5, 0, 7); ctx.fill(); });
      // graduations
      ctx.fillStyle = t.soft; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(xmin.toFixed(0), X(xmin), h - pad.b + 14); ctx.fillText(xmax.toFixed(0), X(xmax), h - pad.b + 14);
    },
  };

  window.Charts = C;
})();
