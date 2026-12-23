/* Latas desenhadas em SVG. Cada rótulo tem um padrão próprio. */
(function (api) {
  var NS = 'http://www.w3.org/2000/svg';
  var serie = 0;

  function el(tag, attrs, pai) {
    var no = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { no.setAttribute(k, attrs[k]); });
    if (pai) { pai.appendChild(no); }
    return no;
  }

  function padrao(tipo, cor, g) {
    var i, j;
    var traco = { fill: 'none', stroke: cor, 'stroke-width': 4 };
    function linha(d) { el('path', Object.assign({ d: d }, traco), g); }
    if (tipo === 'listras') {
      for (i = -40; i < 130; i += 16) { linha('M' + i + ' 196 L' + (i + 34) + ' 146'); }
    } else if (tipo === 'ondas') {
      for (j = 154; j < 196; j += 11) { linha('M0 ' + j + ' q15 -10 30 0 t30 0 t30 0 t30 0'); }
    } else if (tipo === 'bolhas') {
      [[18, 176, 9], [42, 158, 5], [58, 183, 12], [86, 162, 8], [104, 184, 6], [30, 192, 4], [78, 190, 4], [106, 154, 4]]
        .forEach(function (b) { el('circle', { cx: b[0], cy: b[1], r: b[2], fill: cor }, g); });
    } else if (tipo === 'zigue') {
      for (j = 158; j < 200; j += 14) { linha('M0 ' + j + ' l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10'); }
    } else if (tipo === 'xadrez') {
      for (i = 0; i < 10; i++) {
        for (j = 0; j < 4; j++) {
          if ((i + j) % 2 === 0) { el('rect', { x: i * 12, y: 148 + j * 12, width: 12, height: 12, fill: cor }, g); }
        }
      }
    } else {
      for (i = 0; i < 4; i++) { el('circle', Object.assign({ cx: 60, cy: 196, r: 12 + i * 13 }, traco), g); }
    }
  }

  api.lata = function (c) {
    serie += 1;
    var corte = 'corte-lata-' + serie;
    var svg = el('svg', { viewBox: '0 0 120 220', class: 'lata', 'aria-hidden': 'true', focusable: 'false' });
    var corpo = 'M20 14 H100 L116 32 V196 L102 212 H18 L4 196 V32 Z';
    el('path', { d: corpo }, el('clipPath', { id: corte }, el('defs', {}, svg)));
    var g = el('g', { 'clip-path': 'url(#' + corte + ')' }, svg);
    el('rect', { x: 0, y: 0, width: 120, height: 220, fill: c.fundo }, g);
    padrao(c.arte, c.tinta, g);
    el('rect', { x: 0, y: 0, width: 120, height: 32, fill: '#AEB6C2' }, g);
    el('rect', { x: 0, y: 200, width: 120, height: 20, fill: '#AEB6C2' }, g);
    el('rect', { x: 14, y: 32, width: 9, height: 168, fill: '#FFFFFF', opacity: 0.18 }, g);
    el('path', { d: corpo, fill: 'none', stroke: '#17180F', 'stroke-width': 3 }, svg);
    el('rect', { x: 26, y: 7, width: 68, height: 8, rx: 3, fill: '#AEB6C2', stroke: '#17180F', 'stroke-width': 3 }, svg);

    function texto(conteudo, y, tamanho, peso, ajustar) {
      var t = el('text', {
        x: 60, y: y, fill: c.tinta, 'text-anchor': 'middle', 'font-size': tamanho,
        'font-weight': peso, 'font-family': 'Unbounded, sans-serif'
      }, svg);
      if (ajustar) {
        t.setAttribute('textLength', 96);
        t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      t.textContent = conteudo;
    }

    texto('Barril Torto', 52, 9, 600, false);
    var partes = c.nome.split(' ');
    var ultima = partes.pop();
    var primeira = partes.join(' ');
    var giro = svg.childNodes.length;
    texto(primeira, 88, 18, 800, primeira.length > 6);
    texto(ultima, 112, 18, 800, ultima.length > 6);
    /* Nome levemente inclinado, como a marca. */
    var nome = el('g', { transform: 'rotate(-5 60 100)' });
    nome.appendChild(svg.childNodes[giro]);
    nome.appendChild(svg.childNodes[giro]);
    svg.appendChild(nome);
    texto(c.estilo.split(' ')[0], 136, 11, 500, false);
    return svg;
  };
})(window.BARRIL);
