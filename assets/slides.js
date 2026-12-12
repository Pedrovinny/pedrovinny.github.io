// Visualizador de slides: teclado, toque, partes que aparecem por clique, visão geral e tela cheia.
(function () {
  var deck = document.getElementById('v-deck');
  var palco = document.getElementById('v-palco');
  var slides = Array.prototype.slice.call(deck.children).filter(function (el) { return el.tagName === 'SECTION'; });
  var total = slides.length;
  var dados = window.DECK || { secoes: [], titulos: [] };
  var capa = /[?&]capa\b/.test(location.search);
  var atual = 0, passo = 0;

  if (capa) document.body.classList.add('v-capa');

  function partes(i) { return slides[i].querySelectorAll('.fragment'); }

  function ajustar() {
    var w = palco.clientWidth, h = palco.clientHeight;
    var m = capa ? 0 : (w < 700 ? 8 : 28);
    var s = Math.min((w - m * 2) / 1920, (h - m * 2) / 1080);
    deck.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }

  function secaoDe(i) {
    var nome = '';
    dados.secoes.forEach(function (s) { if (s.n - 1 <= i) nome = s.nome; });
    return nome;
  }

  function mostrar(i, p, semHash) {
    atual = Math.max(0, Math.min(total - 1, i));
    var f = partes(atual);
    passo = p === 'tudo' ? f.length : Math.max(0, Math.min(f.length, p || 0));
    slides.forEach(function (s, k) { s.classList.toggle('v-atual', k === atual); });
    Array.prototype.forEach.call(f, function (el, k) { el.classList.toggle('visible', k < passo); });
    if (capa) return;
    document.getElementById('v-cont').textContent = (atual + 1) + ' / ' + total;
    document.getElementById('v-prog').style.width = ((atual + 1) / total * 100) + '%';
    document.getElementById('v-sec').textContent = secaoDe(atual);
    document.getElementById('v-ant').disabled = atual === 0 && passo === 0;
    document.getElementById('v-prox').disabled = atual === total - 1 && passo >= f.length;
    if (!semHash) history.replaceState(null, '', '#/' + (atual + 1));
  }

  function proximo() {
    if (passo < partes(atual).length) mostrar(atual, passo + 1);
    else if (atual < total - 1) mostrar(atual + 1, 0);
  }
  function anterior() {
    if (passo > 0) mostrar(atual, passo - 1);
    else if (atual > 0) mostrar(atual - 1, 'tudo');
  }

  function lerHash() {
    var m = location.hash.match(/^#\/(\d+)/);
    return m ? parseInt(m[1], 10) - 1 : 0;
  }

  window.addEventListener('resize', ajustar);
  ajustar();
  mostrar(capa ? 0 : lerHash(), 0, true);
  if (capa) return;

  window.addEventListener('hashchange', function () { var i = lerHash(); if (i !== atual) mostrar(i, 0, true); });
  document.getElementById('v-prox').addEventListener('click', proximo);
  document.getElementById('v-ant').addEventListener('click', anterior);

  // clique no slide: terço da esquerda volta, o resto avança (sem atrapalhar quem seleciona texto)
  palco.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    var sel = window.getSelection && String(window.getSelection());
    if (sel) return;
    var r = palco.getBoundingClientRect();
    if (e.clientX - r.left < r.width / 3) anterior(); else proximo();
  });

  // deslizar no celular
  var x0 = null, y0 = null;
  palco.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  palco.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); if (dx < 0) proximo(); else anterior(); }
    x0 = null;
  });

  // tela cheia
  function telaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  }
  document.getElementById('v-tela').addEventListener('click', telaCheia);
  document.addEventListener('fullscreenchange', function () { setTimeout(ajustar, 50); });

  // visão geral
  var grade = document.getElementById('v-grade');
  var lista = document.getElementById('v-grade-lista');
  var montada = false;
  function montarGrade() {
    var inicio = {};
    dados.secoes.forEach(function (s) { inicio[s.n - 1] = s.nome; });
    slides.forEach(function (s, i) {
      if (inicio[i]) {
        var h = document.createElement('p');
        h.className = 'v-grade-sec'; h.textContent = inicio[i];
        lista.appendChild(h);
      }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'v-mini';
      b.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (dados.titulos[i] || ''));
      var dentro = document.createElement('div');
      dentro.className = 'v-mini-in';
      dentro.innerHTML = s.outerHTML
        .replace(/<svg aria-label="Textura de papel"[\s\S]*?<\/svg>/, '')
        .replace(/ id="([^"]+)"/g, ' id="$1-mini"')
        .replace(/url\(#([^)]+)\)/g, 'url(#$1-mini)');
      var sec = dentro.firstElementChild;
      if (sec) { sec.classList.remove('v-atual'); sec.querySelectorAll('.fragment').forEach(function (f) { f.classList.add('visible'); }); }
      var n = document.createElement('b'); n.textContent = i + 1;
      b.appendChild(dentro); b.appendChild(n);
      b.addEventListener('click', function () { fecharGrade(); mostrar(i, 0); });
      lista.appendChild(b);
    });
    montada = true;
  }
  function escalarMinis() {
    lista.querySelectorAll('.v-mini').forEach(function (b) {
      b.firstElementChild.style.transform = 'scale(' + (b.clientWidth / 1920) + ')';
    });
  }
  function abrirGrade() {
    if (!montada) montarGrade();
    grade.hidden = false;
    escalarMinis();
    lista.querySelectorAll('.v-mini').forEach(function (b, i) { b.classList.toggle('v-atual', i === atual); });
    var a = lista.querySelectorAll('.v-mini')[atual];
    if (a) { a.scrollIntoView({ block: 'center' }); a.focus(); }
  }
  function fecharGrade() { grade.hidden = true; }
  document.getElementById('v-ver-grade').addEventListener('click', abrirGrade);
  document.getElementById('v-fecha-grade').addEventListener('click', fecharGrade);
  window.addEventListener('resize', function () { if (!grade.hidden) escalarMinis(); });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!grade.hidden) { if (e.key === 'Escape' || e.key === 'g' || e.key === 'G') { fecharGrade(); e.preventDefault(); } return; }
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
        if (e.target.closest && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
        proximo(); e.preventDefault(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        anterior(); e.preventDefault(); break;
      case 'Home': mostrar(0, 0); e.preventDefault(); break;
      case 'End': mostrar(total - 1, 'tudo'); e.preventDefault(); break;
      case 'f': case 'F': telaCheia(); break;
      case 'g': case 'G': abrirGrade(); break;
    }
  });
})();
