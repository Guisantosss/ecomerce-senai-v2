// Conta de exercício. Roda sem internet, com um armazenamento de mentira no lugar do localStorage.
const test = require("node:test");
const assert = require("node:assert/strict");
const Conta = require("../js/conta.js");

// Troca o localStorage por um falso durante o teste e devolve o original no fim.
function armazenamentoFalso(t) {
  const dados = new Map();
  const falso = {
    dados,
    getItem: (chave) => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, String(valor)),
    removeItem: (chave) => dados.delete(chave),
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { value: falso, configurable: true, writable: true });
  t.after(() => (original ? Object.defineProperty(globalThis, "localStorage", original) : delete globalThis.localStorage));
  return falso;
}

test("o primeiro nome sai do e-mail", () => {
  assert.equal(Conta.primeiroNome("ana.lima@exemplo.com"), "Ana");
  assert.equal(Conta.primeiroNome("JOAO_99@exemplo.com"), "Joao");
  assert.equal(Conta.primeiroNome("érica-souza@exemplo.com"), "Érica");
  assert.equal(Conta.primeiroNome("12345@exemplo.com"), "");
});

test("entrar guarda só o e-mail, e sair apaga", (t) => {
  const falso = armazenamentoFalso(t);
  Conta.entrar("  Ana.Lima@Exemplo.com ");
  assert.deepEqual(Object.keys(JSON.parse([...falso.dados.values()][0])), ["email"]);
  assert.deepEqual(Conta.ler(), { email: "ana.lima@exemplo.com" });
  Conta.sair();
  assert.equal(Conta.ler(), null);
});

test("dado estranho no armazenamento não quebra a página", (t) => {
  const falso = armazenamentoFalso(t);
  falso.setItem("gondola-conta", "{quebrado");
  assert.equal(Conta.ler(), null);
  falso.setItem("gondola-conta", JSON.stringify({ email: 42 }));
  assert.equal(Conta.ler(), null);
});
