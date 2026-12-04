// Ferramentas usadas pelos arquivos de tela da página inicial. Carrega antes deles.

// Atalho para achar um elemento: $("#carrinho") ou $(".nome", card).
const $ = (seletor, dentro = document) => dentro.querySelector(seletor);

// Copia o conteúdo de um <template>, para ser preenchido e posto na tela.
const clonar = (modelo) => $(modelo).content.firstElementChild.cloneNode(true);

// Números escritos em português: "US$ 9,99" e "4,5".
const dinheiro = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" });
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Cancela o pedido anterior do mesmo tipo, para uma resposta atrasada não trocar a tela.
const novoPedido = (() => {
  const pedidos = {};
  return (tipo) => {
    pedidos[tipo]?.abort();
    pedidos[tipo] = new AbortController();
    return pedidos[tipo].signal;
  };
})();
