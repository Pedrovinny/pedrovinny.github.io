// Botões "Copiar código" e troca de tema claro/escuro
(function () {
  document.querySelectorAll('[data-copiar]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.closest('.cod').querySelector('code').innerText;
      var feito = function () {
        var span = btn.querySelector('span');
        var antes = span.textContent;
        btn.classList.add('ok');
        span.textContent = 'Copiado!';
        setTimeout(function () { btn.classList.remove('ok'); span.textContent = antes; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(feito, function () { copiaVelha(code); feito(); });
      } else { copiaVelha(code); feito(); }
    });
  });
  function copiaVelha(txt) {
    var t = document.createElement('textarea');
    t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t);
  }

  var botao = document.querySelector('[data-tema]');
  if (botao) {
    botao.addEventListener('click', function () {
      var raiz = document.documentElement;
      var escuroAgora = raiz.dataset.theme ? raiz.dataset.theme === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
      raiz.dataset.theme = escuroAgora ? 'light' : 'dark';
      try { localStorage.setItem('tema', raiz.dataset.theme); } catch (e) {}
    });
  }
})();
