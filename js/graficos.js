// Modal de gráficos: busca todos os produtos, resume por categoria e desenha com o Chart.js.
(() => {
  const painel = $("#graficos");
  const aviso = $("#grafico-aviso");
  const tela = $("#grafico");
  const AZUL = "#1f35e0";
  const CINZA = "#9ba3cb";
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const compacto = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 0 });

  // O que cada aba mostra, como escrever o número (na dica e no eixo) e o tipo de escala.
  // O preço usa escala de 10 em 10 vezes: os carros custam tanto que, em escala comum, as outras barras sumiriam.
  const MEDIDAS = {
    quantidade: { titulo: "Produtos por categoria", formatar: String, eixo: String },
    precoMedio: {
      titulo: "Preço médio por categoria, já com desconto. A escala sobe de 10 em 10 vezes, porque os carros custam muito mais que o resto",
      formatar: (valor) => dinheiro.format(valor),
      eixo: (valor) => compacto.format(valor),
      log: true,
    },
    notaMedia: { titulo: "Nota média por categoria, de 0 a 5", formatar: (valor) => decimal.format(valor), eixo: (valor) => decimal.format(valor), maximo: 5 },
  };

  function eixoX() {
    const { eixo, log, maximo } = MEDIDAS[medida];
    return {
      type: log ? "logarithmic" : "linear",
      min: log ? 1 : 0,
      max: maximo,
      border: { display: false },
      grid: { color: "#e6e9f5" },
      ticks: { callback: (valor) => eixo(valor) },
      // Na escala de 10 em 10, só as marcas redondas: 1, 10, 100, 1 mil...
      afterBuildTicks: log ? (escala) => {
        escala.ticks = [1, 10, 100, 1e3, 1e4, 1e5].filter((valor) => valor <= escala.max * 10).map((value) => ({ value }));
      } : undefined,
    };
  }

  let resumo;
  let grafico;
  let medida = "quantidade";

  function preencherNumeros(produtos) {
    const precos = produtos.map(precoFinal);
    const media = (lista) => lista.reduce((soma, valor) => soma + valor, 0) / lista.length;
    $("#n-produtos").textContent = produtos.length;
    $("#n-categorias").textContent = resumo.length;
    $("#n-preco").textContent = dinheiro.format(media(precos));
    $("#n-nota").textContent = decimal.format(media(produtos.map((p) => p.rating)));
  }

  function preencherTabela() {
    const linhas = [...resumo].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")).map((grupo) => {
      const linha = document.createElement("tr");
      for (const texto of [grupo.nome, grupo.quantidade, dinheiro.format(grupo.precoMedio), decimal.format(grupo.notaMedia)]) {
        linha.insertCell().textContent = texto;
      }
      return linha;
    });
    $("#tabela-categorias").replaceChildren(...linhas);
  }

  // Barras deitadas, da maior para a menor. A categoria escolhida no filtro fica em azul e as outras em cinza.
  function desenhar() {
    const { titulo } = MEDIDAS[medida];
    const escolhida = $("#categorias input:checked")?.value ?? "";
    const ordem = [...resumo].sort((a, b) => b[medida] - a[medida]);

    $("#grafico-titulo").textContent = escolhida ? `${titulo}. Em destaque: ${CATEGORIAS[escolhida].nome}.` : titulo;
    tela.setAttribute("aria-label", `${titulo}. Gráfico de barras; os números estão na tabela abaixo.`);

    if (typeof Chart === "undefined") {
      aviso.textContent = "O gráfico não carregou. Os números estão na tabela abaixo.";
      $(".tabela", painel).open = true;
      return;
    }

    const dados = {
      labels: ordem.map((grupo) => grupo.nome),
      datasets: [{
        data: ordem.map((grupo) => grupo[medida]),
        backgroundColor: ordem.map((grupo) => (!escolhida || grupo.categoria === escolhida ? AZUL : CINZA)),
        borderRadius: 4,
        borderSkipped: "start",
        maxBarThickness: 16,
      }],
    };

    if (grafico) {
      grafico.data = dados;
      grafico.options.scales.x = eixoX();
      grafico.update();
      return;
    }

    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.color = "#4b5482";
    grafico = new Chart(tela, {
      type: "bar",
      data: dados,
      options: {
        indexAxis: "y",
        maintainAspectRatio: false,
        animation: calmo ? false : { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0c1445",
            padding: 10,
            cornerRadius: 10,
            displayColors: false,
            callbacks: { label: ({ raw }) => MEDIDAS[medida].formatar(raw) },
          },
        },
        scales: {
          x: eixoX(),
          y: { grid: { display: false }, ticks: { autoSkip: false, color: "#0c1445" } },
        },
      },
    });
  }

  async function abrirGraficos() {
    painel.showModal();
    if (resumo) {
      desenhar();
      return;
    }
    const sinal = novoPedido("graficos");
    aviso.textContent = "Buscando os produtos…";
    try {
      const produtos = await Api.todos(sinal);
      resumo = resumirCategorias(produtos);
      preencherNumeros(produtos);
      preencherTabela();
      aviso.textContent = "";
      desenhar();
    } catch (erro) {
      if (!sinal.aborted) aviso.textContent = `${erro.message} Feche e tente de novo.`;
    }
  }

  $("#abrir-graficos").addEventListener("click", abrirGraficos);

  $(".abas", painel).addEventListener("click", ({ target }) => {
    const aba = target.closest("[data-medida]");
    if (!aba || !resumo) return;
    medida = aba.dataset.medida;
    for (const botao of $(".abas", painel).children) botao.setAttribute("aria-pressed", botao === aba);
    desenhar();
  });
})();
