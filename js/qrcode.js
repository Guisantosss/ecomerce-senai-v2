// Monta o endereço da imagem do QR code. Quem desenha é a API pública goQR: https://goqr.me/api/
const QrCode = {
  BASE: "https://api.qrserver.com/v1/create-qr-code/",

  // A imagem vem com o dobro do tamanho mostrado, para ficar nítida em telas de alta resolução.
  endereco(texto, tamanho = 400) {
    const parametros = { data: texto, size: `${tamanho}x${tamanho}`, margin: 0, color: "0c1445" };
    return `${QrCode.BASE}?${new URLSearchParams(parametros)}`;
  },
};

// Permite usar este arquivo nos testes.
if (typeof module !== "undefined") module.exports = QrCode;
