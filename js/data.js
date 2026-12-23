/* Catálogo demonstrativo. Preços em centavos. */
var BARRIL = typeof window !== 'undefined' ? (window.BARRIL || {}) : {};

BARRIL.cervejas = [
  {
    id: 'rua-sem-prumo', nome: 'Rua Sem Prumo', curto: 'RP', estilo: 'Pilsen', familia: 'claras',
    abv: 4.8, ibu: 22, ebc: 7, volume: 473, preco: 1690,
    notas: 'Pão fresco, flor de lúpulo e um final seco que pede o próximo gole.',
    fundo: '#D98E1F', tinta: '#17180F', arte: 'listras'
  },
  {
    id: 'trigo-descalco', nome: 'Trigo Descalço', curto: 'TD', estilo: 'Witbier', familia: 'claras',
    abv: 5.2, ibu: 14, ebc: 10, volume: 500, preco: 1990,
    notas: 'Casca de laranja, semente de coentro e espuma farta e macia.',
    fundo: '#F3F5F7', tinta: '#1B3A8C', arte: 'ondas'
  },
  {
    id: 'azedinha-manca', nome: 'Azedinha Manca', curto: 'AM', estilo: 'Sour com maracujá', familia: 'acidas',
    abv: 4.2, ibu: 8, ebc: 8, volume: 355, preco: 2190,
    notas: 'Maracujá na cara, acidez limpa e uma pitada de sal no fim.',
    fundo: '#B8CC4A', tinta: '#17180F', arte: 'bolhas'
  },
  {
    id: 'tombo-de-lupulo', nome: 'Tombo de Lúpulo', curto: 'TL', estilo: 'IPA', familia: 'ipa',
    abv: 6.8, ibu: 62, ebc: 18, volume: 473, preco: 2490,
    notas: 'Manga, resina de pinho e amargor firme, sem pedir desculpa.',
    fundo: '#1B3A8C', tinta: '#B8CC4A', arte: 'zigue'
  },
  {
    id: 'ladeira-vermelha', nome: 'Ladeira Vermelha', curto: 'LV', estilo: 'Red Ale', familia: 'maltadas',
    abv: 5.6, ibu: 32, ebc: 34, volume: 500, preco: 2290,
    notas: 'Caramelo, casca de pão tostado e um toque de ameixa.',
    fundo: '#93321F', tinta: '#F3F5F7', arte: 'xadrez'
  },
  {
    id: 'noite-envergada', nome: 'Noite Envergada', curto: 'NE', estilo: 'Stout', familia: 'maltadas',
    abv: 7.5, ibu: 38, ebc: 90, volume: 355, preco: 2690,
    notas: 'Café coado, cacau amargo e corpo cremoso para beber devagar.',
    fundo: '#17180F', tinta: '#D98E1F', arte: 'arcos'
  }
];

if (typeof module !== 'undefined') { module.exports = BARRIL; }
