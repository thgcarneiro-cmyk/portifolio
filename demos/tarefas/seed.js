/* Dados fictícios do Gerenciador de Tarefas (Control Tower). Datas sempre relativas a hoje. */
(function () {
  var O = CTDate.off, hoje = CTDate.today();
  function gerar() {
    var cfg = {
      users: ['Ana Souza', 'Bruno Lima', 'Carla Mendes'],
      pri: ['Baixa', 'Média', 'Alta', 'Crítica'],
      cls: ['Agendamento', 'Recebimento', 'Documentação', 'Melhoria contínua', 'Treinamento', 'Chamado'],
      ext: ['Aguardando fornecedor', 'Aguardando transportadora', 'Aguardando TI'],
      oc: ['Divergência de NF', 'Avaria', 'Atraso de transportadora', 'Falha de sistema', 'Outros'],
      al: ['10:00', '15:00']
    };
    var n = 0, id = function () { return 'demo' + (++n); };
    var T = function (o) { return Object.assign({ id: id(), d: '', x: '', es: '', ch: '', cm: [] }, o); };
    var tasks = [
      T({ t: 'Revisar POP de conferência cega', d: 'Atualizar o passo a passo após o ciclo PDCA do último trimestre e publicar no repositório.', u: 'Ana Souza', p: 'Alta', s: 'Em tratativa', c: 'Documentação', i: O(-6, 8), f: O(2, 17),
        cm: [{ w: O(-4, 10), x: 'Rascunho da nova versão pronto. Falta validar o fluxo com o time do CD Sul.', a: 'Ana Souza' }] }),
      T({ t: 'Treinamento do YMS para novos auxiliares', d: 'Turma de 6 pessoas. Usar a videoaula e o material interativo para reciclagem.', u: 'Bruno Lima', p: 'Média', s: 'Em tratativa', c: 'Treinamento', i: O(-2, 8), f: O(5, 17) }),
      T({ t: 'Fornecedor Alfa: voucher duplicado', d: 'Dois vouchers para a mesma carga. Aguardando o fornecedor confirmar qual vale.', u: 'Carla Mendes', p: 'Crítica', s: 'Bloqueio (Terceiros)', c: 'Agendamento', i: O(-3, 8), f: O(1, 12), x: 'Fornecedora Alfa Ltda', es: 'Aguardando fornecedor', ch: '10482',
        cm: [{ w: O(-2, 15), x: 'E-mail enviado ao fornecedor com os dois números de voucher.', a: 'Carla Mendes' }, { w: O(-1, 9), x: 'Sem resposta. Cobrança por telefone feita às 9h.', a: 'Carla Mendes' }] }),
      T({ t: 'Transportadora TransRota: atraso recorrente', d: 'Terceira ocorrência no mês. Levantar dados de pontualidade para a reunião.', u: 'Ana Souza', p: 'Alta', s: 'Bloqueio (Terceiros)', c: 'Recebimento', i: O(-9, 8), f: O(-1, 17), x: 'TransRota Logística', es: 'Aguardando transportadora', ch: '10377,10391' }),
      T({ t: 'Painel de no-show: ajustar corte por doca', d: 'Incluir a doca no filtro e comparar com a semana anterior.', u: 'Bruno Lima', p: 'Média', s: 'Em tratativa', c: 'Melhoria contínua', i: O(-4, 8), f: O(-2, 17) }),
      T({ t: 'Conferir notas com risco fiscal do mês', d: 'Lista enviada pelo painel de auditoria. Tratar as vencidas primeiro.', u: 'Carla Mendes', p: 'Crítica', s: 'Em tratativa', c: 'Documentação', i: O(-1, 8), f: O(0, 17) }),
      T({ t: 'Atualizar catálogo de contatos dos CDs', u: 'Bruno Lima', p: 'Baixa', s: 'Caixa de Entrada', c: '', i: '', f: '' }),
      T({ t: 'Mapear processo de abastecimento de filiais', u: '', p: 'Média', s: 'Caixa de Entrada', c: '', i: '', f: '' }),
      T({ t: 'Definir meta de SLA de agendamento', d: 'Propor meta por CD e validar com a gerência.', u: 'Ana Souza', p: 'Média', s: 'Caixa de Entrada', c: 'Melhoria contínua', i: '', f: O(12, 17) }),
      T({ t: 'Chamado TI: coletor com leitor falhando', d: 'Série CT-0012 sem leitura de código de barras.', u: 'Carla Mendes', p: 'Alta', s: 'Bloqueio (Terceiros)', c: 'Chamado', i: O(-5, 8), f: O(3, 17), x: 'Suporte de TI', es: 'Aguardando TI', ch: '10455' }),
      T({ t: 'Relatório semanal de pontualidade', d: 'Enviado à gerência.', u: 'Ana Souza', p: 'Média', s: 'Concluída', c: 'Recebimento', i: O(-14, 8), f: O(-8, 17), ar: 1, dn: O(-8, 16) }),
      T({ t: 'Padronizar mensagem de reagendamento', d: 'Modelo aprovado e em uso.', u: 'Bruno Lima', p: 'Baixa', s: 'Concluída', c: 'Agendamento', i: O(-20, 8), f: O(-12, 17), ar: 1, dn: O(-13, 11) })
    ];
    var daily = [
      { id: id(), t: 'Conferir agenda do dia e docas', d: 'Confirmar vouchers e janelas de recebimento.', u: 'Ana Souza', h: '08:30', dias: '123456', done: hoje },
      { id: id(), t: 'Responder e-mails de agendamento', d: '', u: 'Bruno Lima', h: '10:00', dias: '123456', done: hoje },
      { id: id(), t: 'Atualizar painel de no-show', d: 'Importar o relatório da manhã.', u: 'Bruno Lima', h: '09:00', dias: '12345', done: '' },
      { id: id(), t: 'Enviar lista de notas com risco fiscal', d: '', u: 'Carla Mendes', h: '10:30', dias: '135', done: '' },
      { id: id(), t: 'Acompanhar chamados em aberto', d: 'Atualizar o status da tratativa de cada chamado.', u: 'Carla Mendes', h: '15:00', dias: '123456', done: '' },
      { id: id(), t: 'Fechamento do dia: pendências para amanhã', d: '', u: 'Ana Souza', h: '17:00', dias: '12345', done: '' }
    ];
    var occ = [
      { id: id(), t: 'Avaria em 3 volumes da NF 48213', d: 'Carga recebida com caixas amassadas. Registrado no canhoto e fotografado.', w: O(-2, 10, 20), k: 'Avaria', g: 'Média', l: 'CD Nordeste 1 · doca 4', e: 'Conferente, motorista', cm: [] },
      { id: id(), t: 'Falha de sincronização no sistema de pátio', d: 'Check-in não refletiu por 40 minutos. Normalizado após reinício.', w: O(-1, 14), k: 'Falha de sistema', g: 'Alta', l: 'CD Sudeste 1', e: 'Time de TI', cm: [] },
      { id: id(), t: 'Divergência de quantidade na NF 47995', d: 'Nota com 120 un., recebidas 118. Aberto chamado ao fornecedor.', w: O(-5, 16, 5), k: 'Divergência de NF', g: 'Baixa', l: 'CD Sul', e: 'Conferente', cm: [] }
    ];
    return { cfg: cfg, tasks: tasks, daily: daily, occ: occ };
  }
  var KEYS = ['tasks', 'daily', 'occ'];
  var db = CTStore.get('tarefas', null);
  if (!db) { db = gerar(); CTStore.set('tarefas', db); }
  window.__GAS = {
    getData: function () { return db; },
    applyChanges: function (json) {
      var ch = JSON.parse(json);
      KEYS.forEach(function (k) {
        if (!ch[k]) return;
        var del = {}; (ch[k].del || []).forEach(function (i) { del[i] = 1; });
        db[k] = db[k].filter(function (r) { return !del[r.id]; });
        (ch[k].up || []).forEach(function (r) { var i = db[k].findIndex(function (x) { return x.id === r.id; }); if (i < 0) db[k].push(r); else db[k][i] = r; });
      });
      if (ch.cfg) db.cfg = ch.cfg;
      CTStore.set('tarefas', db);
      return true;
    }
  };
})();
