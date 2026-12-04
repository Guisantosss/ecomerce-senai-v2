// Lojas, estados e o cálculo do frete. Não mexe na tela: a página de produtos e o mapa usam estes dados.
const Entrega = (() => {
  // Lojas fictícias, com o ponto aproximado do bairro.
  const LOJAS = [
    { nome: "Loja Paulista", endereco: "Avenida Paulista, Bela Vista", cidade: "São Paulo, SP", lat: -23.5614, lon: -46.6559 },
    { nome: "Loja Boa Viagem", endereco: "Avenida Boa Viagem, Boa Viagem", cidade: "Recife, PE", lat: -8.119, lon: -34.9005 },
    { nome: "Loja Batel", endereco: "Avenida do Batel, Batel", cidade: "Curitiba, PR", lat: -25.4415, lon: -49.2905 },
  ];

  // Capital de cada estado, para quem não quiser usar a localização do navegador.
  const ESTADOS = {
    AC: { nome: "Acre", lat: -9.97, lon: -67.81 },
    AL: { nome: "Alagoas", lat: -9.67, lon: -35.74 },
    AP: { nome: "Amapá", lat: 0.03, lon: -51.07 },
    AM: { nome: "Amazonas", lat: -3.12, lon: -60.02 },
    BA: { nome: "Bahia", lat: -12.97, lon: -38.5 },
    CE: { nome: "Ceará", lat: -3.73, lon: -38.53 },
    DF: { nome: "Distrito Federal", lat: -15.79, lon: -47.88 },
    ES: { nome: "Espírito Santo", lat: -20.32, lon: -40.34 },
    GO: { nome: "Goiás", lat: -16.69, lon: -49.26 },
    MA: { nome: "Maranhão", lat: -2.53, lon: -44.3 },
    MT: { nome: "Mato Grosso", lat: -15.6, lon: -56.1 },
    MS: { nome: "Mato Grosso do Sul", lat: -20.47, lon: -54.62 },
    MG: { nome: "Minas Gerais", lat: -19.92, lon: -43.94 },
    PA: { nome: "Pará", lat: -1.46, lon: -48.49 },
    PB: { nome: "Paraíba", lat: -7.12, lon: -34.86 },
    PR: { nome: "Paraná", lat: -25.43, lon: -49.27 },
    PE: { nome: "Pernambuco", lat: -8.05, lon: -34.88 },
    PI: { nome: "Piauí", lat: -5.09, lon: -42.8 },
    RJ: { nome: "Rio de Janeiro", lat: -22.91, lon: -43.17 },
    RN: { nome: "Rio Grande do Norte", lat: -5.79, lon: -35.21 },
    RS: { nome: "Rio Grande do Sul", lat: -30.03, lon: -51.23 },
    RO: { nome: "Rondônia", lat: -8.76, lon: -63.9 },
    RR: { nome: "Roraima", lat: 2.82, lon: -60.67 },
    SC: { nome: "Santa Catarina", lat: -27.6, lon: -48.55 },
    SP: { nome: "São Paulo", lat: -23.55, lon: -46.63 },
    SE: { nome: "Sergipe", lat: -10.91, lon: -37.07 },
    TO: { nome: "Tocantins", lat: -10.18, lon: -48.33 },
  };

  // Distância em linha reta entre dois pontos da Terra, em km (fórmula de Haversine).
  function distanciaKm(a, b) {
    const rad = (graus) => (graus * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }

  function lojaMaisPerto(ponto) {
    return LOJAS.map((loja) => ({ loja, km: Math.round(distanciaKm(ponto, loja)) })).sort((a, b) => a.km - b.km)[0];
  }

  // Preço em centavos de dólar: uma taxa fixa mais um valor por km. O prazo cresce com a distância.
  function cotar(km) {
    return [
      { nome: "Econômica", centavos: 390 + Math.round(km * 0.4), dias: 2 + Math.ceil(km / 500) },
      { nome: "Expressa", centavos: 790 + Math.round(km * 0.8), dias: km <= 30 ? 1 : 1 + Math.ceil(km / 1000) },
    ];
  }

  const prazo = (dias) => (dias === 1 ? "Chega amanhã" : `Chega em até ${dias} dias úteis`);

  return { LOJAS, ESTADOS, distanciaKm, lojaMaisPerto, cotar, prazo };
})();

// Permite usar este arquivo nos testes.
if (typeof module !== "undefined") module.exports = Entrega;
