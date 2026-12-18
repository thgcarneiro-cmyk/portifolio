/* Servidor simulado do controle de devoluções à Fábrica Matriz (Control Tower): NFs fictícias guardadas no navegador. */
(function () {
  var PASS = 'demo123', R = CTRand(777);
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var dia = function (off) { return CTDate.off(off, 9).slice(0, 10); };
  var EMIT = ['CT-NORTE BELEM', 'CT-NE1 FORTALEZA', 'CT-NE2 RECIFE', 'CT-NE3 SALVADOR', 'CT-CO GOIANIA', 'CT-SE1 CAMPINAS', 'CT-SE2 BELO HORIZONTE', 'CT-SUL CURITIBA'];
  var UF = ['15', '23', '26', '29', '52', '35', '31', '41'];
  var TRANSP = ['TRANSLOG RAPIDO LTDA', 'VIA NORTE CARGAS LTDA', 'EXPRESSO HORIZONTE LTDA', 'RODOSUL LOGISTICA LTDA'];
  function chave(uf, em, nf) { var s = uf + em.slice(2, 4) + em.slice(5, 7) + '99' + String(100000 + nf % 900000).padStart(12, '0') + '55001' + String(nf).padStart(9, '0') + '1' + String(nf * 7 % 100000000).padStart(8, '0'); s = s.slice(0, 43); var w = 2, t = 0; for (var i = 42; i >= 0; i--) { t += (+s[i]) * w; w = w === 9 ? 2 : w + 1; } var d = 11 - t % 11; return s + (d > 9 ? 0 : d); }
  function nfRow(ei, off, nf, o) {
    var em = dia(-off), r = { chave: chave(UF[ei], em, nf), nf: String(nf), emitente: EMIT[ei], valor: Math.round(R.int(800, 48000) * 100) / 100 + R.int(0, 99) / 100, emissao: em, ingresso: '', romaneio: '', romaneioViaDacte: false, dactes: [], dacte: '', transportador: '', statusColeta: '', chamado: '', manifestacao: '', obs: '', editadoPor: '', editadoEm: '', peso: R.int(15, 900) + ',' + R.int(0, 9), volume: R.int(1, 40), ausente: false };
    return Object.assign(r, o || {});
  }
  function coleta(r, offCol, viaDacte) {
    var t = R.pick(TRANSP), d = CTDate.off(-offCol, R.int(8, 17), R.int(0, 59));
    r.dactes = [{ data: d.slice(0, 10), numero: String(R.int(10000, 99999)), transportador: t }]; r.dacte = r.dactes[0].numero; r.transportador = t;
    if (viaDacte) { r.romaneio = d.slice(0, 10) + 'T00:00'; r.romaneioViaDacte = true; } else r.romaneio = d;
    return r;
  }
  function build() {
    var L = [], nf = 30100;
    for (var i = 0; i < 74; i++) {
      var ei = i % 8, off = R.int(3, 150), r = nfRow(ei, off, nf += R.int(3, 40));
      if (off > 25 && R.chance(.72)) { coleta(r, off - R.int(2, 6)); r.ingresso = dia(-(off - R.int(8, 22))); r.statusColeta = 'Coletada'; }
      else if (off > 6 && R.chance(.5)) { coleta(r, off - R.int(1, 4), R.chance(.25)); r.statusColeta = 'Coletada'; }
      else r.statusColeta = R.pick(['', '', 'Não Coletada', 'Não Confirmado']);
      L.push(r);
    }
    /* histórias plantadas */
    var pend = L.filter(function (r) { return !r.ingresso; });
    var a = pend[0]; a.emissao = dia(-14); coleta(a, 10, true); a.statusColeta = 'Não Confirmado'; a.obs = 'CD informou que não houve coleta, mas existe CT-e emitido.';
    var b = pend[1]; b.emissao = dia(-78); b.statusColeta = 'Manifestação'; b.manifestacao = '58213'; b.chamado = '57990'; b.obs = 'Mercadoria extraviada no trajeto.';
    var c = pend[2]; c.emissao = dia(-66); c.statusColeta = 'Não Coletada'; c.chamado = '58004';
    var d = pend[3]; d.ausente = true; d.statusColeta = 'Não transita'; d.obs = 'NF cancelada pelo emitente.';
    L.forEach(function (r) { if (r.statusColeta && !r.editadoPor && !r.ingresso) { r.editadoPor = 'Ana Souza'; r.editadoEm = CTDate.off(-R.int(1, 9), 10); } });
    return { v: 1, linhas: L, comunicados: { 'CT-NE3 SALVADOR': { por: 'Ana Souza', data: dia(-6) } }, atualizacao: CTDate.off(0, 7, 40) + ':00', arquivo: 'relatorio_devolucoes_cpl.csv', nf: nf };
  }
  var db = CTStore.get('devolucoes', null);
  if (!db || db.v !== 1) { db = build(); CTStore.set('devolucoes', db); }
  var save = function () { CTStore.set('devolucoes', db); };
  var auth = function (s) { if (s !== PASS) throw new Error('Senha incorreta. Na demonstração a senha é ' + PASS + '.'); };
  function dados() { return JSON.parse(JSON.stringify({ linhas: db.linhas, config: { prazoAtencao: 30, prazoAtraso: 60, diasDesatualizado: 2, anoPadrao: CTDate.today().slice(0, 4) }, statusColeta: ['Coletada', 'Não Confirmado', 'Não Coletada', 'Manifestação', 'Não transita'], hoje: CTDate.today(), atualizacao: db.atualizacao, arquivo: db.arquivo, senhaDefinida: true, comunicados: db.comunicados, comunicadores: ['Ana Souza', 'Bruno Lima'] })); }

  window.__GAS = {
    getDados: function () { return dados(); },
    validarSenha: function (s) { return s === PASS; },
    salvarEdicao: function (ch, campo, valor, senha) {
      auth(senha); if (['statusColeta', 'chamado', 'manifestacao', 'obs'].indexOf(campo) < 0) throw new Error('Campo não editável.');
      var r = db.linhas.find(function (x) { return x.chave === ch; }); if (!r) throw new Error('NF não encontrada.');
      r[campo] = valor; r.editadoPor = 'Visitante da demo'; r.editadoEm = CTDate.iso(new Date()); save();
      return { valor: valor, editadoPor: r.editadoPor, editadoEm: r.editadoEm };
    },
    salvarComunicado: function (emit, por, data, senha) { auth(senha); db.comunicados[emit] = { por: por, data: data }; save(); return { emitente: emit, por: por, data: data }; },
    /* Simula a chegada do relatório do dia seguinte: algumas pendentes ingressam, outras ganham CT-e, e chegam NFs novas. */
    importarCsv: function (texto, senha, nome) {
      auth(senha);
      var linhasCsv = String(texto || '').split(/\r?\n/).filter(function (l) { return l.trim(); }).length - 1;
      var pend = db.linhas.filter(function (r) { return !r.ingresso && !r.ausente && (r.statusColeta === 'Coletada' || !r.statusColeta); }), atual = 0, novas = 0;
      pend.slice(0, 4).forEach(function (r) { if (!r.dactes.length) coleta(r, 2); r.ingresso = dia(0); atual++; });
      pend.slice(4, 7).forEach(function (r) { if (!r.dactes.length) { coleta(r, 1); atual++; } });
      for (var i = 0; i < 3; i++) { db.linhas.push(nfRow(R.int(0, 7), R.int(0, 2), db.nf += R.int(3, 40))); novas++; }
      var volt = 0; db.linhas.forEach(function (r) { if (r.ausente) { r.ausente = false; volt++; } });
      db.atualizacao = CTDate.iso(new Date()) + ':00'; db.arquivo = nome; save();
      return { dados: dados(), resumo: { nfsCsv: db.linhas.length, linhasCsv: Math.max(linhasCsv, db.linhas.length), novas: novas, atualizadas: atual, ausentes: 0, voltaram: volt, foraDoAno: 0, removidas: 0, invalidas: 0, anoMinimo: '', totalBase: db.linhas.length } };
    }
  };
  /* Relatório de exemplo (CSV) para o botão da tela de importação */
  window.csvExemplo = function () {
    var h = 'Emitente;NF;Chave;Emissao;Valor\n';
    return h + db.linhas.map(function (r) { return [r.emitente, r.nf, r.chave, r.emissao, String(r.valor).replace('.', ',')].join(';'); }).join('\n');
  };
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#btnCsvEx')) return;
    e.preventDefault();
    var inp = document.getElementById('inpArq'), dt = new DataTransfer();
    dt.items.add(new File([window.csvExemplo()], 'relatorio_exemplo_' + CTDate.today() + '.csv', { type: 'text/csv' }));
    inp.files = dt.files; inp.dispatchEvent(new Event('change'));
  });
})();
