/* Regras do carrinho e dos filtros: funções puras, sem DOM. Valores em centavos. */
var BARRIL = typeof window !== 'undefined' ? (window.BARRIL || {}) : {};

(function (api) {
  var CHAVE = 'barrilTorto.carrinho.v1';
  var MAX_QTD = 24;
  var FRETE = 1890;
  var FRETE_GRATIS = 15000;

  function buscar(catalogo, id) {
    for (var i = 0; i < catalogo.length; i++) {
      if (catalogo[i].id === id) { return catalogo[i]; }
    }
    return null;
  }

  function quantidadeDe(itens, id) {
    var item = buscar(itens, id);
    return item ? item.qtd : 0;
  }

  /* Define a quantidade de um item; zero ou menos remove. */
  function definir(itens, id, qtd) {
    var valor = Math.min(MAX_QTD, Math.floor(qtd));
    var existe = false;
    var novo = [];
    itens.forEach(function (item) {
      if (item.id !== id) { novo.push(item); return; }
      existe = true;
      if (valor > 0) { novo.push({ id: id, qtd: valor }); }
    });
    if (!existe && valor > 0) { novo.push({ id: id, qtd: valor }); }
    return novo;
  }

  /* Aceita apenas itens conhecidos, com quantidade inteira e positiva. */
  function interpretar(texto, catalogo) {
    var dados;
    try { dados = JSON.parse(texto); } catch (e) { return []; }
    if (!Array.isArray(dados)) { return []; }
    return dados.reduce(function (itens, bruto) {
      if (!bruto || typeof bruto.id !== 'string' || !buscar(catalogo, bruto.id)) { return itens; }
      if (!Number.isInteger(bruto.qtd) || bruto.qtd < 1) { return itens; }
      return definir(itens, bruto.id, quantidadeDe(itens, bruto.id) + bruto.qtd);
    }, []);
  }

  function carregar(obterStorage, catalogo) {
    try {
      var texto = obterStorage().getItem(CHAVE);
      return texto === null ? [] : interpretar(texto, catalogo);
    } catch (e) { return []; }
  }

  function salvar(obterStorage, itens) {
    try {
      obterStorage().setItem(CHAVE, JSON.stringify(itens));
      return true;
    } catch (e) { return false; }
  }

  function totais(itens, catalogo) {
    var subtotal = 0;
    var unidades = 0;
    itens.forEach(function (item) {
      var cerveja = buscar(catalogo, item.id);
      if (!cerveja) { return; }
      subtotal += cerveja.preco * item.qtd;
      unidades += item.qtd;
    });
    var frete = unidades === 0 || subtotal >= FRETE_GRATIS ? 0 : FRETE;
    return {
      unidades: unidades,
      subtotal: subtotal,
      frete: frete,
      total: subtotal + frete,
      faltaParaGratis: Math.max(0, FRETE_GRATIS - subtotal)
    };
  }

  function intensidade(cerveja) {
    if (cerveja.abv < 5) { return 'leve'; }
    return cerveja.abv < 6.5 ? 'media' : 'forte';
  }

  function filtrar(catalogo, familia, forca) {
    return catalogo.filter(function (c) {
      return (familia === 'todas' || c.familia === familia) &&
        (forca === 'todas' || intensidade(c) === forca);
    });
  }

  api.loja = {
    CHAVE: CHAVE, MAX_QTD: MAX_QTD, FRETE: FRETE, FRETE_GRATIS: FRETE_GRATIS,
    buscar: buscar, quantidadeDe: quantidadeDe, definir: definir, interpretar: interpretar,
    carregar: carregar, salvar: salvar, totais: totais, intensidade: intensidade, filtrar: filtrar
  };
})(BARRIL);

if (typeof module !== 'undefined') { module.exports = BARRIL.loja; }
