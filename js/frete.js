// Cálculo do frete na tela. O mesmo bloco aparece no modal "Calcular frete" e na janela de compra.
// Existe uma escolha só (lugar e tipo de entrega) para os dois: quem calculou antes já chega na compra com o frete pronto.
// Os outros arquivos usam Frete.montar (põe o bloco num lugar) e Frete.escolhida (a entrega escolhida, ou null).
const Frete = (() => {
  const ESTADOS_EM_ORDEM = Object.entries(Entrega.ESTADOS).sort(([, a], [, b]) => a.nome.localeCompare(b.nome, "pt-BR"));
  const blocos = [];
  let escolha = { ponto: null, uf: "", referencia: "", tipo: "" };

  function cotacao() {
    if (!escolha.ponto) return null;
    const { loja, km } = Entrega.lojaMaisPerto(escolha.ponto);
    return { loja, km, opcoes: Entrega.cotar(km) };
  }

  // A entrega escolhida ({ nome, centavos, dias }) ou null, se ainda não há lugar.
  function escolhida() {
    return cotacao()?.opcoes.find((opcao) => opcao.nome === escolha.tipo) ?? null;
  }

  function criarOpcao(opcao, bloco) {
    const rotulo = clonar("#modelo-frete");
    const radio = $("input", rotulo);
    radio.name = bloco.nome;
    radio.value = opcao.nome;
    radio.checked = opcao.nome === escolha.tipo;
    $(".nome", rotulo).textContent = opcao.nome;
    $(".prazo", rotulo).textContent = Entrega.prazo(opcao.dias);
    $(".valor", rotulo).textContent = Carrinho.preco(opcao.centavos);
    return rotulo;
  }

  function desenhar(bloco) {
    const cotada = cotacao();
    bloco.estado.value = escolha.uf;
    bloco.opcoes.hidden = !cotada;
    if (!cotada) return;
    const { loja, km, opcoes } = cotada;
    bloco.origem.textContent = `A loja mais perto é a ${loja.nome}, em ${loja.cidade}, a ${km.toLocaleString("pt-BR")} km ${escolha.referencia}.`;
    bloco.opcoes.replaceChildren(bloco.origem, ...opcoes.map((opcao) => criarOpcao(opcao, bloco)));
  }

  // Muda a escolha e redesenha todos os blocos. Quando o lugar chega, a entrega econômica já vem marcada.
  function mudar(nova) {
    escolha = { ...escolha, ...nova };
    if (escolha.ponto && !escolha.tipo) escolha.tipo = "Econômica";
    for (const bloco of blocos) {
      bloco.situacao.textContent = "";
      desenhar(bloco);
      bloco.aoMudar?.(escolhida());
    }
  }

  function usarLocalizacao(bloco) {
    if (!("geolocation" in navigator)) {
      bloco.situacao.textContent = "Este navegador não informa a localização. Escolha seu estado na lista.";
      return;
    }
    bloco.situacao.textContent = "Procurando sua localização…";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => mudar({ ponto: { lat: coords.latitude, lon: coords.longitude }, uf: "", referencia: "de você" }),
      (erro) => {
        bloco.situacao.textContent = erro.code === erro.PERMISSION_DENIED
          ? "Você não liberou a localização. Escolha seu estado na lista."
          : "Não foi possível achar sua localização agora. Escolha seu estado na lista.";
        bloco.estado.focus();
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  }

  // Põe um bloco de cálculo dentro de "destino". aoMudar recebe a entrega escolhida sempre que ela muda.
  function montar(destino, aoMudar) {
    const raiz = clonar("#modelo-calculo-frete");
    const bloco = {
      nome: `entrega-${blocos.length + 1}`,
      aoMudar,
      estado: $("select", raiz),
      situacao: $(".frete-situacao", raiz),
      opcoes: $(".opcoes-frete", raiz),
      origem: $(".frete-origem", raiz),
    };

    bloco.estado.append(...ESTADOS_EM_ORDEM.map(([sigla, { nome }]) => new Option(nome, sigla)));
    $(".localizar", raiz).addEventListener("click", () => usarLocalizacao(bloco));
    bloco.estado.addEventListener("change", () => {
      const uf = bloco.estado.value;
      if (uf) mudar({ ponto: Entrega.ESTADOS[uf], uf, referencia: "da capital do estado" });
    });
    // As opções são redesenhadas a cada troca, então o foco volta para a opção escolhida.
    bloco.opcoes.addEventListener("change", ({ target }) => {
      mudar({ tipo: target.value });
      $(`input[value="${target.value}"]`, bloco.opcoes).focus();
    });

    blocos.push(bloco);
    destino.append(raiz);
    desenhar(bloco);
  }

  montar($("#frete-calculo"));
  $("#abrir-frete").addEventListener("click", () => $("#frete").showModal());

  return { montar, escolhida };
})();
