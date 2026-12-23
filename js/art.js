/* Fotos das cervejas (Unsplash). São ilustrativas: a marca e os produtos são fictícios. */
(function (api) {
  var BASE = 'https://images.unsplash.com/photo-';
  var FOTOS = {
    'rua-sem-prumo': ['1618183479302-1e0aa382c36b', 'Copo alto de cerveja dourada com espuma'],
    'trigo-descalco': ['1558642891-54be180ea339', 'Mão segurando uma taça de cerveja clara e turva'],
    'azedinha-manca': ['1581927903420-941a127cc108', 'Duas taças de cerveja alaranjada diante de barris'],
    'tombo-de-lupulo': ['1725148029785-397acd3c1be3', 'Taça de cerveja âmbar clara sobre o balcão'],
    'ladeira-vermelha': ['1523567830207-96731740fa71', 'Copo de cerveja avermelhada no balcão de um bar'],
    'noite-envergada': ['1581457954431-18ef26091378', 'Copo de cerveja escura com espuma']
  };

  function imagem(id, alt, largura, altura) {
    var img = document.createElement('img');
    img.src = BASE + id + '?auto=format&fit=crop&w=' + largura + '&h=' + altura + '&q=75';
    img.alt = alt;
    img.width = largura;
    img.height = altura;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = 'foto';
    return img;
  }

  api.foto = function (c) {
    return imagem(FOTOS[c.id][0], FOTOS[c.id][1], 480, 600);
  };

  api.fotoAbertura = function () {
    var img = imagem('1651980935475-db8f6cd1c3a4', 'Quatro copos de cerveja, da escura à dourada, numa tábua de degustação', 800, 1000);
    img.loading = 'eager';
    return img;
  };
})(window.BARRIL);
