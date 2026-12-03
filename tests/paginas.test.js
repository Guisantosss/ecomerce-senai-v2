// Confere as páginas do site: mesmo menu, mesmo rodapé e links para arquivos que existem. Roda sem internet.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..");
const paginas = fs.readdirSync(raiz).filter((nome) => nome.endsWith(".html"));
const ler = (pagina) => fs.readFileSync(path.join(raiz, pagina), "utf8");

// Recorta um trecho da página. A marca da página atual no menu (aria-current) é a única diferença permitida.
function trecho(pagina, inicio, fim) {
  const html = ler(pagina);
  const de = html.indexOf(inicio);
  const ate = html.indexOf(fim, de);
  assert.ok(de >= 0 && ate > de, `${pagina} não tem ${inicio}`);
  return html.slice(de, ate).replace(/ aria-current="page"/g, "");
}

test("o site tem mais de uma página", () => {
  assert.ok(paginas.includes("index.html") && paginas.length > 1);
});

test("todas as páginas têm o mesmo cabeçalho", () => {
  const modelo = trecho("index.html", '<header class="cabecalho">', "</header>");
  for (const pagina of paginas) assert.equal(trecho(pagina, '<header class="cabecalho">', "</header>"), modelo, pagina);
});

test("todas as páginas têm o mesmo rodapé", () => {
  const modelo = trecho("index.html", '<footer class="rodape">', "</footer>");
  for (const pagina of paginas) assert.equal(trecho(pagina, '<footer class="rodape">', "</footer>"), modelo, pagina);
});

test("todas as páginas têm a mesma janela de login", () => {
  const modelo = trecho("index.html", '<dialog id="login"', "</dialog>");
  for (const pagina of paginas) assert.equal(trecho(pagina, '<dialog id="login"', "</dialog>"), modelo, pagina);
});

test("cada página, menos a inicial, marca o próprio link no menu", () => {
  for (const pagina of paginas.filter((p) => p !== "index.html")) {
    assert.match(ler(pagina), new RegExp(`href="${pagina}" aria-current="page"`), pagina);
  }
});

test("links e imagens apontam para arquivos que existem", () => {
  for (const pagina of paginas) {
    for (const [, alvo] of ler(pagina).matchAll(/(?:href|src)="(?!https?:|#)([^"#?]+)/g)) {
      assert.ok(fs.existsSync(path.join(raiz, alvo)), `${pagina} aponta para ${alvo}, que não existe`);
    }
  }
});
