/* Servidor simulado do painel de Equipamentos (Control Tower).
   Reproduz as funções do Apps Script usando dados fictícios guardados no navegador. */
(function () {
  var PASS = 'demo123', R = CTRand(2027), O = CTDate.off, now = function () { return CTDate.iso(new Date()); };
  var ASSINA = ['Termo assinado', 'Novo termo assinado', 'Troca de equipamento'], DEV = 'Devolução do equipamento', NDEV = 'Equipamento não devolvido';
  var p3 = function (n) { return String(n).padStart(3, '0'); };
  var norm = function (v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  var slug = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '.'); };
  var MEM = {}; /* fotos enviadas nesta sessão (não persistem) */

  /* ---------- geração dos dados fictícios ---------- */
  function dv(b, pesos) { var s = 0; for (var i = 0; i < b.length; i++) s += (+b[i]) * pesos[i]; var r = s % 11; return r < 2 ? 0 : 11 - r; }
  function cnpj(n) { var b = '99' + String(100000 + (n * 7919) % 900000).slice(0, 6) + '0001'; var d1 = dv(b, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); var d2 = dv(b + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); return b + d1 + d2; }
  function cpf() { var d = []; for (var i = 0; i < 9; i++) d.push(R.int(0, 9)); if (d.every(function (x) { return x === d[0]; })) d[8] = (d[8] + 1) % 10; for (var t = 9; t < 11; t++) { var s = 0; for (var j = 0; j < t; j++) s += d[j] * (t + 1 - j); d.push(((s * 10) % 11) % 10); } return d.join(''); }
  var FN = ['Lucas', 'Mariana', 'Rafael', 'Juliana', 'Pedro', 'Camila', 'Thiago', 'Beatriz', 'Gustavo', 'Larissa', 'Felipe', 'Aline', 'Diego', 'Patrícia', 'Marcos', 'Renata', 'André', 'Vanessa', 'Caio', 'Elaine', 'Leandro', 'Sabrina', 'Rodrigo', 'Tatiane'];
  var LN = ['Almeida', 'Barbosa', 'Cardoso', 'Dias', 'Esteves', 'Fontes', 'Gomes', 'Henrique', 'Ibrahim', 'Junqueira', 'Lacerda', 'Macedo', 'Nogueira', 'Oliveira', 'Pacheco', 'Queiroz', 'Ramos', 'Siqueira', 'Teixeira', 'Vasconcelos'];
  var ESTADOS = ['Liga normalmente. Tela sem trincas, leitor funcionando, teclado completo. Pequenos riscos na carcaça.', 'Funcionando bem. Bateria segura o turno inteiro. Leve desgaste na borracha de proteção.', 'Sem defeitos de funcionamento. Tela com um arranhão leve no canto. Wi-Fi estável.', 'Novo, na caixa. Leitor e tela testados na entrada.'];
  var MODELOS = [['Zebra TC21', 'ZB'], ['Honeywell CT40', 'HW'], ['Newland MT90', 'NW'], ['Unitech EA630', 'UT']];
  var CDL = [[1, 'CT-FÁBRICA MATRIZ', '', ''], [3, 'CT-NORTE', 'Belém', 'PA'], [5, 'CT-NE1', 'Fortaleza', 'CE'], [7, 'CT-NE2', 'Recife', 'PE'], [9, 'CT-NE3', 'Salvador', 'BA'], [11, 'CT-CO', 'Goiânia', 'GO'], [13, 'CT-SE1', 'Campinas', 'SP'], [15, 'CT-SE2', 'Belo Horizonte', 'MG'], [17, 'CT-SUL', 'Curitiba', 'PR']];

  function build() {
    var n = { c: 0, e: 0, h: 0, f: 0, k: 0, u: 0, p: 0, t: 0, l: 0 }, nx = function (k) { return ++n[k]; };
    var d = { v: 1, n: n, cds: [], colabs: [], eventos: [], funcoes: [], acessorios: [], defeitos: [], modelos: [], prazo: 30, usuarios: [], chamados: [], tratativas: [], coletores: [], colHist: [], log: [] };
    ['Auxiliar de Recebimento', 'Conferente', 'Líder de Recebimento', 'Operador de Empilhadeira', 'Gerente de CD', 'Encarregado de Logística'].forEach(function (x) { d.funcoes.push({ nome: x, ativo: true }); });
    ['Carregador', 'Cabo USB', 'Bateria extra', 'Capa de proteção', 'Alça de pulso'].forEach(function (x) { d.acessorios.push({ nome: x, ativo: true }); });
    ['Tela quebrada', 'Leitor não lê', 'Não liga', 'Bateria não carrega', 'Teclado com defeito', 'Falha de conexão Wi-Fi'].forEach(function (x) { d.defeitos.push({ nome: x, ativo: true }); });
    MODELOS.forEach(function (m) { d.modelos.push({ nome: m[0], ativo: true }); });
    CDL.forEach(function (c, i) { d.cds.push({ cod: c[0], sigla: c[1], cnpj: cnpj(i + 1), cidade: c[2], uf: c[3], ativo: true }); });
    var usados = new Set(['Ana Souza', 'Bruno Lima']), series = new Set();
    var nome = function () { for (;;) { var x = R.pick(FN) + ' ' + R.pick(LN); if (!usados.has(x)) { usados.add(x); return x; } } };
    var serie = function (pf) { for (;;) { var s = pf + R.int(100000, 999999); if (!series.has(s)) { series.add(s); return s; } } };
    [['Ana Souza'], ['Bruno Lima']].forEach(function (u) { d.usuarios.push({ id: 'u' + nx('u'), perfil: 'TORRE', nome: u[0], email: slug(u[0]) + '@controltower.example', cd: null, funcao: 'Analista de Logística', ativo: true, provisoria: false, atualizado: O(-30, 9) }); });
    var cdBy = function (cod) { return d.cds.find(function (c) { return c.cod === cod; }); };

    function foto(i) { return { id: 'p' + nx('p'), nome: ['frente.jpg', 'verso.jpg', 'tela-ligada.jpg'][i] }; }
    function ev(colab, tipo, dias, o) {
      o = o || {}; var em = O(-dias, 10, R.int(0, 50));
      var e = Object.assign({ id: 'e' + nx('e'), colab: colab.id, termo: 'TERMO', tipo: tipo, data: em.slice(0, 10), serie: '', acessorios: '', obs: '', just: '', fileId: '', arquivo: '', em: em, por: o.por || '' }, o);
      if (o.pdf) { e.fileId = 'f' + nx('f'); e.arquivo = 'Termo_' + slug(colab.nome).replace(/\./g, '_') + '.pdf'; }
      delete e.pdf; d.eventos.push(e); colab.atualizado = e.em > colab.atualizado ? e.em : colab.atualizado; return e;
    }
    function aces() { var a = ['Carregador', 'Cabo USB']; if (R.chance(.4)) a.push('Capa de proteção'); return a.join(', '); }
    var chamado = function (o) {
      var cd = cdBy(o.cd), c = o.colab;
      var x = Object.assign({ id: 'h' + nx('h'), numero: String(10300 + n.h * 17), cd: o.cd, sigla: cd.sigla, serie: '', colab: c ? c.id : '', colabNome: c ? c.nome : '', defeito: '', desc: '', aberto: '', situacao: 'Aberto', enviado: '', concluido: '', resultado: '', novaSerie: '', destino: '', torre: false, torrePor: '', torreJust: '', fileId: '', arquivo: '', em: O(-o.dias, 9), por: o.por }, o);
      x.aberto = O(-o.dias, 9).slice(0, 10); delete x.dias; delete x.colab_; x.colab = c ? c.id : ''; d.chamados.push(x);
      var tr = function (tipo, status, dias) { d.tratativas.push({ id: 't' + nx('t'), ch: x.id, tipo: tipo, status: status, em: O(-dias, 11), por: o.por }); };
      tr('Abertura', o.status0 || 'Chamado aberto com o suporte técnico.', o.dias);
      if (x.enviado) tr('Envio para manutenção', 'Coletor enviado pela transportadora.', o.dias - 2);
      if (x.concluido) tr('Finalização', o.final || 'Atendimento concluído.', o.dias - o.dur);
      return x;
    };
    var gestores = {};
    CDL.slice(1).forEach(function (cdl, i) {
      var cod = cdl[0], g = nome(); gestores[cod] = g;
      d.usuarios.push({ id: 'u' + nx('u'), perfil: 'GESTOR', nome: g, email: slug(g) + '@controltower.example', cd: cod, funcao: 'Gerente de CD', ativo: true, provisoria: false, atualizado: O(-45, 9) });
      var ks = [];
      for (var k = 0; k < 8; k++) {
        var m = MODELOS[k % 4], st = R.pick(ESTADOS), fs = [foto(0), foto(1), foto(2)];
        var kk = { id: 'k' + nx('k'), cd: cod, sigla: cdl[1], modelo: m[0], serie: serie(m[1]), estado: st, fotos: fs, completo: true, situacao: 'Ativo', criado: O(-130, 9), atualizado: O(-130, 9), por: g };
        d.coletores.push(kk); ks.push(kk);
        d.colHist.push({ id: 'l' + nx('l'), col: kk.id, tipo: 'Cadastro do coletor', det: m[0] + ' · ' + kk.serie, estado: st, just: '', fotos: fs, em: kk.criado, por: g });
      }
      var fun = ['Auxiliar de Recebimento', 'Conferente', 'Líder de Recebimento', 'Operador de Empilhadeira', 'Auxiliar de Recebimento', 'Conferente'], cs = [];
      for (var q = 0; q < 6; q++) {
        var c = { id: 'c' + nx('c'), cd: cod, nome: nome(), produtivo: String(R.int(100000, 999999)), cpf: R.chance(.75) ? cpf() : '', funcao: fun[q], situacao: q === 5 ? 'Inativo' : 'Ativo', criado: O(-115 - q, 9), atualizado: O(-115 - q, 9) };
        d.colabs.push(c); cs.push(c);
        d.eventos.push({ id: 'e' + nx('e'), colab: c.id, termo: 'CADASTRO', tipo: 'Cadastro', data: '', serie: '', acessorios: '', obs: '', just: '', fileId: '', arquivo: '', em: c.criado, por: g });
      }
      var term = function (c, k, dias, tipo) { return ev(c, tipo || 'Termo assinado', dias, { serie: ks[k].serie, acessorios: aces(), pdf: true, por: g }); };
      /* base: 4 colaboradores com coletor */
      for (var a = 0; a < 4; a++) term(cs[a], a, 95 - a * 12);
      if ([3, 5, 7].indexOf(i) < 0) term(cs[4], 4, 40);
      /* colaborador desligado */
      if (i === 1) { term(cs[5], 5, 100); ev(cs[5], 'Desligamento', 10, { termo: 'CADASTRO', data: O(-10, 9).slice(0, 10), por: g, obs: 'Pedido de demissão.' }); }
      else if (i === 2) { term(cs[5], 5, 100); ev(cs[5], 'Desligamento', 12, { termo: 'CADASTRO', data: O(-12, 9).slice(0, 10), por: g }); ev(cs[5], NDEV, 12, { serie: ks[5].serie, just: 'Colaborador não devolveu o coletor. Comunicado ao RH.', por: g }); }
      else { term(cs[5], 5, 100); ev(cs[5], 'Desligamento', 20, { termo: 'CADASTRO', data: O(-20, 9).slice(0, 10), por: g }); ev(cs[5], DEV, 20, { serie: ks[5].serie, pdf: true, por: g }); }
      /* histórias plantadas */
      if (i === 3) { d.eventos.filter(function (e) { return e.colab === cs[1].id && e.tipo === 'Termo assinado'; })[0].serie = ks[0].serie; }
      if (i === 0) { d.eventos.filter(function (e) { return e.colab === cs[1].id && e.tipo === 'Termo assinado'; })[0].serie = ks[1].serie; ev(cs[1], 'Troca de equipamento', 30, { serie: ks[6].serie, acessorios: aces(), pdf: true, obs: 'Troca por tela quebrada.', por: g }); }
      if (i === 4) { ev(cs[3], 'Enviado para manutenção', 45, { serie: ks[3].serie, por: g }); chamado({ cd: cod, serie: ks[3].serie, colab: cs[3], defeito: 'Leitor não lê', desc: 'O leitor deixou de reconhecer códigos de barras.', dias: 46, situacao: 'Em manutenção', enviado: O(-44, 9).slice(0, 10), por: g, status0: 'Chamado aberto com o suporte técnico.' }); }
      if (i === 5) { ev(cs[2], 'Enviado para manutenção', 2, { serie: ks[2].serie, por: g }); chamado({ cd: cod, serie: ks[2].serie, colab: cs[2], defeito: 'Tela quebrada', desc: 'Tela trincada após queda da empilhadeira.', dias: 2, situacao: 'Aberto', por: g }); }
      if (i === 6) {
        ev(cs[0], 'Enviado para manutenção', 40, { serie: ks[0].serie, por: g }); ev(cs[0], 'Retorno de manutenção', 33, { serie: ks[0].serie, por: g });
        chamado({ cd: cod, serie: ks[0].serie, colab: cs[0], defeito: 'Bateria não carrega', desc: 'Bateria descarregando em 2 horas.', dias: 40, dur: 7, situacao: 'Concluído', enviado: O(-38, 9).slice(0, 10), concluido: O(-33, 9).slice(0, 10), resultado: 'Consertado', destino: 'Volta para o colaborador', por: g, final: 'Bateria trocada pela assistência e coletor testado.' });
        ks[7].situacao = 'Baixado'; ks[7].atualizado = O(-18, 9);
        d.colHist.push({ id: 'l' + nx('l'), col: ks[7].id, tipo: 'Baixa', det: '', estado: '', just: 'Irreparável (chamado ' + (10300 + (n.h + 1) * 17) + ').', fotos: [], em: O(-18, 9), por: g });
        chamado({ cd: cod, serie: ks[7].serie, colab: null, defeito: 'Não liga', desc: 'Coletor reserva sem sinal de energia.', dias: 25, dur: 7, situacao: 'Concluído', enviado: O(-23, 9).slice(0, 10), concluido: O(-18, 9).slice(0, 10), resultado: 'Irreparável', destino: 'Estoque', torre: true, torrePor: g, torreJust: 'Coletor de reserva do CD, sem colaborador vinculado.', por: g, final: 'Laudo: placa danificada. Baixa do coletor.' });
      }
      if (i === 2) { var kx = ks[7]; kx.modelo = ''; kx.estado = ''; kx.fotos = []; kx.completo = false; d.colHist = d.colHist.filter(function (h) { return h.col !== kx.id; }); }
    });
    var gs = Object.keys(gestores);
    [['Entrada', 'Acesso ao painel'], ['Termo assinado', 'Termo registrado'], ['Chamado aberto', 'Chamado registrado'], ['Senha incorreta', 'Tentativa de acesso']].forEach(function (a, i) {
      var cod = +gs[i % gs.length]; d.log.push({ em: O(-i - 1, 8 + i, 15), nome: gestores[cod], email: slug(gestores[cod]) + '@controltower.example', perfil: 'GESTOR', cd: cod, acao: a[0], det: a[1] });
    });
    return d;
  }

  /* ---------- estado persistente ---------- */
  var db = CTStore.get('equip', null);
  if (!db || db.v !== 1) { db = build(); CTStore.set('equip', db); }
  var save = function () { CTStore.set('equip', db); };
  var nx = function (k) { db.n[k] = (db.n[k] || 0) + 1; return db.n[k]; };
  var sess = function () { return CTStore.get('equip_sess', {}); };

  function S(ctx) {
    var s = ctx && sess()[ctx.tok];
    if (!s) throw new Error('SESSAO_EXPIRADA: Sessão expirada. Entre novamente.');
    return s;
  }
  function log(s, acao, det, cd) { db.log.push({ em: now(), nome: s.nome, email: s.email || '', perfil: s.admin ? 'ADMIN' : s.perfil, cd: cd || s.cd || null, acao: acao, det: det || '' }); }
  var isTorre = function (s) { return s.perfil === 'TORRE'; };
  var cdOf = function (cod) { return db.cds.find(function (c) { return c.cod === cod; }) || {}; };
  var cdTxt = function (cod) { var c = cdOf(cod); return p3(cod) + ' ' + (c.sigla || ''); };

  function estado(id) {
    var o = { st: 'Pendente', serie: '', data: '', fileId: '', arquivo: '' };
    db.eventos.filter(function (e) { return e.colab === id; }).sort(function (a, b) { return a.em < b.em ? -1 : a.em > b.em ? 1 : 0; }).forEach(function (e) {
      if (e.termo === 'CADASTRO') return;
      if (ASSINA.indexOf(e.tipo) >= 0) { o.st = 'Assinado'; o.serie = e.serie || o.serie; o.data = e.data; o.fileId = e.fileId; o.arquivo = e.arquivo; }
      else if (e.tipo === DEV || e.tipo === 'Recolhido ao estoque') { o.st = 'Devolvido'; o.data = e.data; }
      else if (e.tipo === NDEV) { o.st = 'Não devolvido'; o.data = e.data; }
      else if (e.tipo === 'Enviado para manutenção') o.st = 'Em manutenção';
      else if (e.tipo === 'Retorno de manutenção') { o.st = 'Assinado'; if (e.serie) o.serie = e.serie; }
      else if (e.tipo === 'Correção') { if (e.data) o.data = e.data; if (e.serie) o.serie = e.serie; if (e.fileId) { o.fileId = e.fileId; o.arquivo = e.arquivo; } }
    });
    return o;
  }
  function holders(serie, exceto) {
    var n = norm(serie); if (!n) return [];
    return db.colabs.filter(function (c) { if (c.id === exceto) return false; var t = estado(c.id); return (t.st === 'Assinado' || t.st === 'Em manutenção') && norm(t.serie) === n; });
  }
  function dupExt(c, s) {
    var t = estado(c.id); if (!(t.st === 'Assinado' || t.st === 'Em manutenção')) return [];
    return holders(t.serie, c.id).filter(function (o) { return o.cd !== s.cd; }).map(function (o) { return { nome: o.nome, cd: cdTxt(o.cd) }; });
  }
  function dados(s) {
    var tor = isTorre(s), ok = function (cd) { return tor || cd === s.cd; };
    var colabs = db.colabs.filter(function (c) { return ok(c.cd); }), ids = {}; colabs.forEach(function (c) { ids[c.id] = 1; });
    var ks = db.coletores.filter(function (k) { return ok(k.cd); }), kid = {}; ks.forEach(function (k) { kid[k.id] = 1; });
    var ch = db.chamados.filter(function (x) { return ok(x.cd); }), cid = {}; ch.forEach(function (x) { cid[x.id] = 1; });
    var out = { cds: db.cds, colabs: colabs.map(function (c) { return Object.assign({}, c, { dupExt: tor ? [] : dupExt(c, s) }); }),
      eventos: db.eventos.filter(function (e) { return ids[e.colab]; }), funcoes: db.funcoes, acessorios: db.acessorios, chamados: ch, defeitos: db.defeitos,
      coletores: ks, colHist: db.colHist.filter(function (h) { return kid[h.col]; }), tratativas: db.tratativas.filter(function (t) { return cid[t.ch]; }),
      modelos: db.modelos, prazo: db.prazo, acesso: { torre: tor, cd: s.cd, nome: s.nome, admin: !!s.admin } };
    if (tor) out.usuarios = db.usuarios;
    return out;
  }
  var ret = function (s, extra) { save(); return Object.assign({ dados: dados(s) }, extra || {}); };
  function colabDe(s, id) { var c = db.colabs.find(function (x) { return x.id === id; }); if (!c || !(isTorre(s) || c.cd === s.cd)) throw new Error('Colaborador não encontrado.'); return c; }
  function addEv(s, c, tipo, o) { var em = now(), e = Object.assign({ id: 'e' + nx('e'), colab: c.id, termo: 'TERMO', tipo: tipo, data: '', serie: '', acessorios: '', obs: '', just: '', fileId: '', arquivo: '', em: em, por: s.nome }, o || {}); db.eventos.push(e); c.atualizado = em; return e; }
  function arq(a) { if (!a) return { fileId: '', arquivo: '' }; return { fileId: 'f' + nx('f'), arquivo: a.nome }; }
  function senhaOk(s, senha) { if (!isTorre(s)) throw new Error('Acesso restrito à Torre de Controle.'); if (senha !== PASS) throw new Error('Senha incorreta.'); }
  function fotosNovas(fs) { return (fs || []).map(function (f, i) { var id = 'u' + nx('p'); MEM[id] = { mime: 'image/jpeg', b64: f.b64 }; return { id: id, nome: f.nome }; }); }

  /* ---------- documentos e fotos de demonstração ---------- */
  function pdfB64(titulo, linhas) {
    var t = function (x) { return String(x).replace(/[^\x20-\xFF]/g, '?').replace(/[()\\]/g, '\\$&'); };
    var c = 'BT /F1 16 Tf 56 780 Td (' + t(titulo) + ') Tj ET\n'; linhas.forEach(function (l, i) { c += 'BT /F1 11 Tf 56 ' + (740 - i * 18) + ' Td (' + t(l) + ') Tj ET\n'; });
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream'];
    var out = '%PDF-1.4\n', off = []; objs.forEach(function (o, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(function (o) { return String(o).padStart(10, '0') + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    return btoa(out);
  }
  function svgFoto(serie, i, nota) {
    var tela = i === 2 ? '#6E9CC2' : '#2B3A47', verso = i === 1;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#EEF2F5"/><rect x="135" y="24" width="130" height="252" rx="18" fill="#16222C"/>' +
      (verso ? '<rect x="150" y="44" width="100" height="30" rx="4" fill="#CB2028"/><rect x="170" y="150" width="60" height="60" rx="8" fill="#2B3A47"/>' :
        '<rect x="148" y="42" width="104" height="104" rx="6" fill="' + tela + '"/>' + (i === 2 ? '<rect x="158" y="56" width="60" height="8" fill="#fff"/><rect x="158" y="74" width="84" height="6" fill="#DCE8F2"/><rect x="158" y="88" width="70" height="6" fill="#DCE8F2"/>' : '') +
        '<g fill="#6E9CC2">' + [0, 1, 2].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<rect x="' + (152 + c * 25) + '" y="' + (162 + r * 28) + '" width="20" height="20" rx="4"/>'; }).join(''); }).join('') + '</g>') +
      '<text x="200" y="292" font-family="monospace" font-size="13" text-anchor="middle" fill="#64707A">' + String(serie || 'DEMO').replace(/[^A-Z0-9 -]/gi, '') + ' · ' + (nota || ['frente', 'verso', 'tela ligada'][i % 3]) + ' · foto ilustrativa</text></svg>';
    return btoa(s);
  }

  /* ---------- funções do servidor ---------- */
  window.__GAS = {
    listarCds: function () {
      return { cds: db.cds.filter(function (c) { return c.ativo && c.cidade; }),
        gestores: db.usuarios.filter(function (u) { return u.perfil === 'GESTOR' && u.ativo; }).map(function (u) { return { id: u.id, cd: u.cd, nome: u.nome, funcao: u.funcao }; }),
        torre: db.usuarios.filter(function (u) { return u.perfil === 'TORRE' && u.ativo; }).map(function (u) { return { id: u.id, nome: u.nome }; }) };
    },
    entrar: function (p) {
      var u, s;
      if (p.admin) { s = { perfil: 'TORRE', nome: 'Admin', email: '', admin: true, cd: null }; }
      else { u = db.usuarios.find(function (x) { return x.id === p.uid && x.ativo; }); if (!u) throw new Error('Usuário não encontrado.'); s = { perfil: u.perfil, nome: u.nome, email: u.email, cd: u.cd, funcao: u.funcao, uid: u.id }; }
      if (p.senha !== PASS) { log(s, 'Senha incorreta', 'Tentativa de acesso'); save(); throw new Error('Senha incorreta. Na demonstração a senha é ' + PASS + '.'); }
      var tok = 't' + Math.random().toString(36).slice(2), all = sess(); all[tok] = s; CTStore.set('equip_sess', all);
      log(s, 'Entrada', 'Acesso ao painel'); save();
      return { tok: tok, perfil: s.perfil, nome: s.nome, cd: s.cd, funcao: s.funcao || '', admin: !!s.admin, provisoria: false };
    },
    sair: function (ctx) { var all = sess(); if (ctx) delete all[ctx.tok]; CTStore.set('equip_sess', all); return true; },
    esqueciSenha: function () { return { email: 'seu e-mail (na demonstração nada é enviado: a senha é ' + PASS + ')' }; },
    trocarSenha: function (ctx) { S(ctx); return { provisoria: false }; },
    verificarSenha: function (ctx, senha) { var s = S(ctx); return senha === PASS && isTorre(s) ? { ok: true } : { ok: false, erro: 'Senha incorreta. Na demonstração a senha é ' + PASS + '.' }; },
    getDados: function (ctx) { return dados(S(ctx)); },
    getLog: function (ctx) { var s = S(ctx); if (!isTorre(s)) throw new Error('Acesso restrito.'); return db.log.slice().sort(function (a, b) { return a.em < b.em ? 1 : -1; }); },
    getPdf: function (ctx, fileId) {
      S(ctx); var e = db.eventos.find(function (x) { return x.fileId === fileId; }) || db.chamados.find(function (x) { return x.fileId === fileId; });
      var c = e && e.colab && db.colabs.find(function (x) { return x.id === e.colab; });
      return { nome: (e && e.arquivo) || 'documento.pdf', b64: pdfB64('DOCUMENTO FICTICIO - DEMONSTRACAO', ['Control Tower - Termo de Responsabilidade', '', 'Colaborador: ' + (c ? c.nome : '-'), 'Registro: ' + (e && e.tipo ? e.tipo : '-'), 'Serie: ' + ((e && e.serie) || '-'), '', 'Este arquivo e ilustrativo e foi gerado pela demonstracao.']) };
    },
    getFoto: function (ctx, id) {
      S(ctx); if (MEM[id]) return MEM[id];
      var k = db.coletores.find(function (x) { return (x.fotos || []).some(function (f) { return f.id === id; }); }), i = k ? k.fotos.findIndex(function (f) { return f.id === id; }) : 0;
      return { mime: 'image/svg+xml', b64: svgFoto(k && k.serie, i) };
    },
    criarColaborador: function (ctx, p) {
      var s = S(ctx); if (!isTorre(s) && p.cd !== s.cd) throw new Error('Você só cadastra no seu CD.');
      if (db.colabs.some(function (c) { return c.cd === p.cd && String(c.produtivo) === String(p.produtivo); })) throw new Error('Já existe um colaborador com este produtivo neste CD.');
      var em = now(), c = { id: 'c' + nx('c'), cd: p.cd, nome: p.nome.trim().toUpperCase(), produtivo: p.produtivo, cpf: p.cpf || '', funcao: p.funcao, situacao: 'Ativo', criado: em, atualizado: em };
      db.colabs.push(c); addEv(s, c, 'Cadastro', { termo: 'CADASTRO', obs: p.obs || '' }); log(s, 'Colaborador cadastrado', c.nome, p.cd); return ret(s);
    },
    atualizarCadastro: function (ctx, p) {
      var s = S(ctx), c = colabDe(s, p.colab), mud = [];
      [['nome', 'Nome'], ['produtivo', 'Produtivo'], ['cpf', 'CPF'], ['funcao', 'Função']].forEach(function (f) { var v = f[0] === 'nome' ? String(p[f[0]] || '').trim().toUpperCase() : p[f[0]]; if (v != null && String(v) !== String(c[f[0]])) { mud.push(f[1] + ': ' + (c[f[0]] || '—') + ' → ' + (v || '—')); c[f[0]] = v; } });
      addEv(s, c, 'Atualização de cadastro', { termo: 'CADASTRO', obs: mud.join('\n'), just: p.just }); log(s, 'Cadastro atualizado', c.nome, c.cd); return ret(s);
    },
    alterarSituacao: function (ctx, p) {
      var s = S(ctx), c = colabDe(s, p.colab), desl = p.acao === 'Desligamento';
      if (p.equipamento) { var q = p.equipamento, t = estado(c.id), a = arq(q.arquivo); addEv(s, c, q.modo === 'devolvido' ? DEV : NDEV, Object.assign({ data: q.data, serie: t.serie, just: q.just || '' }, a)); }
      c.situacao = desl ? 'Inativo' : 'Ativo'; addEv(s, c, p.acao, { termo: 'CADASTRO', data: p.data, obs: p.obs || '' }); log(s, p.acao, c.nome, c.cd); return ret(s);
    },
    registrarEvento: function (ctx, p) {
      var s = S(ctx), c = colabDe(s, p.colab), t = estado(c.id), ass = ASSINA.indexOf(p.tipo) >= 0;
      if (p.serie && (ass || p.tipo === 'Correção')) {
        var o = holders(p.serie, c.id); if (o.length) throw new Error('A série ' + p.serie + ' já está com o termo ativo de ' + o.map(function (k) { return k.nome; }).join(' e ') + '.');
        if (!db.coletores.some(function (k) { return norm(k.serie) === norm(p.serie) && k.cd === c.cd && k.situacao !== 'Baixado'; })) throw new Error('Coletor não cadastrado neste CD.');
      }
      var e = { data: p.data || '', obs: p.obs || '', just: p.just || '' }; Object.assign(e, arq(p.arquivo));
      if (p.tipo === DEV || p.tipo === NDEV) e.serie = t.serie; else { e.serie = p.serie || ''; e.acessorios = (p.acessorios || []).join(', '); }
      addEv(s, c, p.tipo, e); log(s, p.tipo, c.nome + (e.serie ? ' · série ' + e.serie : ''), c.cd); return ret(s);
    },
    consultarSerie: function (ctx, serie) {
      var s = S(ctx), n = norm(serie);
      var det = holders(serie).map(function (c) { var t = estado(c.id); return { id: c.id, nome: c.nome, produtivo: c.produtivo, funcao: c.funcao, cd: c.cd, cdNome: cdTxt(c.cd), data: t.data, serie: t.serie, st: t.st, fileId: t.fileId, arquivo: t.arquivo, proprio: isTorre(s) || c.cd === s.cd }; });
      var ab = db.chamados.find(function (x) { return x.situacao !== 'Concluído' && norm(x.serie) === n; });
      var ult = db.eventos.filter(function (e) { return e.termo !== 'CADASTRO' && norm(e.serie) === n; }).sort(function (a, b) { return a.em < b.em ? 1 : -1; })[0];
      var uc = ult && db.colabs.find(function (c) { return c.id === ult.colab; });
      return { det: det, aberto: ab ? { id: (isTorre(s) || ab.cd === s.cd) ? ab.id : '', numero: ab.numero, situacao: ab.situacao, aberto: ab.aberto, cd: cdTxt(ab.cd) } : null, ult: ult ? { nome: uc ? uc.nome : '', tipo: ult.tipo, data: ult.data } : null };
    },
    abrirChamado: function (ctx, p) {
      var s = S(ctx), n = norm(p.serie);
      if (!isTorre(s) && p.cd !== s.cd) throw new Error('Você só registra chamados do seu CD.');
      var ab = db.chamados.find(function (x) { return x.situacao !== 'Concluído' && norm(x.serie) === n; }); if (ab) throw new Error('Já existe o chamado ' + ab.numero + ' em aberto para esta série.');
      var h = holders(p.serie), c = h[0];
      if (h.length > 1) throw new Error('DIVERGÊNCIA: a série está com termo ativo em mais de um colaborador.');
      if (!c && !p.torre) throw new Error('TERMO_NAO_ENCONTRADO: nenhum colaborador está com termo ativo para esta série.');
      if (c && c.cd !== p.cd && !isTorre(s)) throw new Error('Este coletor está com termo ativo em outro CD. Só a Torre de controle pode registrar este chamado.');
      var k = db.coletores.find(function (x) { return norm(x.serie) === n; });
      var x = { id: 'h' + nx('h'), numero: p.numero, cd: p.cd, sigla: cdOf(p.cd).sigla, serie: k ? k.serie : p.serie, colab: c ? c.id : '', colabNome: c ? c.nome : '', defeito: p.defeito, desc: p.descricao, aberto: p.data, situacao: 'Aberto', enviado: '', concluido: '', resultado: '', novaSerie: '', destino: '', torre: !!p.torre, torrePor: p.torre ? s.nome : '', torreJust: p.torre ? p.torre.just : '', fileId: '', arquivo: '', em: now(), por: s.nome };
      Object.assign(x, arq(p.arquivo)); if (x.arquivo) x.arquivo = p.arquivo.nome;
      db.chamados.push(x); db.tratativas.push({ id: 't' + nx('t'), ch: x.id, tipo: 'Abertura', status: p.status, em: now(), por: s.nome });
      if (c) addEv(s, c, 'Enviado para manutenção', { data: p.data, serie: x.serie });
      log(s, 'Chamado aberto', 'Chamado ' + p.numero + ' · série ' + x.serie, p.cd); return ret(s, { id: x.id });
    },
    statusChamado: function (ctx, p) {
      var s = S(ctx), x = db.chamados.find(function (c) { return c.id === p.id; }); if (!x) throw new Error('Chamado não encontrado.');
      db.tratativas.push({ id: 't' + nx('t'), ch: x.id, tipo: 'Atualização', status: p.status, em: now(), por: s.nome }); return ret(s);
    },
    moverChamado: function (ctx, p) {
      var s = S(ctx), x = db.chamados.find(function (c) { return c.id === p.id; }); if (!x) throw new Error('Chamado não encontrado.');
      var c = x.colab && db.colabs.find(function (k) { return k.id === x.colab; });
      if (p.acao === 'envio') { x.enviado = p.data; x.situacao = 'Em manutenção'; db.tratativas.push({ id: 't' + nx('t'), ch: x.id, tipo: 'Envio para manutenção', status: p.status || 'Coletor enviado para a manutenção.', em: now(), por: s.nome }); log(s, 'Envio para manutenção', 'Chamado ' + x.numero, x.cd); return ret(s); }
      x.concluido = p.data; x.situacao = 'Concluído'; x.resultado = p.resultado; x.destino = p.destino === 'colaborador' ? 'Volta para o colaborador' : 'Estoque'; x.novaSerie = p.novaSerie || '';
      if (c) {
        if (p.destino === 'colaborador' && p.resultado === 'Substituído') { var o = holders(p.novaSerie, c.id); if (o.length) throw new Error('A série ' + p.novaSerie + ' já está com o termo ativo de ' + o[0].nome + '.'); addEv(s, c, 'Troca de equipamento', Object.assign({ data: p.data, serie: p.novaSerie, acessorios: (p.acessorios || []).join(', ') }, arq(p.arquivo))); }
        else if (p.destino === 'colaborador') addEv(s, c, 'Retorno de manutenção', { data: p.data, serie: x.serie });
        else addEv(s, c, 'Recolhido ao estoque', { data: p.data, serie: x.serie });
      }
      if (p.resultado === 'Irreparável') { var k = db.coletores.find(function (q) { return norm(q.serie) === norm(x.serie); }); if (k) { k.situacao = 'Baixado'; k.atualizado = now(); db.colHist.push({ id: 'l' + nx('l'), col: k.id, tipo: 'Baixa', det: '', estado: '', just: 'Irreparável (chamado ' + x.numero + ').', fotos: [], em: now(), por: s.nome }); } }
      db.tratativas.push({ id: 't' + nx('t'), ch: x.id, tipo: 'Finalização', status: p.status, em: now(), por: s.nome }); log(s, 'Chamado concluído', 'Chamado ' + x.numero + ' · ' + p.resultado, x.cd); return ret(s);
    },
    salvarColetor: function (ctx, p) {
      var s = S(ctx), em = now(), k, hist = function (tipo, o) { db.colHist.push(Object.assign({ id: 'l' + nx('l'), col: k.id, tipo: tipo, det: '', estado: '', just: '', fotos: [], em: em, por: s.nome }, o || {})); k.atualizado = em; };
      if (p.acao === 'novo') {
        if (!isTorre(s) && p.cd !== s.cd) throw new Error('Você só cadastra no seu CD.');
        if (db.coletores.some(function (x) { return norm(x.serie) === norm(p.serie); })) throw new Error('A série ' + p.serie + ' já está cadastrada.');
        k = { id: 'k' + nx('k'), cd: p.cd, sigla: cdOf(p.cd).sigla, modelo: p.modelo, serie: p.serie.toUpperCase(), estado: p.estado, fotos: fotosNovas(p.fotos), completo: true, situacao: 'Ativo', criado: em, atualizado: em, por: s.nome }; db.coletores.push(k);
        hist('Cadastro do coletor', { det: k.modelo + ' · ' + k.serie, estado: k.estado, fotos: k.fotos }); log(s, 'Coletor cadastrado', k.serie, p.cd); return ret(s, { id: k.id });
      }
      k = db.coletores.find(function (x) { return x.id === p.id; }); if (!k) throw new Error('Coletor não encontrado.');
      if (p.acao === 'estado') { if (p.modelo) k.modelo = p.modelo; k.estado = p.estado; k.fotos = fotosNovas(p.fotos); k.completo = true; hist(k.completo ? 'Atualização de estado e fotos' : 'Cadastro completado', { estado: p.estado, fotos: k.fotos }); }
      else if (p.acao === 'corrigir') {
        var usada = db.eventos.some(function (e) { return norm(e.serie) === norm(k.serie); }) || db.chamados.some(function (x) { return norm(x.serie) === norm(k.serie); });
        if (usada && norm(p.serie) !== norm(k.serie)) throw new Error('A série já foi usada em termos ou chamados e não pode ser alterada.');
        if (norm(p.serie) !== norm(k.serie) && db.coletores.some(function (x) { return norm(x.serie) === norm(p.serie); })) throw new Error('A série ' + p.serie + ' já está cadastrada.');
        hist('Correção de modelo/série', { det: (k.modelo || '—') + ' · ' + k.serie + ' → ' + p.modelo + ' · ' + p.serie, just: p.just }); k.modelo = p.modelo; k.serie = p.serie.toUpperCase();
      }
      else if (p.acao === 'baixa') { if (holders(k.serie).length || db.chamados.some(function (x) { return x.situacao !== 'Concluído' && norm(x.serie) === norm(k.serie); })) throw new Error('O coletor está em uso.'); k.situacao = 'Baixado'; hist('Baixa', { just: p.just }); }
      else if (p.acao === 'reativar') { k.situacao = 'Ativo'; hist('Reativação', { just: p.just }); }
      log(s, 'Coletor: ' + p.acao, k.serie, k.cd); return ret(s, { id: k.id });
    },
    /* ---- configurações (Torre + senha) ---- */
    salvarCds: function (ctx, senha, lista) { var s = S(ctx); senhaOk(s, senha); db.cds = lista; log(s, 'Configuração: CDs', ''); return ret(s); },
    salvarLista: function (ctx, senha, tipo, lista) { var s = S(ctx); senhaOk(s, senha); if (['funcoes', 'acessorios', 'defeitos', 'modelos'].indexOf(tipo) < 0) throw new Error('Lista inválida.'); db[tipo] = lista; log(s, 'Configuração: ' + tipo, ''); return ret(s); },
    renomearModelo: function (ctx, senha, velho, novo) { var s = S(ctx); senhaOk(s, senha); db.modelos.forEach(function (m) { if (m.nome === velho) m.nome = novo; }); db.coletores.forEach(function (k) { if (k.modelo === velho) { k.modelo = novo; db.colHist.push({ id: 'l' + nx('l'), col: k.id, tipo: 'Modelo renomeado', det: velho + ' → ' + novo, estado: '', just: '', fotos: [], em: now(), por: s.nome }); } }); return ret(s); },
    salvarPrazo: function (ctx, senha, v) { var s = S(ctx); senhaOk(s, senha); db.prazo = v; return ret(s); },
    salvarUsuario: function (ctx, senha, u) {
      var s = S(ctx); senhaOk(s, senha); var x = u.id && db.usuarios.find(function (k) { return k.id === u.id; });
      if (!x) { x = { id: 'u' + nx('u'), provisoria: true }; db.usuarios.push(x); }
      Object.assign(x, { perfil: u.perfil, nome: u.nome, email: u.email, cd: u.cd, funcao: u.funcao, ativo: u.ativo, atualizado: now() }); if (u.senha) x.provisoria = true;
      log(s, 'Usuário salvo', u.nome); return ret(s, { aviso: u.senha && u.enviar ? 'na demonstração nenhum e-mail é enviado' : '' });
    }
  };
})();
