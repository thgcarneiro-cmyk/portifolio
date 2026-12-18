/* Servidor simulado da Auditoria de Cargas de Recebimento (Control Tower).
   Gera os 3 relatórios CSV (Pontualidade, Documentos Pendentes e Processos) com dados fictícios e datas relativas a hoje. */
(function () {
  var PASS = 'demo123', R = CTRand(9090);
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var fmt = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':00'; };
  var agoH = function (h) { return new Date(Date.now() - h * 36e5); };
  var bizBack = function (h) { var d = new Date(), left = h * 36e5; while (left > 0) { var step = Math.min(left, 36e5); d = new Date(d - 36e5); var w = d.getDay(); if (w !== 0 && w !== 6) left -= step; } return d; };
  var EMPS = ['001 CT-FÁBRICA MATRIZ', '003 CT-NORTE', '005 CT-NE1', '007 CT-NE2', '009 CT-NE3', '011 CT-CO', '013 CT-SE1', '015 CT-SE2', '017 CT-SUL'];
  var PESO = [0, 2, 4, 3, 5, 3, 5, 4, 3];
  var FORN = ['VELTRIX AUTOPECAS LTDA', 'FREIOTEC SISTEMAS DE FREIO LTDA', 'CAPFORTE CAPACETES INDUSTRIA LTDA', 'ALFAMOTO COMPONENTES LTDA', 'HORIZONTE BATERIAS LTDA', 'IMPERIAL FILTROS LTDA', 'KRONOS CORRENTES E COROAS LTDA', 'EXTREMA PNEUS LTDA', 'LUMINAR FAROIS LTDA', 'OMEGA SUSPENSOES LTDA', 'BRASITEC LUBRIFICANTES LTDA', 'ROTAMAX RODAS E ARO LTDA'];
  var empPick = function () { var t = 0, x = R.next() * 32; for (var i = 1; i < EMPS.length; i++) { t += PESO[i]; if (x < t) return EMPS[i]; } return EMPS[8]; };
  function chave(nf) { var s = '29' + '2611' + '98' + String(100000 + nf % 900000).padStart(12, '0') + '55001' + String(nf).padStart(9, '0') + '1' + String(nf * 13 % 1e8).padStart(8, '0'); s = s.slice(0, 43); var w = 2, t = 0; for (var i = 42; i >= 0; i--) { t += (+s[i]) * w; w = w === 9 ? 2 : w + 1; } var d = 11 - t % 11; return s + (d > 9 ? 0 : d); }

  function gerar() {
    var A = [['EMPRESA', 'CARGA', 'STATUS CARGA', 'SKU', 'NF', 'EMISSAO NF', 'TIPO', 'FORNECEDOR', 'GERACAO DA CARGA', 'LIBERACAO', 'CHAMADO', 'DIV', 'PRAZO LIBERACAO', 'TEMPO DECORRIDO']];
    var carga = 880200, nf = 210400, ch = 61000, notas = [];
    function linha(o) {
      var forn = o.forn || R.pick(FORN), ger = o.ger, emis = o.emis || new Date(ger - R.int(2, 9) * 864e5);
      var n = String(nf += R.int(1, 30)); notas.push({ emp: o.emp, nf: n });
      A.push([o.emp, String(carga += R.int(1, 9)), o.status, String(R.int(3, 180)), n, fmt(emis), o.tipo || 'COMPRA', forn, fmt(ger), o.lib ? fmt(o.lib) : '', o.chamado || '', o.chamado ? R.pick(['FALTA', 'SOBRA', 'AVARIA', 'INVERSAO']) : '', '', '']);
    }
    /* cargas já liberadas (pontualidade dos últimos dias) */
    for (var i = 0; i < 170; i++) {
      var ger = agoH(R.int(30, 24 * 20)), lento = R.chance(.16), lib = new Date(+ger + (lento ? R.int(52, 110) : R.int(3, 44)) * 36e5);
      if (lib > new Date()) lib = new Date(Date.now() - 36e5);
      linha({ emp: empPick(), status: 'LIBERADA', ger: ger, lib: lib, tipo: R.chance(.12) ? 'TRANSFERENCIA' : 'COMPRA', chamado: R.chance(.07) ? String(ch += R.int(5, 40)) : '' });
    }
    /* cargas em aberto: no prazo, em risco e fora do prazo */
    for (var j = 0; j < 62; j++) {
      var faixa = j < 30 ? R.int(1, 20) : j < 44 ? R.int(25, 46) : R.int(50, 130);
      linha({ emp: empPick(), status: R.pick(['GERADA', 'EM CONFERENCIA', 'CONFERIDA']), ger: bizBack(faixa), tipo: R.chance(.1) ? 'TRANSFERENCIA' : 'COMPRA', chamado: j % 9 === 4 ? String(ch += R.int(5, 40)) : '' });
    }
    /* devoluções da Fábrica Matriz (prazo de 30 dias) e notas com risco fiscal */
    [[25, 1], [33, 1], [27, 2]].forEach(function (x) { linha({ emp: EMPS[x[1] === 1 ? 4 : 2], status: 'GERADA', ger: bizBack(10), emis: new Date(Date.now() - x[0] * 864e5), forn: 'FÁBRICA MATRIZ CONTROL TOWER - DEVOLUCAO' }); });
    var h = new Date(), mf = new Date(h.getFullYear(), h.getMonth() - 2, 12, 10);
    [1, 2, 3, 4].forEach(function (k) { linha({ emp: EMPS[k * 2], status: 'CONFERIDA', ger: bizBack(30 + k), emis: new Date(+mf + k * 864e5) }); });

    /* Documentos pendentes (check-in feito, sem carga) e Processos */
    var P = [['EMPRESA', 'NF', 'CHAVE NF', 'EMISSAO NF', 'FORNECEDOR', 'CHECK-IN', 'STATUS']];
    var Q = [['PROCESSO', 'STATUS DO PROCESSO', 'ATIVIDADE ATUAL', 'INICIO', 'FIM', 'DATA VENCIMENTO', 'DESTINATARIO', 'VALOR PAGAMENTO', 'CHAVE NOTA']];
    var ATV4 = ['Anexar documentação', 'Anexar documentação', 'Anexar documentação novamente', 'Conferida - aguardando carga', ''];
    var ATV3 = ['Gerar carga', 'Gerar carga', 'Ajustar pedido de compra', 'Validar parâmetro fiscal', 'Ingresso fiscal pendente', 'Programação de pagamento', ''];
    for (var k = 0; k < 38; k++) {
      var emp = empPick(), n = String(nf += R.int(1, 30)), c = chave(+n), emi = new Date(Date.now() - R.int(2, k < 4 ? 70 : 25) * 864e5), forn = k === 5 || k === 11 ? 'FÁBRICA MATRIZ CONTROL TOWER - DEVOLUCAO' : R.pick(FORN);
      if (k < 4) emi = new Date(+mf + k * 2 * 864e5);
      P.push([emp, n, c, fmt(emi), forn, 'SIM', 'PENDENTE']);
      var rec = new Date(Date.now() - R.int(4, 96) * 36e5), a4 = R.pick(ATV4), a3 = R.pick(ATV3);
      if (k % 7 !== 6) {
        if (a4) Q.push(['0004 - Recebimento de mercadoria', 'Em andamento', a4, fmt(rec), '', fmt(new Date(+rec + 5 * 864e5)), emp, '', c]);
        if (a3) Q.push(['0003 - Departamento Fiscal', 'Em andamento', a3, fmt(new Date(+rec + 2 * 36e5)), '', fmt(new Date(+rec + 7 * 864e5)), emp, String(R.int(900, 45000)) + ',00', c]);
      }
    }
    /* notas pendentes que já têm carga (contadas à parte) */
    notas.slice(-3).forEach(function (x) { P.push([x.emp, x.nf, chave(+x.nf), fmt(new Date(Date.now() - 4 * 864e5)), R.pick(FORN), 'SIM', 'PENDENTE']); });
    return { anal: A, pend: P, procs: Q };
  }

  var BASE = gerar();
  var st = CTStore.get('auditoria', null);
  if (!st || st.v !== 1) { var em = new Date(Date.now() - 50 * 6e4).toISOString(); st = { v: 1, meta: { anal: { em: em, por: 'Ana Souza', nome: 'ANALITICO.csv' }, pend: { em: em, por: 'Ana Souza', nome: 'DOCUMENTOS_PENDENTES.csv' }, procs: { em: em, por: 'Ana Souza', nome: 'Processos.csv' } }, verif: {}, pendM: {} }; CTStore.set('auditoria', st); }
  var save = function () { CTStore.set('auditoria', st); };
  var up = {}; /* CSVs enviados pelo visitante nesta sessão */
  var quem = function () { return { em: new Date().toISOString(), por: 'Visitante da demo' }; };
  var meta = function () { return { itens: st.meta, podeEnviar: true, exigeSenha: false }; };

  window.__GAS = {
    getInicial: function () { return { meta: meta(), verif: st.verif, pend: st.pendM }; },
    getMeta: function () { return meta(); },
    getVerificados: function () { return st.verif; },
    getPendentes: function () { return st.pendM; },
    getDados: function (k) { return up[k] || BASE[k]; },
    validarSenha: function (s) { if (s !== PASS) throw new Error('Senha incorreta. Na demonstração a senha é ' + PASS + '.'); return true; },
    salvarCsv: function (k, rows, nome, senha) { up[k] = rows; st.meta[k] = Object.assign(quem(), { nome: nome }); save(); return st.meta[k]; },
    setPendente: function (k, val) { if (!val) { delete st.pendM[k]; save(); return null; } st.pendM[k] = Object.assign({ p: val }, quem()); save(); return st.pendM[k]; },
    setVerificado: function (k, on) { if (!on) { delete st.verif[k]; save(); return null; } st.verif[k] = quem(); save(); return st.verif[k]; },
    limparVerificados: function (ks) { ks.forEach(function (k) { delete st.verif[k]; }); save(); return true; },
    limparPendentes: function (ks) { ks.forEach(function (k) { delete st.pendM[k]; }); save(); return true; }
  };
  /* para baixar um relatório de exemplo na tela de envio */
  window.csvExemploAud = function (k) { return BASE[k].map(function (r) { return r.join(';'); }).join('\n'); };
})();
