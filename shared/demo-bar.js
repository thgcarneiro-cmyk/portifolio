/* Barra de demonstração + logo da Control Tower. Incluir no fim do <body>. */
(function () {
  var AZ = '#0B3A5C', AZ2 = '#1E5F8E', VM = '#CB2028';
  window.CT_LOGO = '<svg class="hlogo" viewBox="0 0 900 295" role="img" aria-label="Control Tower" xmlns="http://www.w3.org/2000/svg">' +
    '<g transform="translate(20,10)">' +
    '<path d="M95 275 L120 120 L150 120 L175 275 Z" fill="' + AZ + '"/>' +
    '<rect x="100" y="80" width="70" height="46" rx="6" fill="' + AZ2 + '"/>' +
    '<rect x="112" y="92" width="46" height="14" rx="3" fill="#DCE8F2"/>' +
    '<rect x="132" y="38" width="6" height="44" fill="' + AZ + '"/>' +
    '<circle cx="135" cy="32" r="9" fill="' + VM + '"/>' +
    '<path d="M105 18 Q135 -8 165 18" fill="none" stroke="' + VM + '" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M85 36 Q135 -30 185 36" fill="none" stroke="#6E9CC2" stroke-width="7" stroke-linecap="round"/>' +
    '</g>' +
    '<text x="250" y="140" font-family="Segoe UI,Roboto,Arial,sans-serif" font-weight="800" font-size="112" fill="' + AZ + '" letter-spacing="2">CONTROL</text>' +
    '<text x="252" y="262" font-family="Segoe UI,Roboto,Arial,sans-serif" font-weight="800" font-size="112" fill="' + VM + '" letter-spacing="14">TOWER</text></svg>';
  function logo() { document.querySelectorAll('svg.hlogo').forEach(function (s) { var w = document.createElement('div'); w.innerHTML = window.CT_LOGO; s.replaceWith(w.firstChild); }); }
  function bar() {
    var b = document.createElement('div');
    b.style.cssText = 'background:#FFF6E5;border-bottom:1px solid #F0C36D;color:#6B4A00;font:600 12.5px "Segoe UI",Roboto,Arial,sans-serif;padding:6px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
    b.innerHTML = '<span>🧪 <b>Demonstração</b> · empresa fictícia <b>Control Tower</b> · todos os dados são inventados e ficam só no seu navegador.</span><span style="flex:1"></span>' +
      '<a href="../../index.html" style="color:#0B3A5C">← Portfólio</a>' +
      '<button id="ctReset" style="border:1px solid #0B3A5C;background:#fff;color:#0B3A5C;border-radius:6px;padding:3px 10px;font:600 12px inherit;cursor:pointer">Resetar demo</button>';
    document.body.insertBefore(b, document.body.firstChild);
    document.getElementById('ctReset').onclick = function () { if (confirm('Voltar os dados da demo ao estado original?')) { CTStore.reset(); location.reload(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { bar(); logo(); }); else { bar(); logo(); }
})();
