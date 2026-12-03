// Mapa das lojas com o Leaflet. Cada loja tem um pino com o emblema da Gôndola.
(() => {
  const lista = document.querySelector("#lojas");
  const caixa = document.querySelector("#mapa");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const marcadores = [];
  let mapa;

  function texto(loja) {
    const nome = document.createElement("strong");
    const endereco = document.createElement("span");
    nome.textContent = loja.nome;
    endereco.textContent = `${loja.endereco}, ${loja.cidade}`;
    return [nome, endereco];
  }

  function mostrarLoja(indice) {
    if (!mapa) return;
    mapa.flyTo(marcadores[indice].getLatLng(), 15, { animate: !calmo });
    marcadores[indice].openPopup();
  }

  // A lista de lojas aparece mesmo se o mapa não carregar.
  Entrega.LOJAS.forEach((loja, indice) => {
    const item = document.createElement("li");
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-loja";
    botao.append(...texto(loja));
    botao.addEventListener("click", () => mostrarLoja(indice));
    item.append(botao);
    lista.append(item);
  });

  if (typeof L === "undefined") {
    caixa.textContent = "O mapa não carregou. Confira sua internet; os endereços estão na lista.";
    caixa.classList.add("sem-mapa");
    return;
  }

  mapa = L.map(caixa, { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  const pino = L.icon({ iconUrl: "img/pino.svg", iconSize: [44, 55], iconAnchor: [22, 53], popupAnchor: [0, -46], className: "pino" });

  for (const loja of Entrega.LOJAS) {
    const balao = document.createElement("p");
    balao.append(...texto(loja));
    balao.firstChild.after(document.createElement("br"));
    marcadores.push(L.marker([loja.lat, loja.lon], { icon: pino, title: loja.nome, alt: `Pino da ${loja.nome}` }).addTo(mapa).bindPopup(balao));
  }

  // Começa mostrando as três lojas de uma vez.
  mapa.fitBounds(L.featureGroup(marcadores).getBounds(), { padding: [48, 48] });
})();
