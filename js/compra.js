// Carrinho e compra na tela: botão do carrinho, aviso de produto adicionado, gaveta com os itens e janela de compra.
// Os outros arquivos usam só o que sai no fim: Compra.colocar, Compra.abrirCarrinho e Compra.abrir.
const Compra = (() => {
  const gaveta = $("#carrinho");
  const janela = $("#compra");
  const recado = $("#recado");
  const contador = $("#contador");
  let itens = Carrinho.ler();
  let sumirRecado;
  let compraDoCarrinho = false;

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

  // Põe o produto no carrinho e avisa o que aconteceu.
  function colocar(produto) {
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
    $("#detalhes").close();
    gaveta.showModal();
  }

  function criarResumo(item) {
    const linha = clonar("#modelo-resumo");
    $(".nome", linha).textContent = `${item.quantidade}× ${item.nome}`;
    $(".preco-item", linha).textContent = Carrinho.preco(item.centavos * item.quantidade);
    return linha;
  }

  // Abre a janela de compra com os itens do carrinho ou com um produto só ("Finalizar a compra" nos detalhes).
  function abrirCompra(lista, doCarrinho = false) {
    const numero = Math.floor(100000 + Math.random() * 900000);
    compraDoCarrinho = doCarrinho;
    $("#resumo").replaceChildren(...lista.map(criarResumo));
    $("#total-compra").textContent = Carrinho.preco(Carrinho.somar(lista));
    $("#numero").textContent = numero;
    $("#qr").hidden = false;
    $("#sem-qr").hidden = true;
    $("#qrcode").src = QrCode.endereco(Carrinho.resumo(lista, numero));
    $("#pagar").hidden = false;
    $("#pronto").hidden = true;
    $("#detalhes").close();
    gaveta.close();
    janela.showModal();
  }

  $("#ver-carrinho").addEventListener("click", abrirCarrinho);
  $("#finalizar").addEventListener("click", () => abrirCompra(itens, true));
  contador.addEventListener("animationend", () => contador.classList.remove("pulou"));

  $("#qrcode").addEventListener("error", () => {
    $("#qr").hidden = true;
    $("#sem-qr").hidden = false;
  });

  // A compra feita pelo carrinho esvazia o carrinho. A dos detalhes compra só aquele produto e não mexe nele.
  $("#concluir").addEventListener("click", () => {
    if (compraDoCarrinho) salvar([]);
    $("#pagar").hidden = true;
    $("#pronto").hidden = false;
    $("#pronto h2").focus();
  });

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

  return { colocar, abrirCarrinho, abrir: abrirCompra };
})();
