// Tela de login: abre pelo botão com o emblema da loja, no cabeçalho de todas as páginas.
// A janela está no HTML de cada página, igual em todas (o teste das páginas confere).
// É um login de exercício: não há servidor, e só o e-mail fica guardado no navegador (js/conta.js).
(() => {
  const botao = document.querySelector("#entrar");
  const rotulo = document.querySelector("#entrar-texto");

  const dialogo = document.querySelector("#login");
  const formulario = document.querySelector("#formulario-login");
  const { email, senha, mostrar } = formulario.elements;

  // Mostra o estado certo no botão do cabeçalho e na janela.
  function atualizar() {
    const conta = Conta.ler();
    const nome = conta && Conta.primeiroNome(conta.email);
    rotulo.textContent = !conta ? "Entrar" : nome ? `Olá, ${nome}` : "Minha conta";
    document.querySelector("#login-entrar").hidden = Boolean(conta);
    document.querySelector("#login-pronto").hidden = !conta;
    if (conta) {
      document.querySelector("#login-ola").textContent = nome ? `Olá, ${nome}!` : "Olá!";
      document.querySelector("#login-conta").textContent = conta.email;
    }
  }

  // Limpa a senha sempre que a janela fecha.
  function limpar() {
    formulario.reset();
    senha.type = "password";
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    Conta.entrar(email.value);
    limpar();
    atualizar();
    document.querySelector("#login-ola").focus();
  });

  mostrar.addEventListener("change", () => {
    senha.type = mostrar.checked ? "text" : "password";
  });

  document.querySelector("#sair").addEventListener("click", () => {
    Conta.sair();
    atualizar();
    email.focus();
  });

  botao.addEventListener("click", () => dialogo.showModal());
  dialogo.addEventListener("close", limpar);
  atualizar();
})();
