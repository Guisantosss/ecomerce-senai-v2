// Página inicial: busca, filtro por categoria, cards e janela de detalhes.
(() => {
  const campos = $("#busca").elements;
  const situacao = $("#situacao");
  const prateleira = $("#prateleira");
  const vazio = $("#vazio");
  const falha = $("#falha");
  const janela = $("#detalhes");
  let espera;

  function textoEstoque(estoque) {
    if (estoque === 0) return "Esgotado";
    return estoque <= 10 ? `Só ${estoque} em estoque` : `${estoque} em estoque`;
  }

  // Preenche o que o card e a janela de detalhes têm em comum. Usa textContent: dado da API nunca vira HTML.
  function preencher(modelo, produto, foto) {
    const copia = clonar(modelo);
    const escrever = (seletor, texto) => ($(seletor, copia).textContent = texto);
    const { nome, cor } = CATEGORIAS[produto.category];
    const desconto = Math.round(produto.discountPercentage);
    const img = $("img", copia);

    copia.dataset.cor = cor;
    img.alt = produto.title;
    img.onerror = () => img.remove();
    img.src = foto;
    escrever(".nome", produto.title);
    escrever(".marca", produto.brand ?? nome);
    escrever(".antes s", dinheiro.format(produto.price));
    escrever(".agora", dinheiro.format(precoFinal(produto)));
    escrever(".desconto", `-${desconto}%`);
    escrever(".nota", `Nota ${decimal.format(produto.rating)}`);
    escrever(".estoque", textoEstoque(produto.stock));
    $(".desconto", copia).hidden = desconto < 1;
    $(".antes", copia).hidden = desconto < 1;
    $(".estoque", copia).classList.toggle("acabando", produto.stock <= 10);
    $(".colocar", copia).disabled = produto.stock === 0;
    return copia;
  }

  function criarCard(produto) {
    const card = preencher("#modelo-card", produto, produto.thumbnail);
    const detalhes = $(".botao", card);
    const colocar = $(".colocar", card);
    detalhes.setAttribute("aria-label", `Ver detalhes de ${produto.title}`);
    detalhes.addEventListener("click", () => abrirDetalhes(produto.id));
    colocar.setAttribute("aria-label", `Adicionar ${produto.title} ao carrinho`);
    colocar.addEventListener("click", () => Compra.colocar(produto));
    return card;
  }

  // Busca pelo que estiver digitado ou, sem texto, pela categoria escolhida no filtro.
  async function consultar() {
    clearTimeout(espera);
    const sinal = novoPedido("lista");
    if (campos.termo.value.trim()) campos["cat-tudo"].checked = true;
    const alvo = traduzir(campos.termo.value) || campos.categoria.value;

    vazio.hidden = true;
    falha.hidden = true;
    situacao.textContent = "Buscando produtos…";
    prateleira.replaceChildren(...Array.from({ length: Api.LIMITE }, () => clonar("#modelo-vazio")));

    try {
      let resultado;
      if (!alvo) resultado = await Api.listar(sinal);
      else if (Object.hasOwn(CATEGORIAS, alvo)) resultado = await Api.porCategoria(alvo, sinal);
      else resultado = await Api.buscar(alvo, sinal);

      const { produtos, total } = resultado;
      prateleira.replaceChildren(...produtos.map(criarCard));
      situacao.textContent = `Produtos na prateleira: ${produtos.length} de ${total}`;
      vazio.hidden = produtos.length > 0;
    } catch (erro) {
      if (sinal.aborted) return;
      prateleira.replaceChildren();
      situacao.textContent = erro.message;
      falha.hidden = false;
    }
  }

  async function abrirDetalhes(id) {
    const sinal = novoPedido("detalhes");
    const corpo = $("#detalhes-corpo");
    corpo.textContent = "Buscando o produto…";
    janela.showModal();

    try {
      const produto = await Api.porId(id, sinal);
      const ficha = preencher("#modelo-detalhes", produto, produto.images[0]);
      const comprar = $(".comprar", ficha);
      $(".descricao", ficha).textContent = produto.description;
      $(".codigo", ficha).textContent = `Código ${produto.sku}`;
      $(".colocar", ficha).addEventListener("click", () => {
        Compra.colocar(produto);
        Compra.abrirCarrinho();
      });
      comprar.disabled = produto.stock === 0;
      comprar.addEventListener("click", () => Compra.abrir([Carrinho.item(produto)]));
      corpo.replaceChildren(ficha);
    } catch (erro) {
      if (!sinal.aborted) corpo.textContent = `${erro.message} Feche e tente de novo.`;
    }
  }

  // Uma pílula do filtro para cada categoria, com a cor do grupo.
  function criarFiltros() {
    for (const [valor, { nome, cor }] of Object.entries(CATEGORIAS)) {
      const opcao = clonar("#modelo-categoria");
      const radio = $("input", opcao);
      opcao.dataset.cor = cor;
      radio.id = `cat-${valor}`;
      radio.value = valor;
      $("span", opcao).textContent = nome;
      $("#categorias").append(opcao);
    }
  }

  $("#busca").addEventListener("submit", (evento) => {
    evento.preventDefault();
    consultar();
  });

  // Espera a pessoa parar de digitar para não fazer um pedido por letra.
  campos.termo.addEventListener("input", () => {
    clearTimeout(espera);
    espera = setTimeout(consultar, 400);
  });

  // Botões com data-busca (sugestões, carrossel e vitrine) fazem uma busca pronta.
  document.addEventListener("click", ({ target }) => {
    const atalho = target.closest("[data-busca]");
    if (!atalho) return;
    campos.termo.value = atalho.dataset.busca;
    consultar();
    $("#produtos").scrollIntoView();
  });

  // Escolher uma categoria apaga a busca por nome. Usa "click" para funcionar até na categoria já marcada.
  $("#categorias").addEventListener("click", ({ target }) => {
    if (!target.matches("input")) return;
    campos.termo.value = "";
    consultar();
  });

  $("button", falha).addEventListener("click", consultar);

  criarFiltros();
  consultar();
})();
