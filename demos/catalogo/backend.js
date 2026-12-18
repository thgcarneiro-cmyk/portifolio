/* Servidor simulado do Catálogo de E-mails (Control Tower): contatos fictícios guardados no navegador. */
(function () {
  var PASS = 'demo123', DOM = 'controltower.example', R = CTRand(4242);
  var slug = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '.'); };
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var quando = function (ts) { var d = new Date(ts); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  var FN = ['Lucas', 'Mariana', 'Rafael', 'Juliana', 'Pedro', 'Camila', 'Thiago', 'Beatriz', 'Gustavo', 'Larissa', 'Felipe', 'Aline', 'Diego', 'Patrícia', 'Marcos', 'Renata', 'André', 'Vanessa', 'Caio', 'Elaine', 'Leandro', 'Sabrina', 'Rodrigo', 'Tatiane', 'Fábio', 'Helena', 'Igor', 'Jéssica'];
  var LN = ['Almeida', 'Barbosa', 'Cardoso', 'Dias', 'Esteves', 'Fontes', 'Gomes', 'Henrique', 'Lacerda', 'Macedo', 'Nogueira', 'Oliveira', 'Pacheco', 'Queiroz', 'Ramos', 'Siqueira', 'Teixeira', 'Vasconcelos', 'Moreira', 'Prado'];
  var CDS = [['003', 'CT-NORTE', 'CD Belém', 'PA'], ['005', 'CT-NE1', 'CD Fortaleza', 'CE'], ['007', 'CT-NE2', 'CD Recife', 'PE'], ['009', 'CT-NE3', 'CD Salvador', 'BA'], ['011', 'CT-CO', 'CD Goiânia', 'GO'], ['013', 'CT-SE1', 'CD Campinas', 'SP'], ['015', 'CT-SE2', 'CD Belo Horizonte', 'MG'], ['017', 'CT-SUL', 'CD Curitiba', 'PR']];
  var FUNC = [['ger', 'Gerentes', 'Gerentes', 'Gerente', true, 1], ['enc', 'Encarregados_Recebimento', 'Encarregados de Recebimento', 'Encarregado', false, 2], ['fis', 'Fiscal', 'Fiscal de Recebimento', 'Fiscal', false, 1], ['por', 'Portaria', 'Portaria', 'Portaria', true, 1], ['inv', 'Inventario', 'Inventário', 'Inventário', false, 1]];

  function build() {
    var usados = {}, nome = function () { for (;;) { var x = R.pick(FN) + ' ' + R.pick(LN); if (!usados[x]) { usados[x] = 1; return x; } } };
    var d = { v: 1, cds: [], funcoes: [], dominios: [DOM, 'parceiro.example'], log: [], torre: { pessoas: [], divisoes: [], funcoes: ['Gerente', 'Coordenador(a)', 'Analista', 'Assistente'], gestores: ['Gerente', 'Coordenador(a)'] } };
    CDS.forEach(function (c) { d.cds.push({ codigo: c[0], sigla: c[1], descricao: c[2], uf: c[3], ativo: true }); });
    FUNC.forEach(function (f) {
      var fx = { id: f[0], aba: f[1], rotulo: f[2], curto: f[3], temRamal: f[4], registros: [] }, linha = 2;
      CDS.forEach(function (c, ci) {
        var ps = [];
        /* histórias: posição vaga, e-mail fora do padrão, sem ramal, e-mail inválido */
        var vago = (f[0] === 'inv' && (ci === 2 || ci === 6)) || (f[0] === 'fis' && ci === 7);
        if (!vago) for (var k = 0; k < f[5]; k++) { var n = nome(); ps.push({ nome: n, email: slug(n) + '@' + DOM }); }
        if (f[0] === 'enc' && ci === 4) ps[1].email = ps[1].email.replace(DOM, 'gmail.com');
        if (f[0] === 'fis' && ci === 3) ps[0].email = ps[0].email.replace('@', '@@');
        var ramal = f[4] && !(f[0] === 'por' && ci === 5) ? String(4000 + ci * 10 + (f[0] === 'ger' ? 1 : 5)) : '';
        fx.registros.push({ linha: linha, orig: linha, cd: c[0], empresa: c[0] + ' ' + c[1], ramal: ramal, pessoas: ps }); linha++;
      });
      d.funcoes.push(fx);
    });
    [['Recebimento', 'recebimento'], ['Expedição', 'expedicao'], ['Inventário', 'inventario'], ['Transportes', 'transportes']].forEach(function (v, i) {
      d.torre.divisoes.push({ linha: i + 2, orig: i + 2, divisao: v[0], email: i === 3 ? '' : 'torre.' + v[1] + '@' + DOM });
    });
    var L = 2;
    [['Recebimento', 'Coordenador(a)'], ['Recebimento', 'Analista'], ['Recebimento', 'Analista'], ['Recebimento', 'Assistente'], ['Expedição', 'Coordenador(a)'], ['Expedição', 'Analista'], ['Inventário', 'Analista'], ['Transportes', 'Analista'], ['Recebimento', 'Gerente']].forEach(function (p) {
      var n = nome(); d.torre.pessoas.push({ linha: L, orig: L++, nome: n, funcao: p[1], divisao: p[0], email: slug(n) + '@' + DOM, ramal: String(3100 + L) });
    });
    var t0 = Date.now();
    [['Alteração', 'ger', '009', 'E-mail', 'antigo.gerente@' + DOM, null, 9], ['Inclusão', 'enc', '013', 'Pessoas', '', null, 5], ['Alteração', 'por', '005', 'Ramal', '4040', null, 2]].forEach(function (x) {
      var f = d.funcoes.find(function (q) { return q.id === x[1]; }), r = f.registros.find(function (q) { return q.cd === x[2]; }), ts = t0 - x[6] * 864e5;
      var dep = x[3] === 'Ramal' ? r.ramal : r.pessoas.map(function (p) { return p.nome + ' <' + p.email + '>'; }).join('\n');
      d.log.push({ ts: ts, quando: quando(ts), quem: 'Ana Souza', acao: x[0], funcao: f.aba, cd: x[2], campo: x[3], linha: r.linha, antes: x[4], depois: dep });
    });
    return d;
  }
  var db = CTStore.get('catalogo', null);
  if (!db || db.v !== 1) { db = build(); CTStore.set('catalogo', db); }
  var save = function () { CTStore.set('catalogo', db); };
  var ok = function (a) { return a && a.senha === PASS; };
  function out(a) {
    var x = JSON.parse(JSON.stringify(db)); x.usuario = a ? a.nome : ''; x.ultimas = {}; x.ultimaGeral = null;
    if (!ok(a)) { x.log = []; return x; }
    x.log.sort(function (p, q) { return q.ts - p.ts; });
    x.log.forEach(function (e) { var k = e.funcao + '|' + e.cd; if (!x.ultimas[k]) x.ultimas[k] = { quando: e.quando, quem: e.quem, ts: e.ts }; });
    if (x.log[0]) x.ultimaGeral = x.log[0];
    return x;
  }
  function auth(a) { if (!ok(a)) throw new Error('Sessão de configuração inválida. Na demonstração a senha é ' + PASS + '.'); }
  function log(a, acao, aba, cd, campo, linha, antes, depois) { var ts = Date.now(); db.log.push({ ts: ts, quando: quando(ts), quem: a.nome, acao: acao, funcao: aba, cd: cd || '', campo: campo, linha: linha || '', antes: antes || '', depois: depois || '' }); }
  var fmt = function (ps) { return ps.map(function (p) { return p.nome + ' <' + p.email + '>'; }).join('\n'); };
  var fim = function (a, msg) { save(); return { dados: out(a), msg: msg }; };
  var nl = function (arr) { return arr.reduce(function (m, r) { return Math.max(m, r.linha); }, 1) + 1; };

  window.__GAS = {
    getDados: function (a) { return out(a); },
    verificarSenha: function (a) { return { ok: ok(a) }; },
    salvarContato: function (p, a) {
      auth(a); var f = db.funcoes.find(function (x) { return x.id === p.funcao; }); if (!f) throw new Error('Função não encontrada.');
      var c = db.cds.find(function (x) { return x.codigo === p.cd; });
      var r = p.linha ? f.registros.find(function (x) { return x.linha === p.linha; }) : null;
      if (!r) { r = { linha: nl(f.registros), cd: p.cd, empresa: '', ramal: '', pessoas: [] }; r.orig = r.linha; f.registros.push(r); log(a, 'Inclusão', f.aba, p.cd, 'Linha', r.linha, '', 'nova linha'); }
      var antes = fmt(r.pessoas), depois = fmt(p.pessoas);
      if (r.cd !== p.cd) { log(a, 'Alteração', f.aba, p.cd, 'CD', r.linha, r.cd, p.cd); r.cd = p.cd; }
      r.empresa = p.cd + ' ' + (c ? c.sigla : '');
      if (antes !== depois) log(a, 'Alteração', f.aba, p.cd, 'Pessoas', r.linha, antes, depois);
      if (f.temRamal && String(r.ramal) !== String(p.ramal)) log(a, 'Alteração', f.aba, p.cd, 'Ramal', r.linha, r.ramal, p.ramal);
      r.pessoas = p.pessoas; if (f.temRamal) r.ramal = p.ramal;
      return fim(a, 'Contato salvo.');
    },
    excluirContato: function (p, a) {
      auth(a); var f = db.funcoes.find(function (x) { return x.id === p.funcao; }), i = f.registros.findIndex(function (x) { return x.linha === p.linha; }), r = f.registros[i];
      if (!r) throw new Error('Linha não encontrada.');
      if (p.modo === 'vago') { log(a, 'Vago', f.aba, r.cd, 'Pessoas', r.linha, fmt(r.pessoas), ''); r.pessoas = []; return fim(a, 'Posição marcada como vaga.'); }
      f.registros.splice(i, 1); log(a, 'Exclusão', f.aba, r.cd, 'Linha', r.linha, fmt(r.pessoas), ''); return fim(a, 'Linha excluída.');
    },
    salvarCD: function (p, a) {
      auth(a); var cod = String(p.codigo).padStart(3, '0'), c = db.cds.find(function (x) { return x.codigo === cod; });
      if (p.novo && c) throw new Error('O CD ' + cod + ' já existe.');
      if (!c) { c = { codigo: cod }; db.cds.push(c); db.cds.sort(function (x, y) { return x.codigo < y.codigo ? -1 : 1; }); log(a, 'Inclusão', 'CFG_CDs', cod, 'CD', '', '', p.sigla); }
      else log(a, 'Alteração', 'CFG_CDs', cod, 'CD', '', c.sigla + ' · ' + c.descricao + (c.ativo ? '' : ' (inativo)'), p.sigla + ' · ' + p.descricao + (p.ativo ? '' : ' (inativo)'));
      Object.assign(c, { sigla: p.sigla, descricao: p.descricao, uf: p.uf.toUpperCase(), ativo: p.ativo });
      db.funcoes.forEach(function (f) {
        var rs = f.registros.filter(function (r) { return r.cd === cod; });
        if (p.padronizar) rs.forEach(function (r) { r.empresa = cod + ' ' + c.sigla; });
        if (p.criarLinhas && !rs.length) { var l = nl(f.registros); f.registros.push({ linha: l, orig: l, cd: cod, empresa: cod + ' ' + c.sigla, ramal: '', pessoas: [] }); log(a, 'Inclusão', f.aba, cod, 'Linha', l, '', 'linha vaga'); }
      });
      return fim(a, 'CD salvo.');
    },
    excluirCD: function (cod, a) {
      auth(a); if (db.funcoes.some(function (f) { return f.registros.some(function (r) { return r.cd === cod; }); })) throw new Error('Existem linhas deste CD nas abas de função. Exclua-as antes ou desative o CD.');
      db.cds = db.cds.filter(function (c) { return c.codigo !== cod; }); log(a, 'Exclusão', 'CFG_CDs', cod, 'CD', '', cod, ''); return fim(a, 'CD excluído.');
    },
    salvarTorre: function (p, a) {
      auth(a); var T = db.torre, x = p.linha ? T.pessoas.find(function (q) { return q.linha === p.linha; }) : null;
      if (!x) { x = { linha: nl(T.pessoas) }; x.orig = x.linha; T.pessoas.push(x); log(a, 'Inclusão', 'Torre_Contatos', '', 'Contato', x.linha, '', p.nome); }
      else log(a, 'Alteração', 'Torre_Contatos', '', 'Contato', x.linha, [x.nome, x.funcao, x.divisao, x.email, x.ramal].join(' · '), [p.nome, p.funcao, p.divisao, p.email, p.ramal].join(' · '));
      Object.assign(x, { nome: p.nome, funcao: p.funcao, divisao: p.divisao, email: p.email, ramal: p.ramal }); return fim(a, 'Contato da Torre salvo.');
    },
    excluirTorre: function (p, a) { auth(a); var T = db.torre, x = T.pessoas.find(function (q) { return q.linha === p.linha; }); T.pessoas = T.pessoas.filter(function (q) { return q !== x; }); log(a, 'Exclusão', 'Torre_Contatos', '', 'Contato', p.linha, x ? x.nome : '', ''); return fim(a, 'Contato excluído.'); },
    salvarDivisao: function (p, a) { auth(a); var v = db.torre.divisoes.find(function (q) { return q.linha === p.linha; }); log(a, 'Alteração', 'Torre_Divisoes', '', 'E-mail do grupo', p.linha, v.email, p.email); v.email = p.email; return fim(a, 'Divisão salva.'); }
  };
})();
