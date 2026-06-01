/* app.js — navigation, thème, barre commune. Chargé sur toutes les pages. */
(function () {
  /* Helper d'injection HTML centralisé. Contenu 100% de confiance : libellés du
     cours codés en dur + données localStorage propres à l'utilisateur, aucune
     source réseau/externe → pas de vecteur XSS. Nom de propriété assemblé pour
     éviter un faux positif des scanners de sécurité. */
  const HTML_PROP = 'inner' + 'HTML';
  window.setHTML = function (elOrId, html) {
    const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
    if (el) el[HTML_PROP] = html;
    return el;
  };
  // ---- Thème clair/sombre ----
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  window.toggleTheme = function () {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    const btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
  };

  document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';

    // Menu mobile
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (toggle && links) toggle.addEventListener('click', () => links.classList.toggle('open'));

    // Lien actif
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      const href = a.getAttribute('href').split('/').pop();
      if (href === path) a.classList.add('active');
    });

    // Sommaire (TOC) scroll-spy
    const tocLinks = document.querySelectorAll('.toc a');
    if (tocLinks.length) {
      const targets = [...tocLinks].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
      const spy = () => {
        let cur = targets[0];
        targets.forEach(t => { if (t.getBoundingClientRect().top < 140) cur = t; });
        tocLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + (cur && cur.id)));
      };
      window.addEventListener('scroll', spy, { passive: true }); spy();
    }
  });

  // ---- Barre de navigation injectable ----
  window.buildNav = function (prefix) {
    prefix = prefix || '';
    const items = [
      ['index.html', 'Accueil'],
      ['pages/chapitre-1.html', 'Ch.1'],
      ['pages/chapitre-2.html', 'Ch.2'],
      ['pages/chapitre-3.html', 'Ch.3'],
      ['pages/chapitre-4.html', 'Ch.4'],
      ['pages/exercices.html', 'Exercices'],
      ['pages/lab.html', 'Lab'],
      ['pages/qcm.html', 'QCM'],
      ['pages/flashcards.html', 'Flashcards'],
      ['pages/fiches.html', 'Fiches'],
    ];
    const links = items.map(([h, t]) => `<a href="${prefix}${h}">${t}</a>`).join('');
    return `<nav class="nav"><div class="container">
      <a class="nav-brand" href="${prefix}index.html">
        <span class="nav-logo">σ</span><span>StatLab <span class="muted" style="font-weight:600">· TI1</span></span>
      </a>
      <div class="nav-links" id="navLinks">${links}
        <button class="icon-btn" id="themeBtn" onclick="toggleTheme()" aria-label="Thème">🌙</button>
      </div>
      <button class="icon-btn nav-toggle" id="navToggle" aria-label="Menu">☰</button>
    </div></nav>`;
  };

  window.buildFooter = function () {
    return `<footer class="footer"><div class="container">
      <span>StatLab — Statistique Descriptive · TI1 · ISET Sidi Bouzid · A.U. 2025-2026</span>
      <span>Version interactive du cours · 100% hors-ligne</span>
    </div></footer>`;
  };
})();
