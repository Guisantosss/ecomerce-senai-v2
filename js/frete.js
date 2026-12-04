// Modal do frete: usa a localização do navegador (ou o estado escolhido) para achar a loja mais perto e cotar a entrega.
(() => {
  const janela = $("#frete");
  const situacao = $("#frete-situacao");
  const resultado = $("#frete-resultado");
  const estado = $("#estado");

  function mostrarFrete(ponto, referencia) {
    const { loja, km } = Entrega.lojaMaisPerto(ponto);
    $("#frete-origem").textContent = `A loja mais perto é a ${loja.nome}, em ${loja.cidade}, a ${km.toLocaleString("pt-BR")} km ${referencia}.`;
    $("#opcoes-frete").replaceChildren(...Entrega.cotar(km).map(({ nome, centavos, dias }) => {
      const opcao = clonar("#modelo-frete");
      $(".nome", opcao).textContent = nome;
      $(".prazo", opcao).textContent = dias === 1 ? "Chega amanhã" : `Chega em até ${dias} dias úteis`;
      $(".valor", opcao).textContent = Carrinho.preco(centavos);
      return opcao;
    }));
    situacao.textContent = "";
    resultado.hidden = false;
  }

  function usarLocalizacao() {
    resultado.hidden = true;
    if (!("geolocation" in navigator)) {
      situacao.textContent = "Este navegador não informa a localização. Escolha seu estado na lista.";
      return;
    }
    situacao.textContent = "Procurando sua localização…";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        estado.value = "";
        mostrarFrete({ lat: coords.latitude, lon: coords.longitude }, "de você");
      },
      (erro) => {
        situacao.textContent = erro.code === erro.PERMISSION_DENIED
          ? "Você não liberou a localização. Escolha seu estado na lista."
          : "Não foi possível achar sua localização agora. Escolha seu estado na lista.";
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  }

  // Lista de estados em ordem alfabética, montada a partir dos dados de entrega.
  const opcoes = Object.entries(Entrega.ESTADOS).sort(([, a], [, b]) => a.nome.localeCompare(b.nome, "pt-BR"));
  estado.append(...opcoes.map(([sigla, { nome }]) => new Option(nome, sigla)));

  estado.addEventListener("change", () => {
    if (estado.value) mostrarFrete(Entrega.ESTADOS[estado.value], "da capital do estado");
  });

  $("#usar-localizacao").addEventListener("click", usarLocalizacao);
  $("#abrir-frete").addEventListener("click", () => janela.showModal());
})();
