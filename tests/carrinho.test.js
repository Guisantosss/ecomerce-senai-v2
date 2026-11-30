// Regras do carrinho. Rodam sem internet.
const test = require("node:test");
const assert = require("node:assert/strict");
const Carrinho = require("../js/carrinho.js");

const batom = { id: 1, title: "Batom", thumbnail: "batom.webp", category: "beauty", price: 9.99, discountPercentage: 7.17, stock: 2 };
const fone = { id: 2, title: "Fone", thumbnail: "fone.webp", category: "mobile-accessories", price: 20, discountPercentage: 0, stock: 50 };

test("produto novo entra com 1 unidade e o preço com desconto", () => {
  const itens = Carrinho.adicionar([], batom);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].quantidade, 1);
  assert.equal(itens[0].centavos, 927);
});

test("o mesmo produto de novo soma na quantidade, sem repetir a linha", () => {
  const itens = Carrinho.adicionar(Carrinho.adicionar([], fone), fone);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].quantidade, 2);
});

test("a quantidade não passa do estoque", () => {
  let itens = [];
  for (let i = 0; i < 5; i++) itens = Carrinho.adicionar(itens, batom);
  assert.equal(itens[0].quantidade, 2);
  assert.equal(Carrinho.mudar(itens, 1, 10)[0].quantidade, 2);
});

test("produto esgotado não entra", () => {
  assert.deepEqual(Carrinho.adicionar([], { ...batom, stock: 0 }), []);
});

test("quantidade zero tira o item e não mexe nos outros", () => {
  const itens = Carrinho.adicionar(Carrinho.adicionar([], batom), fone);
  const sobrou = Carrinho.mudar(itens, 1, 0);
  assert.deepEqual(sobrou.map((i) => i.id), [2]);
});

test("conta as unidades e soma o total em centavos", () => {
  const itens = Carrinho.mudar(Carrinho.adicionar(Carrinho.adicionar([], batom), fone), 2, 3);
  assert.equal(Carrinho.contar(itens), 4);
  assert.equal(Carrinho.somar(itens), 927 + 3 * 2000);
  assert.match(Carrinho.preco(Carrinho.somar(itens)), /^US\$\s69,27$/);
});

test("sem armazenamento no navegador, o carrinho começa vazio e não quebra", () => {
  assert.deepEqual(Carrinho.ler(), []);
  assert.doesNotThrow(() => Carrinho.guardar([]));
});
