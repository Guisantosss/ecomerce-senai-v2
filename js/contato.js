// Formulário de contato. Não há servidor: o navegador confere os campos e a tela confirma o envio simulado.
(() => {
  const formulario = document.querySelector("#formulario-contato");
  const enviado = document.querySelector("#enviado");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const { nome, email } = formulario.elements;
    document.querySelector("#quem").textContent = nome.value.trim().split(/\s+/)[0];
    document.querySelector("#para").textContent = email.value.trim();
    formulario.hidden = true;
    enviado.hidden = false;
    enviado.focus();
  });

  document.querySelector("#outra").addEventListener("click", () => {
    formulario.reset();
    enviado.hidden = true;
    formulario.hidden = false;
    formulario.elements.nome.focus();
  });
})();
