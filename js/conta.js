// Conta de exercício: guarda só o e-mail no navegador. A senha nunca é guardada nem enviada.
const Conta = (() => {
  const CHAVE = "gondola-conta";

  // "ana.lima@exemplo.com" vira "Ana". Sem letras antes do @, devolve texto vazio.
  function primeiroNome(email) {
    const parte = String(email).split("@")[0].split(/[^\p{L}]+/u).find(Boolean) ?? "";
    return parte && parte[0].toUpperCase() + parte.slice(1).toLowerCase();
  }

  function ler() {
    try {
      const salva = JSON.parse(localStorage.getItem(CHAVE));
      return typeof salva?.email === "string" ? salva : null;
    } catch {
      return null;
    }
  }

  // Recebe só o e-mail: não há como guardar a senha por aqui.
  function entrar(email) {
    const conta = { email: email.trim().toLowerCase() };
    try {
      localStorage.setItem(CHAVE, JSON.stringify(conta));
    } catch {
      // Sem armazenamento, a conta vale só enquanto a página estiver aberta.
    }
    return conta;
  }

  function sair() {
    try {
      localStorage.removeItem(CHAVE);
    } catch {
      // Nada a apagar.
    }
  }

  return { primeiroNome, ler, entrar, sair };
})();

// Permite usar este arquivo nos testes.
if (typeof module !== "undefined") module.exports = Conta;
