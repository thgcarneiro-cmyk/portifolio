/* Cria vouchers de transporte fictícios (PDF) no navegador e envia para o gerador, como se o usuário os tivesse anexado. */
(function () {
  function dv(b, pesos) { var s = 0; for (var i = 0; i < b.length; i++) s += (+b[i]) * pesos[i]; var r = s % 11; return r < 2 ? 0 : 11 - r; }
  function cnpj(n) {
    var b = '98' + String(100000 + (n * 7919) % 900000).slice(0, 6) + '0001';
    var d1 = dv(b, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]), d2 = dv(b + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]), t = b + d1 + d2;
    return t.slice(0, 2) + '.' + t.slice(2, 5) + '.' + t.slice(5, 8) + '/' + t.slice(8, 12) + '-' + t.slice(12);
  }
  function dataBR(dias) { var d = new Date(); d.setDate(d.getDate() + dias); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function voucher(num, cd, dias, transp, nfs, vol) {
    var it = [{ x: 56, y: 790, s: 'VOUCHER No ' + num, size: 16 }, { x: 56, y: 770, s: 'DOCUMENTO FICTÍCIO · DEMONSTRAÇÃO CONTROL TOWER', size: 8 }];
    [['CD de Entrega', cd], ['Data de Entrega', dataBR(dias)], ['Nome do Transportador', transp], ['No Total de NFs', String(nfs.length)], ['No Total de Volumes', String(vol)]].forEach(function (p, i) {
      it.push({ x: 56, y: 730 - i * 20, s: p[0], size: 10 }); it.push({ x: 220, y: 730 - i * 20, s: p[1], size: 10 });
    });
    it.push({ x: 56, y: 600, s: 'CNPJ', size: 9 }); it.push({ x: 150, y: 600, s: 'Fornecedor', size: 9 }); it.push({ x: 400, y: 600, s: 'Nota', size: 9 }); it.push({ x: 480, y: 600, s: 'Emissão', size: 9 });
    nfs.forEach(function (n, i) {
      var y = 580 - i * 18;
      it.push({ x: 56, y: y, s: cnpj(n[2]), size: 9 }); it.push({ x: 150, y: y, s: n[0], size: 9 });
      it.push({ x: 400, y: y, s: String(n[1]), size: 9 }); it.push({ x: 480, y: y, s: dataBR(-n[3]), size: 9 });
    });
    return CTPdf.make(it);
  }
  window.carregarExemplos = function () {
    var a = voucher('48213', '009 - CT-NE3 Salvador', 3, 'TRANSLOG RAPIDO LTDA', [['VELTRIX AUTOPECAS LTDA', 118204, 3, 4], ['VELTRIX AUTOPECAS LTDA', 118377, 3, 4], ['FREIOTEC SISTEMAS DE FREIO LTDA', 40911, 8, 5], ['CAPFORTE CAPACETES INDUSTRIA LTDA', 77520, 2, 6]], 118);
    var b = voucher('48217', '013 - CT-SE1 Campinas', 5, 'TRANSLOG RAPIDO LTDA', [['ALFAMOTO COMPONENTES LTDA', 90331, 14, 4], ['HORIZONTE BATERIAS LTDA', 22108, 13, 4], ['IMPERIAL FILTROS LTDA', 55672, 15, 4]], 76);
    adicionarArquivos([new File([a], 'voucher_48213_CT-NE3.pdf', { type: 'application/pdf' }), new File([b], 'voucher_48217_CT-SE1.pdf', { type: 'application/pdf' })]);
  };
})();
