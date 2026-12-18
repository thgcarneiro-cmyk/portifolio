/* Simula google.script.run para os painéis rodarem fora do Apps Script.
   Cada demo registra suas funções em window.__GAS = { nomeDaFuncao(...args){ return valor } }.
   O encadeamento withSuccessHandler / withFailureHandler funciona como no original. */
(function () {
  var LAT = 80; /* latência simulada (ms) */
  function runner(ok, fail) {
    var r = {
      withSuccessHandler: function (f) { return runner(f, fail); },
      withFailureHandler: function (f) { return runner(ok, f); },
      withUserObject: function () { return r; }
    };
    return new Proxy(r, {
      get: function (t, name) {
        if (name in t) return t[name];
        return function () {
          var args = Array.prototype.slice.call(arguments);
          setTimeout(function () {
            try {
              var fn = (window.__GAS || {})[name];
              if (!fn) throw new Error('Função não disponível na demo: ' + name);
              var res = fn.apply(null, args);
              /* o servidor real devolve cópias: evita que a tela altere o "banco" sem salvar */
              if (ok) ok(res === undefined ? res : JSON.parse(JSON.stringify(res)));
            } catch (e) { if (fail) fail(e); else console.error(e); }
          }, LAT);
        };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
  /* armazenamento persistente da demo (por navegador) */
  window.CTStore = {
    get: function (k, def) { try { var v = localStorage.getItem('ctDemo:' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set: function (k, v) { try { localStorage.setItem('ctDemo:' + k, JSON.stringify(v)); } catch (e) {} },
    reset: function () { try { Object.keys(localStorage).filter(function (k) { return k.indexOf('ctDemo:') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} }
  };
})();
