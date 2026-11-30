// Liga o carrinho à tela: botão flutuante, aviso de produto adicionado e gaveta com os itens.
const gaveta = $("#carrinho");
const recado = $("#recado");
const contador = $("#contador");
let itens = Carrinho.ler();
let sumirRecado;

function salvar(novos) {
  itens = novos;
  Carrinho.guardar(itens);
  desenharCarrinho();
}

function desenharCarrinho() {
  contador.textContent = Carrinho.contar(itens);
  $("#itens").replaceChildren(...itens.map(criarItem));
  $("#total").textContent = Carrinho.preco(Carrinho.somar(itens));
  $("#carrinho-vazio").hidden = itens.length > 0;
  $("#fechamento").hidden = itens.length === 0;
}

function criarItem(item) {
  const linha = clonar("#modelo-item");
  const img = $("img", linha);
  const mais = $("[name=mais]", linha);

  linha.dataset.id = item.id;
  linha.dataset.cor = CATEGORIAS[item.categoria].cor;
  img.onerror = () => img.remove();
  img.src = item.foto;
  $(".nome", linha).textContent = item.nome;
  $(".preco-item", linha).textContent = Carrinho.preco(item.centavos * item.quantidade);
  $(".numero", linha).textContent = item.quantidade;
  $("[name=menos]", linha).setAttribute("aria-label", `Diminuir a quantidade de ${item.nome}`);
  mais.setAttribute("aria-label", `Aumentar a quantidade de ${item.nome}`);
  mais.disabled = item.quantidade >= item.estoque;
  $("[name=tirar]", linha).setAttribute("aria-label", `Tirar ${item.nome} do carrinho`);
  return linha;
}

function avisar(texto) {
  recado.textContent = texto;
  recado.classList.add("mostrar");
  clearTimeout(sumirRecado);
  sumirRecado = setTimeout(() => recado.classList.remove("mostrar"), 2500);
}

// Chamada pelos botões de adicionar do card e dos detalhes (js/app.js).
function colocarNoCarrinho(produto) {
  const antes = Carrinho.contar(itens);
  salvar(Carrinho.adicionar(itens, produto));
  if (Carrinho.contar(itens) === antes) {
    avisar(`Todo o estoque de ${produto.title} já está no carrinho.`);
    return;
  }
  avisar(`${produto.title} foi para o carrinho.`);
  contador.classList.add("pulou");
}

function abrirCarrinho() {
  recado.classList.remove("mostrar");
  janela.close();
  gaveta.showModal();
}

$("#ver-carrinho").addEventListener("click", abrirCarrinho);
contador.addEventListener("animationend", () => contador.classList.remove("pulou"));

// Botões de quantidade. A lista é redesenhada a cada mudança, então o foco volta ao botão equivalente.
$("#itens").addEventListener("click", ({ target }) => {
  const botao = target.closest("button");
  if (!botao) return;
  const id = Number(botao.closest("li").dataset.id);
  const { quantidade } = itens.find((item) => item.id === id);
  const nova = { menos: quantidade - 1, mais: quantidade + 1, tirar: 0 }[botao.name];
  salvar(Carrinho.mudar(itens, id, nova));
  ($(`[data-id="${id}"] [name="${botao.name}"]:enabled`, gaveta) ?? $(".fechar", gaveta)).focus();
});

desenharCarrinho();
