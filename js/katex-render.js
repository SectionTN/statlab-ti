/* katex-render.js — auto-rendu des formules ($...$ et $$...$$) après chargement. */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof renderMathInElement === 'function') {
    renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
      strict: false,
    });
  }
});

/* Rend une formule à la demande (utilisé par le Lab pour résultats dynamiques). */
window.tex = function (expr, display) {
  if (typeof katex === 'undefined') return expr;
  try { return katex.renderToString(expr, { displayMode: !!display, throwOnError: false }); }
  catch (e) { return expr; }
};
