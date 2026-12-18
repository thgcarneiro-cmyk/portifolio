/* Gerador mínimo de PDF (só texto) para criar documentos fictícios de demonstração. */
window.CTPdf = (function () {
  var esc = function (x) { return String(x).replace(/[^\x20-\xFF]/g, '?').replace(/[()\\]/g, '\\$&'); };
  /* itens: [{x, y, s, size}] com y em pontos a partir da base da página (A4: 595 x 842) */
  function make(itens) {
    var c = ''; itens.forEach(function (i) { c += 'BT /F1 ' + (i.size || 10) + ' Tf ' + i.x + ' ' + i.y + ' Td (' + esc(i.s) + ') Tj ET\n'; });
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream'];
    var out = '%PDF-1.4\n', off = [];
    objs.forEach(function (o, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(function (o) { return String(o).padStart(10, '0') + ' 00000 n \n'; }).join('') +
      'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    var u = new Uint8Array(out.length); for (var k = 0; k < out.length; k++) u[k] = out.charCodeAt(k) & 255; return u;
  }
  return { make: make };
})();
