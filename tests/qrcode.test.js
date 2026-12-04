// QR code do pedido. O último teste chama a API de verdade.
const test = require("node:test");
const assert = require("node:assert/strict");
const Carrinho = require("../js/carrinho.js");
const QrCode = require("../js/qrcode.js");

const fone = { id: 2, title: "Fone", thumbnail: "fone.webp", category: "mobile-accessories", price: 20, discountPercentage: 0, stock: 50 };

test("o resumo do pedido traz número, itens, total e o aviso de simulação", () => {
  const itens = Carrinho.mudar(Carrinho.adicionar([], fone), 2, 3);
  const texto = Carrinho.resumo(itens, 123456);
  assert.match(texto, /pedido 123456/);
  assert.match(texto, /3 itens/);
  assert.match(texto, /US\$\s60,00/);
  assert.match(texto, /simulado/);
  assert.match(Carrinho.resumo(Carrinho.adicionar([], fone), 1), /1 item,/);
});

test("com a entrega, o resumo mostra o frete e soma no total", () => {
  const itens = Carrinho.adicionar([], fone);
  const texto = Carrinho.resumo(itens, 7, { nome: "Expressa", centavos: 1250 });
  assert.match(texto, /entrega expressa US\$\s12,50/);
  assert.match(texto, /total US\$\s32,50/);
});

test("o endereço leva o texto inteiro, com acento e símbolo", () => {
  const texto = "Gôndola, pedido 1: total US$ 9,99 & mais";
  const endereco = new URL(QrCode.endereco(texto));
  assert.equal(endereco.origin + endereco.pathname, QrCode.BASE);
  assert.equal(endereco.searchParams.get("data"), texto);
  assert.equal(endereco.searchParams.get("size"), "400x400");
});

test("a API devolve a imagem do QR code", async () => {
  const resposta = await fetch(QrCode.endereco("Gôndola, teste"), { signal: AbortSignal.timeout(10000) });
  assert.equal(resposta.status, 200);
  assert.equal(resposta.headers.get("content-type"), "image/png");
  assert.ok((await resposta.arrayBuffer()).byteLength > 100);
});
