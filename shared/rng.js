/* Números pseudoaleatórios com semente fixa: os dados fictícios são sempre os mesmos. */
window.CTRand = function (seed) {
  var a = seed >>> 0;
  function next() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  return {
    next: next,
    int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    chance: function (p) { return next() < p; }
  };
};
window.CTDate = {
  p2: function (n) { return String(n).padStart(2, '0'); },
  iso: function (d) { var p = CTDate.p2; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); },
  /* data relativa a hoje: dias, hora */
  off: function (dias, hora, min) { var x = new Date(); x.setDate(x.getDate() + dias); x.setHours(hora, min || 0, 0, 0); return CTDate.iso(x); },
  today: function () { return CTDate.iso(new Date()).slice(0, 10); }
};
