/* flashcards.js — cartes recto/verso issues du cours (définitions, formules, méthodes). */
window.FLASHCARDS = [
  // Ch1
  { ch:'ch1', cat:'Définition', f:'Population $\\Omega$', b:"Ensemble sur lequel porte l'étude. $\\text{Card}(\\Omega)=N$." },
  { ch:'ch1', cat:'Définition', f:'Individu $\\omega$', b:'Tout élément de la population $\\Omega$.' },
  { ch:'ch1', cat:'Définition', f:'Variable statistique $X$', b:'Application $X:\\Omega\\to C$. La « question » posée à chaque individu.' },
  { ch:'ch1', cat:'Définition', f:'Modalité', b:'Les valeurs possibles de la variable (réponses possibles).' },
  { ch:'ch1', cat:'Méthode', f:'Qualitatif vs quantitatif', b:'Mots → qualitatif (nominal/ordinal). Nombres exploitables → quantitatif (discret/continu).' },
  { ch:'ch1', cat:'Méthode', f:'Discret vs continu', b:'Valeurs isolées comptées → discret. Intervalles / continuum → continu.' },
  // Ch2
  { ch:'ch2', cat:'Formule', f:'Fréquence partielle', b:'$f_i = \\dfrac{n_i}{N}$, avec $\\sum f_i = 1$.' },
  { ch:'ch2', cat:'Formule', f:'Effectif cumulé', b:'$N_i = n_1+\\dots+n_i$ (nombre d\'individus $\\le x_i$).' },
  { ch:'ch2', cat:'Formule', f:'Moyenne', b:'$\\bar{x}=\\dfrac1N\\sum n_i x_i = \\sum f_i x_i$.' },
  { ch:'ch2', cat:'Formule', f:'Variance', b:'$\\text{Var}(X)=\\sum f_i x_i^2 - \\bar{x}^2$. (Ne pas oublier $-\\bar{x}^2$ !)' },
  { ch:'ch2', cat:'Formule', f:'Écart-type', b:'$\\sigma_X=\\sqrt{\\text{Var}(X)}$.' },
  { ch:'ch2', cat:'Définition', f:'Mode $M_0$', b:'Valeur de plus grand effectif partiel.' },
  { ch:'ch2', cat:'Définition', f:'Médiane $M_e$', b:'$F_X(M_e^-)<0{,}5\\le F_X(M_e^+)$. Partage la série en deux.' },
  { ch:'ch2', cat:'Méthode', f:'Médiane données brutes', b:'$N$ impair → rang $\\frac{N+1}2$. $N$ pair → moyenne des rangs $\\frac N2$ et $\\frac N2+1$.' },
  { ch:'ch2', cat:'Définition', f:'Fonction de répartition', b:'$F_X(x)$ = % des individus dont la valeur $\\le x$. Courbe en escalier.' },
  // Ch3
  { ch:'ch3', cat:'Formule', f:'Centre de classe', b:'$c_k = \\dfrac{L_k+L_{k+1}}2$.' },
  { ch:'ch3', cat:'Formule', f:'Amplitude', b:'$a_i = L_{k+1}-L_k = \\dfrac{e}{k}$.' },
  { ch:'ch3', cat:'Formule', f:'Sturge', b:'$k = 1 + 3{,}3\\,\\log_{10}(N)$.' },
  { ch:'ch3', cat:'Formule', f:'Yule', b:'$k = 2{,}5\\,\\sqrt[4]{N}$.' },
  { ch:'ch3', cat:'Formule', f:'Mode (continu)', b:'$M_0=L_i+\\dfrac{\\Delta_1}{\\Delta_1+\\Delta_2}a_i$, $\\Delta_1=n_0-n_1$, $\\Delta_2=n_0-n_2$.' },
  { ch:'ch3', cat:'Formule', f:'Médiane (continu)', b:'$M_e=L_i+\\dfrac{0{,}5-F(L_i)}{F(L_{i+1})-F(L_i)}\\,a_i$ (interpolation).' },
  { ch:'ch3', cat:'Formule', f:'Moyenne (continu)', b:'$\\bar{x}=\\sum f_i c_i$ (avec les centres).' },
  // Ch4
  { ch:'ch4', cat:'Formule', f:'Covariance', b:'$\\text{Cov}(X,Y)=\\overline{XY}-\\bar{x}\\bar{y}=\\frac1N\\sum\\sum n_{ij}c_i c_j-\\bar x\\bar y$.' },
  { ch:'ch4', cat:'Formule', f:'Corrélation', b:'$\\rho_{XY}=\\dfrac{\\text{Cov}(X,Y)}{\\sigma(X)\\sigma(Y)}$, $|\\rho|\\le1$.' },
  { ch:'ch4', cat:'Formule', f:'Droite de régression', b:'$Y=aX+b$ avec $a=\\dfrac{\\text{Cov}(X,Y)}{\\text{Var}(X)}$, $b=\\bar{y}-a\\bar{x}$.' },
  { ch:'ch4', cat:'Méthode', f:'Accepter la régression ?', b:'$|\\rho|\\ge0{,}7$ → acceptée. $<0{,}7$ → refusée.' },
  { ch:'ch4', cat:'Définition', f:'Loi marginale', b:'$n_{i\\cdot}$ = somme d\'une ligne, $n_{\\cdot j}$ = somme d\'une colonne du tableau de contingence.' },
  { ch:'ch4', cat:'Définition', f:'Nuage de points', b:'Chaque couple $(x_i,y_j)$ tracé comme un point (diagramme de dispersion).' },
];
