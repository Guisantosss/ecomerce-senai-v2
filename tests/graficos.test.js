// Dados dos gráficos. O último teste chama a API de verdade.
const test = require("node:test");
const assert = require("node:assert/strict");
const Api = require("../js/api.js");
const { CATEGORIAS, precoFinal, resumirCategorias } = require("../js/dados.js");

test("o preço final aplica o desconto", () => {
  assert.equal(precoFinal({ price: 200, discountPercentage: 25 }), 150);
  assert.equal(precoFinal({ price: 9.99, discountPercentage: 0 }), 9.99);
});

test("resume por categoria: quantidade, preço médio com desconto e nota média", () => {
  const produtos = [
    { category: "beauty", price: 10, discountPercentage: 50, rating: 4 },
    { category: "beauty", price: 20, discountPercentage: 0, rating: 2 },
    { category: "laptops", price: 100, discountPercentage: 10, rating: 5 },
  ];
  const [beleza, notebooks] = resumirCategorias(produtos);
  assert.deepEqual(beleza, { categoria: "beauty", nome: "Beleza", quantidade: 2, precoMedio: 12.5, notaMedia: 3 });
  assert.equal(notebooks.nome, "Notebooks");
  assert.equal(notebooks.precoMedio, 90);
});

test("categoria sem tradução aparece com o nome da API", () => {
  const [grupo] = resumirCategorias([{ category: "nova", price: 1, discountPercentage: 0, rating: 1 }]);
  assert.equal(grupo.nome, "nova");
});

test("a API manda todos os produtos, e toda categoria tem nome em português", async () => {
  const produtos = await Api.todos();
  assert.ok(produtos.length > 100, `vieram só ${produtos.length}`);
  for (const { categoria } of resumirCategorias(produtos)) assert.ok(Object.hasOwn(CATEGORIAS, categoria), `falta traduzir ${categoria}`);
});
