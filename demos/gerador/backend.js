/* Servidor simulado do Gerador de E-mail: histórico de agendamentos e configuração de envio, guardados no navegador. */
(function () {
  var R = CTRand(5150), p2 = function (n) { return String(n).padStart(2, '0'); };
  var CDS = [[3, 'CT-NORTE', 'Belém - PA'], [5, 'CT-NE1', 'Fortaleza - CE'], [7, 'CT-NE2', 'Recife - PE'], [9, 'CT-NE3', 'Salvador - BA'], [11, 'CT-CO', 'Goiânia - GO'], [13, 'CT-SE1', 'Campinas - SP'], [15, 'CT-SE2', 'Belo Horizonte - MG'], [17, 'CT-SUL', 'Curitiba - PR']];
  var FORN = ['VELTRIX AUTOPECAS LTDA', 'FREIOTEC SISTEMAS DE FREIO LTDA', 'CAPFORTE CAPACETES INDUSTRIA LTDA', 'ALFAMOTO COMPONENTES LTDA', 'HORIZONTE BATERIAS LTDA', 'IMPERIAL FILTROS LTDA', 'KRONOS CORRENTES E COROAS LTDA', 'EXTREMA PNEUS LTDA', 'LUMINAR FAROIS LTDA'];
  var TRANSP = ['TRANSLOG RAPIDO LTDA', 'VIA NORTE CARGAS LTDA', 'EXPRESSO HORIZONTE LTDA', 'RODOSUL LOGISTICA LTDA'];
  var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var br = function (s) { var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : s; };
  var stamp = function (d) { return br(iso(d)) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  /* linha do histórico: [registrado, entrega, código, destino, cidade/UF, transportadora, fornecedor, NF, vol NF, total destino, tipo de data, origem, envio] */
  function seed() {
    var L = [], nf = 640100;
    for (var e = 0; e < 26; e++) {
      var reg = new Date(Date.now() - R.int(1, 40) * 864e5 - R.int(0, 9) * 36e5), ent = new Date(+reg + R.int(1, 6) * 864e5), c = R.pick(CDS), t = R.pick(TRANSP);
      var n = R.int(1, 4), vols = [], tot = 0; for (var k = 0; k < n; k++) { vols.push(R.int(2, 60)); tot += vols[k]; }
      var orig = R.pick(['Voucher', 'Formulário', 'Manual']), tipo = R.pick(['Solicitada', 'Solicitada', 'Disponível', 'Reagendamento']);
      for (k = 0; k < n; k++) L.push([stamp(reg), br(iso(ent)), c[0], c[1], c[2], t, R.pick(FORN), String(nf += R.int(3, 40)), orig === 'Voucher' ? '' : vols[k], tot, tipo, orig, 'seed' + e]);
    }
    return L;
  }
  var db = CTStore.get('gerador', null);
  if (!db || db.v !== 1) { db = { v: 1, hist: seed(), cfg: { ativo: false, hora: '18:00', pular: true, fds: true }, dest: {}, outros: [] }; CTStore.set('gerador', db); }
  var save = function () { CTStore.set('gerador', db); };
  var nrm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); };
  var toIso = function (b) { var m = String(b).match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };

  window.__GAS = {
    salvarHistorico: function (regs, id) {
      if (db.hist.some(function (r) { return r[12] === id; })) return { duplicado: true, gravados: 0 };
      var now = stamp(new Date());
      regs.forEach(function (r) { db.hist.push([now, br(r.entrega), r.cod, r.destino, r.cidadeUf, r.transportadora, r.fornecedor, r.nf, r.volNf, r.totalDestino, r.tipoData, r.origem, id]); });
      save(); return { gravados: regs.length, duplicado: false };
    },
    buscarHistorico: function (f) {
      var nfs = String(f.nf || '').split(/[\s,;]+/).filter(Boolean);
      var rows = db.hist.filter(function (r) {
        if (nfs.length && nfs.indexOf(String(r[7])) < 0) return false;
        if (f.dest && String(r[2]) !== String(f.dest)) return false;
        if (f.forn && nrm(r[6]).indexOf(nrm(f.forn)) < 0) return false;
        if (f.transp && nrm(r[5]).indexOf(nrm(f.transp)) < 0) return false;
        var e = toIso(r[1]); if (f.de && e < f.de) return false; if (f.ate && e > f.ate) return false;
        return true;
      }).sort(function (a, b) { return toIso(b[0]) + b[0].slice(11) < toIso(a[0]) + a[0].slice(11) ? -1 : 1; });
      return { rows: rows.slice(0, 2000), total: rows.length, limite: 2000 };
    },
    obterConfigEmail: function () { return { cfg: db.cfg, dest: db.dest, outros: db.outros, ultimoEnvio: '' }; },
    salvarConfigEmail: function (cfg, destinos, outros) {
      db.cfg = cfg; db.dest = {}; destinos.forEach(function (d) { if (d.para || d.cc) db.dest[d.cod] = { para: d.para, cc: d.cc }; }); db.outros = outros; save(); return { ok: true };
    },
    enviarResumoAgora: function () { throw new Error('na demonstração nenhum e-mail é enviado. A configuração foi salva no seu navegador.'); }
  };
})();
