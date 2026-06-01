/* stats.js — moteur de calcul statistique (fidèle aux formules du cours).
   Sert aux calculateurs interactifs et au Lab. */
(function () {
  const round = (x, d = 4) => { const p = 10 ** d; return Math.round(x * p) / p; };

  const Stats = {
    round,

    /* ---------- VARIABLE DISCRÈTE ----------
       série: [{x, n}] (valeurs + effectifs). Retourne tableau complet + paramètres. */
    discrete(serie) {
      serie = serie.slice().sort((a, b) => a.x - b.x);
      const N = serie.reduce((s, d) => s + d.n, 0);
      let Ncum = 0, Fcum = 0;
      const rows = serie.map(d => {
        Ncum += d.n; const f = d.n / N; Fcum += f;
        return { x: d.x, n: d.n, f: round(f), N: Ncum, F: round(Fcum) };
      });
      // moyenne, variance
      const mean = serie.reduce((s, d) => s + d.x * d.n, 0) / N;
      const m2 = serie.reduce((s, d) => s + d.x * d.x * d.n, 0) / N;
      const variance = m2 - mean * mean;
      // mode (peut être multiple)
      const nmax = Math.max(...serie.map(d => d.n));
      const mode = serie.filter(d => d.n === nmax).map(d => d.x);
      // médiane via F (Fx(Me-) < .5 <= Fx(Me))
      let med = null;
      for (const r of rows) { if (r.F >= 0.5) { med = r.x; break; } }
      // étendue
      const etendue = serie[serie.length - 1].x - serie[0].x;
      return {
        N, rows, mean: round(mean), variance: round(variance),
        ecartType: round(Math.sqrt(variance)), mode, mediane: med, etendue: round(etendue), m2: round(m2)
      };
    },

    /* Construit une série discrète à partir de données brutes [v1,v2,...]. */
    fromRaw(values) {
      const map = new Map();
      values.forEach(v => map.set(v, (map.get(v) || 0) + 1));
      return [...map.entries()].map(([x, n]) => ({ x, n })).sort((a, b) => a.x - b.x);
    },

    /* Nombre de classes : 3 méthodes du cours. */
    nbClasses(N) {
      return {
        racine: Math.round(Math.sqrt(N)),
        sturge: Math.round(1 + 3.3 * Math.log10(N)),
        yule: Math.round(2.5 * Math.pow(N, 0.25)),
      };
    },

    /* ---------- VARIABLE CONTINUE ----------
       classes: [{l0, l1, n}]. */
    continue(classes) {
      const N = classes.reduce((s, c) => s + c.n, 0);
      let Ncum = 0, Fcum = 0;
      const rows = classes.map(c => {
        Ncum += c.n; const f = c.n / N; Fcum += f;
        const centre = (c.l0 + c.l1) / 2, amp = c.l1 - c.l0;
        return { l0: c.l0, l1: c.l1, centre, amp, n: c.n, f: round(f), N: Ncum, F: round(Fcum) };
      });
      const mean = rows.reduce((s, r) => s + r.centre * r.n, 0) / N;
      const m2 = rows.reduce((s, r) => s + r.centre * r.centre * r.n, 0) / N;
      const variance = m2 - mean * mean;
      // classe modale
      const nmax = Math.max(...rows.map(r => r.n));
      const mi = rows.findIndex(r => r.n === nmax);
      const n0 = rows[mi].n, n1 = mi > 0 ? rows[mi - 1].n : 0, n2 = mi < rows.length - 1 ? rows[mi + 1].n : 0;
      const d1 = n0 - n1, d2 = n0 - n2;
      const mode = rows[mi].l0 + (d1 / (d1 + d2)) * rows[mi].amp;
      // médiane par interpolation
      let mi2 = rows.findIndex(r => r.F >= 0.5);
      const r = rows[mi2], Fprev = mi2 > 0 ? rows[mi2 - 1].F : 0;
      const mediane = r.l0 + ((0.5 - Fprev) / (r.F - Fprev)) * r.amp;
      const etendue = classes[classes.length - 1].l1 - classes[0].l0;
      return {
        N, rows, mean: round(mean), variance: round(variance), ecartType: round(Math.sqrt(variance)),
        modeClasse: [rows[mi].l0, rows[mi].l1], mode: round(mode), mediane: round(mediane),
        etendue: round(etendue), modaleIndex: mi, m2: round(m2)
      };
    },

    /* ---------- DEUX DIMENSIONS ----------
       cx: centres/valeurs X [..], cy: idem Y, nij: matrice [i][j] effectifs. */
    twoDim(cx, cy, nij) {
      const k = cx.length, l = cy.length;
      let N = 0; const ni = Array(k).fill(0), nj = Array(l).fill(0);
      for (let i = 0; i < k; i++) for (let j = 0; j < l; j++) { N += nij[i][j]; ni[i] += nij[i][j]; nj[j] += nij[i][j]; }
      const xbar = ni.reduce((s, n, i) => s + n * cx[i], 0) / N;
      const ybar = nj.reduce((s, n, j) => s + n * cy[j], 0) / N;
      const varX = ni.reduce((s, n, i) => s + n * cx[i] * cx[i], 0) / N - xbar * xbar;
      const varY = nj.reduce((s, n, j) => s + n * cy[j] * cy[j], 0) / N - ybar * ybar;
      let xy = 0;
      for (let i = 0; i < k; i++) for (let j = 0; j < l; j++) xy += nij[i][j] * cx[i] * cy[j];
      xy /= N;
      const cov = xy - xbar * ybar;
      const sX = Math.sqrt(varX), sY = Math.sqrt(varY);
      const rho = cov / (sX * sY);
      const a = cov / varX, b = ybar - a * xbar;
      return {
        N, ni, nj, xbar: round(xbar), ybar: round(ybar),
        varX: round(varX), varY: round(varY), sX: round(sX), sY: round(sY),
        cov: round(cov), rho: round(rho), a: round(a), b: round(b),
        accept: Math.abs(rho) >= 0.7
      };
    },
  };

  window.Stats = Stats;
})();
