/* Servidor simulado do Dashboard de Agendamento (Control Tower).
   Monta o "relatório de agendamentos" com ~1.200 notas fictícias, datas relativas a hoje, histórico de reagendamentos e check-in. */
(function () {
  var PASS = 'demo123', R = CTRand(31337);
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var D = function (off) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; };
  var br = function (d) { return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); };
  var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var util = function (off) { var d = D(off); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + (off >= 0 ? 1 : -1)); return d; };
  function dv(b, pesos) { var s = 0; for (var i = 0; i < b.length; i++) s += (+b[i]) * pesos[i]; var r = s % 11; return r < 2 ? 0 : 11 - r; }
  function cnpj(pref, n) { var b = pref + String(100000 + (n * 7919) % 900000).slice(0, 6) + '0001'; var d1 = dv(b, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); return b + d1 + dv(b + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); }
  /* CDs fictícios (mesmos códigos e cidades dos outros painéis) */
  var CDL = [[1, 'CT-FÁBRICA MATRIZ', '', '', '', ''], [3, 'CT-NORTE', 'Belém', 'PA', -1.4558, -48.4902], [5, 'CT-NE1', 'Fortaleza', 'CE', -3.7319, -38.5267], [7, 'CT-NE2', 'Recife', 'PE', -8.0476, -34.877], [9, 'CT-NE3', 'Salvador', 'BA', -12.9777, -38.5016], [11, 'CT-CO', 'Goiânia', 'GO', -16.6869, -49.2648], [13, 'CT-SE1', 'Campinas', 'SP', -22.9099, -47.0626], [15, 'CT-SE2', 'Belo Horizonte', 'MG', -19.9167, -43.9345], [17, 'CT-SUL', 'Curitiba', 'PR', -25.4284, -49.2733]];
  window.CT_CDS = CDL.map(function (c, i) { return { cod: c[0], nome: c[1], cnpj: cnpj('97', i + 1), cidade: c[2], uf: c[3], lat: c[4], lon: c[5], equiv: '', ativo: true }; });
  var PESO = [0, 3, 5, 4, 6, 3, 6, 4, 4];
  var FORN = ['VELTRIX AUTOPECAS LTDA', 'FREIOTEC SISTEMAS DE FREIO LTDA', 'CAPFORTE CAPACETES INDUSTRIA LTDA', 'ALFAMOTO COMPONENTES LTDA', 'HORIZONTE BATERIAS LTDA', 'IMPERIAL FILTROS LTDA', 'KRONOS CORRENTES E COROAS LTDA', 'EXTREMA PNEUS LTDA', 'LUMINAR FAROIS LTDA', 'OMEGA SUSPENSOES LTDA', 'BRASITEC LUBRIFICANTES LTDA', 'ROTAMAX RODAS E ARO LTDA', 'ARCOMETAL INDUSTRIA E COMERCIO LTDA', 'DELTAFIX PARAFUSOS E FIXADORES LTDA', 'GIROMAR TRANSMISSOES LTDA', 'NORTEC ESCAPAMENTOS LTDA', 'PISTAO NOVO MOTORES LTDA', 'SINTESE ADITIVOS LTDA'];
  var TRANSP = ['TRANSLOG RAPIDO LTDA', 'VIA NORTE CARGAS LTDA', 'EXPRESSO HORIZONTE LTDA', 'RODOSUL LOGISTICA LTDA', 'ATLANTICO TRANSPORTES LTDA', 'CARGAS SERTAO LTDA', 'MERIDIANO EXPRESS LTDA', 'PLANALTO CARGAS LTDA'];
  var FDOC = FORN.map(function (f, i) { return cnpj('96', i + 11); }), TDOC = TRANSP.map(function (t, i) { return cnpj('95', i + 31); }), CPL_DOC = cnpj('97', 1);
  var cdPick = function () { var t = 0, x = R.next() * 35; for (var i = 1; i < CDL.length; i++) { t += PESO[i]; if (x < t) return i; } return 8; };
  function chave(uf, d, doc, nf) { var s = uf + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + doc + '55001' + String(nf).padStart(9, '0') + '1' + String(nf * 37 % 1e8).padStart(8, '0'); s = s.slice(0, 43); var w = 2, t = 0; for (var i = 42; i >= 0; i--) { t += (+s[i]) * w; w = w === 9 ? 2 : w + 1; } var k = 11 - t % 11; return s + (k > 9 ? 0 : k); }

  function gerar() {
    var H = ['Destinatário', 'Doc Destinatário', 'Cidade do Destinatário', 'Número', 'Dt Emissão', 'Ag Entrega', 'Chave NF-e', 'Embarcador', 'CNPJ Embarcador', 'Transportador', 'CNPJ Transport', 'Volume', 'Total SKU', 'Quantidade Produtos', 'Dt Agendamento Entrega', 'Número Voucher', 'Doca', 'Status NF'];
    var rows = [H], log = [], ck = [], nf = 500100, voucher = 73000;
    function q(off, h) { var d = D(off); d.setHours(h || 8, R.int(0, 59)); return iso(d) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
    /* grupos de notas: cada grupo é uma entrega (mesmo fornecedor, transportadora, CD e voucher) */
    for (var g = 0; g < 330; g++) {
      var ci = cdPick(), cd = window.CT_CDS[ci], cpl = R.chance(.07), fi = R.int(0, FORN.length - 1), ti = R.int(0, TRANSP.length - 1);
      var forn = cpl ? 'FÁBRICA MATRIZ CONTROL TOWER - DEVOLUCAO' : FORN[fi], fdoc = cpl ? CPL_DOC : FDOC[fi];
      var off = R.int(-40, 12), dAg = null, ag = 'Pendente', v = '', tipo = R.next();
      if (tipo < .1) { off = R.int(-30, -3); }                                /* sem agenda */
      else { dAg = util(off); v = String(voucher += R.int(1, 7)); if (dAg < D(0)) ag = R.chance(.88) ? 'Finalizado' : 'Pendente'; }
      if (tipo >= .1 && tipo < .13 && dAg && dAg < D(0)) { ag = 'Finalizado - Sem agenda'; }
      if (!dAg && R.chance(.4)) ag = 'Finalizado - Sem agenda';
      var emis = D((dAg ? Math.min(off, 0) : off) - R.int(2, 12)), n = R.int(1, 6);
      for (var k = 0; k < n; k++) {
        var num = nf += R.int(1, 15), ch = chave(cd.uf ? '29' : '23', emis, fdoc, num);
        rows.push([cd.nome + ' ' + (cd.cidade || 'FÁBRICA MATRIZ').toUpperCase(), cd.cnpj, (cd.cidade || 'Caucaia').toUpperCase() + ' (' + (cd.uf || 'CE') + ')', String(num), br(emis), ag, ch, forn, fdoc, TRANSP[ti], TDOC[ti], String(R.int(1, 60)), String(R.int(1, 40)), String(R.int(10, 900)), dAg ? br(dAg) : '', v, dAg ? 'DOCA ' + R.int(1, 8) : '', 'Autorizada']);
        /* histórico: nova agenda, reagendamentos, trocas de voucher, "não recebida no evento" */
        if (dAg) {
          log.push([q(Math.min(off, 0) - R.int(3, 8)), ch, 'Novo agendamento', '', br(dAg), '', v]);
          if (g % 9 === 2) { var ant = util(off - R.int(2, 6)); log.push([q(Math.min(off, 0) - 2), ch, 'Reagendamento', br(ant), br(dAg), v, v]); }
          if (g % 23 === 5) { var ant2 = util(off - 3); log.push([q(off - 3 + 0, 18), ch, 'Agenda cancelada', br(ant2), '', v, '']); }
          if (g % 31 === 7) log.push([q(Math.min(off, 0) - 1), ch, 'Troca de voucher', br(dAg), br(dAg), String(+v - 40), v]);
        }
        /* check-in importado do relatório de documentos pendentes */
        if (ag === 'Pendente' && dAg && dAg < D(0) && R.chance(.5)) ck.push([ch, iso(D(0)) + ' 07:40', 'SIM', R.pick(['Pendente', 'Ingressada', 'Conferencia']), '']);
        else if (ag === 'Pendente' && dAg && dAg < D(0)) ck.push([ch, iso(D(0)) + ' 07:40', 'NÃO', 'Pendente', '']);
      }
    }
    return { rows: rows, log: log, checkin: ck };
  }
  var BASE = gerar();
  var st = CTStore.get('agendamento', null);
  if (!st || st.v !== 1) { st = { v: 1, cds: null, forn: [], notas: [], aviso: ['08:10', '12:30'], ver: 1 }; CTStore.set('agendamento', st); }
  var save = function () { st.ver++; CTStore.set('agendamento', st); };
  var ok = function (s) { return s === PASS; };
  var nok = { ok: false, erro: 'Senha incorreta. Na demonstração a senha é ' + PASS + '.' };
  var agora = function () { var d = new Date(); return iso(d) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };

  window.__GAS = {
    getDados: function () { return { versao: st.ver, rows: BASE.rows, atualizadoEm: agora(), origem: 'robo', log: BASE.log, cds: st.cds || window.CT_CDS, checkin: BASE.checkin, fornecedores: st.forn, notas: st.notas, avisoManual: st.aviso }; },
    getVersao: function () { return { versao: st.ver, comunicados: [] }; },
    verificarSenha: function (s) { return ok(s) ? { ok: true } : nok; },
    salvarAvisoManual: function (s, l) { if (!ok(s)) return nok; st.aviso = l; save(); return { ok: true }; },
    salvarFornecedor: function (s, nome, ativo) { if (!ok(s)) return nok; st.forn = st.forn.filter(function (x) { return x[0] !== nome; }); st.forn.push([nome, ativo ? 'SIM' : 'NÃO']); save(); return { ok: true }; },
    salvarNota: function (s, n) { if (!ok(s)) return nok; st.notas = st.notas.filter(function (x) { return x[0] !== n.chave; }); if (n.modo !== 'AUTOMÁTICO' || n.obs) st.notas.push([n.chave, n.nf, n.forn, n.obs, n.modo]); save(); return { ok: true }; },
    salvarCds: function (s, l) { if (!ok(s)) return nok; st.cds = l; save(); return { ok: true }; },
    importarXlsx: function (s, rows, quando, nome) { if (!ok(s)) return { ok: false, erro: nok.erro }; BASE.rows = rows; save(); return { ok: true, reagendamentos: 0 }; },
    importarCheckin: function (s, linhas) { if (!ok(s)) return nok; return { ok: true, n: (linhas || []).length }; },
    enviarTesteInconsistencias: function () { return { ok: false, erro: 'Na demonstração nenhum e-mail é enviado.' }; }
  };
})();
