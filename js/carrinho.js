// Regras do carrinho: adicionar, mudar a quantidade, somar e guardar no navegador. Não mexe na tela.
const Carrinho = (() => {
  const CHAVE = "gondola-carrinho";
  const dinheiro = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" });

  // Guarda o preço já com desconto e em centavos, para a soma não errar no arredondamento.
  function item(produto, quantidade = 1) {
    return {
      id: produto.id,
      nome: produto.title,
      foto: produto.thumbnail,
      categoria: produto.category,
      centavos: Math.round(produto.price * (100 - produto.discountPercentage)),
      estoque: produto.stock,
      quantidade,
    };
  }

  // Quantidade abaixo de 1 tira o item. Acima do estoque, fica no estoque.
  function mudar(itens, id, quantidade) {
    return itens.flatMap((atual) => {
      if (atual.id !== id) return [atual];
      return quantidade < 1 ? [] : [{ ...atual, quantidade: Math.min(quantidade, atual.estoque) }];
    });
  }

  function adicionar(itens, produto) {
    const atual = itens.find((i) => i.id === produto.id);
    if (atual) return mudar(itens, produto.id, atual.quantidade + 1);
    return produto.stock > 0 ? [...itens, item(produto)] : itens;
  }

  const contar = (itens) => itens.reduce((soma, i) => soma + i.quantidade, 0);
  const somar = (itens) => itens.reduce((soma, i) => soma + i.centavos * i.quantidade, 0);
  const preco = (centavos) => dinheiro.format(centavos / 100);

  // Texto que vai dentro do QR code. Curto, para o QR code ficar fácil de ler pela câmera.
  // A entrega ({ nome, centavos }) entra no texto e no total.
  function resumo(itens, numero, entrega) {
    const unidades = contar(itens);
    const palavra = unidades === 1 ? "item" : "itens";
    const frete = entrega ? `, entrega ${entrega.nome.toLowerCase()} ${preco(entrega.centavos)}` : "";
    const total = somar(itens) + (entrega?.centavos ?? 0);
    return `Gôndola, pedido ${numero}: ${unidades} ${palavra}${frete}, total ${preco(total)}. Pagamento simulado, nada foi cobrado.`;
  }

  // Se o navegador bloquear o armazenamento (como em algumas janelas anônimas), o carrinho só não fica salvo.
  function ler() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(salvo) ? salvo : [];
    } catch {
      return [];
    }
  }

  function guardar(itens) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      // Sem armazenamento, o carrinho vale só enquanto a página estiver aberta.
    }
  }

  return { item, adicionar, mudar, contar, somar, preco, resumo, ler, guardar };
})();

// Permite usar este arquivo nos testes.
if (typeof module !== "undefined") module.exports = Carrinho;
