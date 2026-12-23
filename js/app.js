(function (B) {
  var loja = B.loja;
  var catalogo = B.cervejas;
  var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  var CHAVE_IDADE = 'barrilTorto.maiorDeIdade';
  var obterStorage = function () { return window.localStorage; };

  var carrinho = loja.carregar(obterStorage, catalogo);
  var selecionada = catalogo[0].id;
  var avisoStorage = false;

  function $(id) { return document.getElementById(id); }
  function reais(centavos) { return moeda.format(centavos / 100); }

  function criar(tag, classe, texto) {
    var no = document.createElement(tag);
    if (classe) { no.className = classe; }
    if (texto !== undefined) { no.textContent = texto; }
    return no;
  }

  function botao(texto, classe, rotulo, acao) {
    var b = criar('button', classe, texto);
    b.type = 'button';
    if (rotulo) { b.setAttribute('aria-label', rotulo); }
    b.addEventListener('click', acao);
    return b;
  }

  /* Regiões aria-live: dentro do diálogo aberto, o restante da página fica inerte. */
  function anunciar(mensagem) {
    var alvo = $('gaveta').open ? $('aviso-gaveta') : $('aviso');
    alvo.textContent = '';
    window.setTimeout(function () { alvo.textContent = mensagem; }, 30);
  }

  /* ---------- Verificação de idade ---------- */
  function iniciarIdade() {
    var porta = $('porta');
    var verificado = false;
    try { verificado = obterStorage().getItem(CHAVE_IDADE) === 'sim'; } catch (e) { /* sem armazenamento: pergunta de novo */ }
    if (verificado) { return; }

    porta.addEventListener('cancel', function (e) { e.preventDefault(); });
    porta.addEventListener('close', function () { if (!verificado) { porta.showModal(); } });
    $('sou-maior').addEventListener('click', function () {
      verificado = true;
      try { obterStorage().setItem(CHAVE_IDADE, 'sim'); } catch (e) { /* vale só nesta visita */ }
      porta.close();
    });
    $('sou-menor').addEventListener('click', function () {
      $('recado-menor').textContent = 'Este site é só para maiores de 18 anos. Feche a página e volte quando puder.';
    });
    porta.showModal();
  }

  /* ---------- Régua de cor e amargor ---------- */
  var EBC_MIN = 4;
  var EBC_MAX = 120;
  var IBU_MAX = 70;
  function posicaoEbc(ebc) { return Math.log(ebc / EBC_MIN) / Math.log(EBC_MAX / EBC_MIN) * 100; }

  function montarRegua() {
    var campo = $('campo');
    catalogo.forEach(function (c) {
      var rotulo = c.nome + ', ' + c.estilo + ', cor ' + c.ebc + ' EBC, amargor ' + c.ibu + ' IBU';
      var ponto = botao(c.curto, 'ponto', rotulo, function () { selecionar(c.id); });
      ponto.dataset.id = c.id;
      ponto.title = c.nome;
      ponto.style.left = posicaoEbc(c.ebc) + '%';
      ponto.style.bottom = (c.ibu / IBU_MAX * 100) + '%';
      ponto.style.background = c.fundo;
      ponto.style.color = c.tinta;
      campo.appendChild(ponto);
    });
    [4, 8, 20, 40, 80].forEach(function (v) {
      var marca = criar('span', '', String(v));
      marca.style.left = posicaoEbc(v) + '%';
      $('eixo-ebc').appendChild(marca);
    });
    [0, 20, 40, 60].forEach(function (v) {
      var marca = criar('span', '', String(v));
      marca.style.bottom = (v / IBU_MAX * 100) + '%';
      $('eixo-ibu').appendChild(marca);
    });
    mostrarEscolha();
  }

  function selecionar(id) {
    selecionada = id;
    mostrarEscolha();
  }

  function mostrarEscolha() {
    var c = loja.buscar(catalogo, selecionada);
    document.querySelectorAll('.ponto').forEach(function (p) {
      p.setAttribute('aria-pressed', String(p.dataset.id === selecionada));
    });
    var caixa = $('escolha');
    var corpo = criar('div');
    corpo.appendChild(criar('h3', '', c.nome));
    corpo.appendChild(criar('p', 'ficha', c.estilo + ', ' + numero.format(c.abv) + '% de álcool, ' + c.ibu + ' IBU, ' + c.ebc + ' EBC'));
    corpo.appendChild(criar('p', '', c.notas));
    corpo.appendChild(botao('Adicionar ' + reais(c.preco), 'botao', 'Adicionar ' + c.nome + ' ao carrinho, ' + reais(c.preco), function () { adicionar(c.id); }));
    caixa.replaceChildren(B.lata(c), corpo);
  }

  /* ---------- Catálogo ---------- */
  function montarCatalogo() {
    var lista = $('prateleira');
    catalogo.forEach(function (c) {
      var item = criar('li', 'cerveja');
      item.dataset.id = c.id;

      var palco = criar('div', 'palco');
      palco.style.background = c.fundo === '#F3F5F7' ? '#1B3A8C' : '#FFFFFF';
      palco.appendChild(B.lata(c));

      var corpo = criar('div', 'descricao');
      corpo.appendChild(criar('h3', '', c.nome));
      corpo.appendChild(criar('p', 'estilo', c.estilo));
      corpo.appendChild(criar('p', '', c.notas));

      var dados = criar('dl', 'dados');
      [['Álcool', numero.format(c.abv) + '%'], ['Amargor', c.ibu + ' IBU'], ['Cor', c.ebc + ' EBC'], ['Volume', c.volume + ' ml']]
        .forEach(function (par) {
          var grupo = criar('div');
          grupo.appendChild(criar('dt', '', par[0]));
          grupo.appendChild(criar('dd', '', par[1]));
          dados.appendChild(grupo);
        });
      corpo.appendChild(dados);

      var compra = criar('div', 'compra');
      compra.appendChild(criar('strong', 'preco', reais(c.preco)));
      compra.appendChild(botao('Adicionar', 'botao', 'Adicionar ' + c.nome + ' ao carrinho', function () { adicionar(c.id); }));
      corpo.appendChild(compra);

      item.append(palco, corpo);
      lista.appendChild(item);
    });
  }

  function aplicarFiltros() {
    var visiveis = loja.filtrar(catalogo, $('filtro-familia').value, $('filtro-forca').value)
      .map(function (c) { return c.id; });
    document.querySelectorAll('.cerveja').forEach(function (item) {
      item.hidden = visiveis.indexOf(item.dataset.id) === -1;
    });
    document.querySelectorAll('.ponto').forEach(function (p) {
      p.classList.toggle('fora', visiveis.indexOf(p.dataset.id) === -1);
    });
    $('vazio').hidden = visiveis.length > 0;
    var frase = visiveis.length === 1 ? '1 cerveja na prateleira' : visiveis.length + ' cervejas na prateleira';
    $('contagem').textContent = frase;
  }

  /* ---------- Carrinho ---------- */
  function atualizar(novo, mensagem) {
    carrinho = novo;
    var salvou = loja.salvar(obterStorage, carrinho);
    desenharCarrinho();
    if (!salvou && !avisoStorage) {
      avisoStorage = true;
      mensagem += ' Seu navegador não deixou salvar o carrinho; ele vale só nesta visita.';
    }
    anunciar(mensagem);
  }

  function adicionar(id) {
    var c = loja.buscar(catalogo, id);
    var qtd = loja.quantidadeDe(carrinho, id);
    if (qtd >= loja.MAX_QTD) {
      anunciar('Limite de ' + loja.MAX_QTD + ' unidades de ' + c.nome + '.');
      return;
    }
    atualizar(loja.definir(carrinho, id, qtd + 1), c.nome + ' no carrinho: ' + (qtd + 1) + '.');
  }

  function mudar(id, delta, acao) {
    var c = loja.buscar(catalogo, id);
    var qtd = loja.quantidadeDe(carrinho, id) + delta;
    atualizar(loja.definir(carrinho, id, qtd), qtd > 0 ? c.nome + ': ' + Math.min(qtd, loja.MAX_QTD) + '.' : c.nome + ' saiu do carrinho.');
    /* A lista é redesenhada: devolve o foco ao controle equivalente. */
    var alvo = document.querySelector('[data-foco="' + acao + '-' + id + '"]');
    if (!alvo || alvo.disabled) { alvo = document.querySelector('[data-foco="menos-' + id + '"]') || $('fechar-gaveta'); }
    alvo.focus();
  }

  function remover(id) {
    var c = loja.buscar(catalogo, id);
    atualizar(loja.definir(carrinho, id, 0), c.nome + ' saiu do carrinho.');
    $('fechar-gaveta').focus();
  }

  function desenharCarrinho() {
    var t = loja.totais(carrinho, catalogo);
    $('contador').textContent = String(t.unidades);
    $('abrir-carrinho').setAttribute('aria-label', 'Abrir carrinho, ' + t.unidades + (t.unidades === 1 ? ' item' : ' itens'));

    var lista = $('itens');
    lista.replaceChildren();
    carrinho.forEach(function (item) {
      var c = loja.buscar(catalogo, item.id);
      var li = criar('li', 'item');
      var nome = criar('div', 'item-nome');
      nome.append(criar('strong', '', c.nome), criar('span', '', reais(c.preco) + ' cada'));

      var passo = criar('div', 'passo');
      var menos = botao('−', '', 'Tirar uma ' + c.nome, function () { mudar(c.id, -1, 'menos'); });
      var mais = botao('+', '', 'Mais uma ' + c.nome, function () { mudar(c.id, 1, 'mais'); });
      menos.dataset.foco = 'menos-' + c.id;
      mais.dataset.foco = 'mais-' + c.id;
      mais.disabled = item.qtd >= loja.MAX_QTD;
      passo.append(menos, criar('span', '', String(item.qtd)), mais);

      li.append(
        nome,
        criar('strong', 'item-valor', reais(c.preco * item.qtd)),
        passo,
        botao('Remover', 'link', 'Remover ' + c.nome, function () { remover(c.id); })
      );
      lista.appendChild(li);
    });

    var vazio = t.unidades === 0;
    $('carrinho-vazio').hidden = !vazio;
    $('rodape-gaveta').hidden = vazio;
    $('subtotal').textContent = reais(t.subtotal);
    $('frete').textContent = t.frete === 0 ? 'Grátis' : reais(t.frete);
    $('total').textContent = reais(t.total);
    $('meta-frete').textContent = t.faltaParaGratis > 0
      ? 'Faltam ' + reais(t.faltaParaGratis) + ' para o frete demonstrativo sair grátis.'
      : 'Você ganhou frete demonstrativo grátis.';
  }

  function mostrarVista(resumo) {
    $('vista-carrinho').hidden = resumo;
    $('vista-resumo').hidden = !resumo;
    $('titulo-gaveta').textContent = resumo ? 'Resumo do pedido' : 'Seu carrinho';
  }

  function finalizar() {
    var t = loja.totais(carrinho, catalogo);
    var lista = $('resumo-itens');
    lista.replaceChildren();
    carrinho.forEach(function (item) {
      var c = loja.buscar(catalogo, item.id);
      lista.appendChild(criar('li', '', item.qtd + ' × ' + c.nome + ': ' + reais(c.preco * item.qtd)));
    });
    $('resumo-total').textContent = 'Frete: ' + (t.frete === 0 ? 'grátis' : reais(t.frete)) + '. Total: ' + reais(t.total) + '.';
    mostrarVista(true);
    $('titulo-gaveta').focus();
    anunciar('Resumo do pedido. Demonstração: nada foi comprado.');
  }

  function iniciarGaveta() {
    var gaveta = $('gaveta');
    $('abrir-carrinho').addEventListener('click', function () {
      mostrarVista(false);
      gaveta.showModal();
    });
    $('fechar-gaveta').addEventListener('click', function () { gaveta.close(); });
    gaveta.addEventListener('click', function (e) { if (e.target === gaveta) { gaveta.close(); } });
    gaveta.addEventListener('close', function () { $('abrir-carrinho').focus(); });
    $('finalizar').addEventListener('click', finalizar);
    $('voltar').addEventListener('click', function () {
      mostrarVista(false);
      $('finalizar').focus();
    });
  }

  /* Mantém Tab dentro do diálogo aberto. */
  function prenderFoco(dialogo) {
    dialogo.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') { return; }
      var focaveis = Array.prototype.filter.call(
        dialogo.querySelectorAll('button:not([disabled]), a[href]'),
        function (no) { return no.getClientRects().length > 0; }
      );
      if (!focaveis.length) { return; }
      var primeiro = focaveis[0];
      var ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && (document.activeElement === primeiro || focaveis.indexOf(document.activeElement) === -1)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    });
  }

  ['rua-sem-prumo', 'tombo-de-lupulo', 'azedinha-manca'].forEach(function (id) {
    $('trio').appendChild(B.lata(loja.buscar(catalogo, id)));
  });
  montarRegua();
  montarCatalogo();
  aplicarFiltros();
  desenharCarrinho();
  iniciarGaveta();
  prenderFoco($('porta'));
  prenderFoco($('gaveta'));
  iniciarIdade();

  $('filtro-familia').addEventListener('change', aplicarFiltros);
  $('filtro-forca').addEventListener('change', aplicarFiltros);
  $('limpar').addEventListener('click', function () {
    $('filtro-familia').value = 'todas';
    $('filtro-forca').value = 'todas';
    aplicarFiltros();
    $('filtro-familia').focus();
  });
})(window.BARRIL);
