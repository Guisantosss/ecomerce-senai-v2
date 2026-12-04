// Cálculo do frete. Roda sem internet.
const test = require("node:test");
const assert = require("node:assert/strict");
const Entrega = require("../js/entrega.js");

const { ESTADOS, LOJAS, distanciaKm, lojaMaisPerto, cotar } = Entrega;

test("distância entre São Paulo e Rio de Janeiro fica perto de 360 km", () => {
  const km = distanciaKm(ESTADOS.SP, ESTADOS.RJ);
  assert.ok(km > 340 && km < 380, `deu ${km}`);
  assert.equal(distanciaKm(ESTADOS.SP, ESTADOS.SP), 0);
});

test("acha a loja mais perto de cada região", () => {
  assert.equal(lojaMaisPerto(ESTADOS.SP).loja.nome, "Loja Paulista");
  assert.equal(lojaMaisPerto(ESTADOS.PB).loja.nome, "Loja Boa Viagem");
  assert.equal(lojaMaisPerto(ESTADOS.RS).loja.nome, "Loja Batel");
});

test("o frete fica mais caro e mais demorado com a distância", () => {
  const [economicaPerto, expressaPerto] = cotar(10);
  const [economicaLonge, expressaLonge] = cotar(2500);
  assert.ok(economicaLonge.centavos > economicaPerto.centavos);
  assert.ok(economicaLonge.dias > economicaPerto.dias);
  assert.ok(expressaPerto.centavos > economicaPerto.centavos);
  assert.ok(expressaPerto.dias < economicaPerto.dias);
  assert.ok(Number.isInteger(economicaLonge.centavos));
});

test("na mesma cidade da loja, a entrega expressa chega no dia seguinte", () => {
  const { km } = lojaMaisPerto(ESTADOS.SP);
  assert.ok(km <= 30);
  assert.equal(cotar(km)[1].dias, 1);
});

test("o prazo vira uma frase", () => {
  assert.equal(Entrega.prazo(1), "Chega amanhã");
  assert.equal(Entrega.prazo(4), "Chega em até 4 dias úteis");
});

test("todos os 27 estados têm coordenadas válidas e todas as lojas têm endereço", () => {
  assert.equal(Object.keys(ESTADOS).length, 27);
  for (const { lat, lon } of Object.values(ESTADOS)) assert.ok(Math.abs(lat) <= 35 && lon < -30 && lon > -75);
  for (const loja of LOJAS) assert.ok(loja.nome && loja.endereco && loja.cidade);
});
