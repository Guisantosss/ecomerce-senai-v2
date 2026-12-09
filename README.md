# Gôndola

![Página inicial da Gôndola: topo azul com a busca e quatro produtos em arcos coloridos](docs/tela-inicial.webp)

Catálogo de produtos feito com HTML, CSS e JavaScript puro. Os produtos vêm da API pública [DummyJSON](https://dummyjson.com/docs/products), o QR code da compra vem da API [goQR](https://goqr.me/api/) os gráficos usam o [Chart.js](https://www.chartjs.org/), e o mapa usa o [Leaflet](https://leafletjs.com/) com o OpenStreetMap.

- **Versão:** 0.11.4 ([histórico](CHANGELOG.md))
- **Site:** https://guisantosss.github.io/ecomerce-senai-v2/
- **Código:** https://github.com/Guisantosss/ecomerce-senai-v2
- **Equipe:** G Santos e Amaral

**Para entender e explicar o site**, leia [docs/como-o-site-funciona.md](docs/como-o-site-funciona.md): cada parte, os arquivos, um roteiro de apresentação e as perguntas mais comuns.

## Destaques técnicos

- **Sem framework, com módulos separados por responsabilidade.** Regras de negócio (carrinho, frete, conta, QR code) ficam em arquivos que não tocam na tela; os arquivos de tela só montam a interface. Por isso as regras são testáveis no Node, sem navegador.
- **43 testes com `node:test`**, sem bibliotecas extras: API, carrinho, frete, conta, QR code, gráficos e páginas.
- **Frete pela distância real.** A localização do navegador (ou a capital do estado escolhido) é comparada com as três lojas pela fórmula de Haversine, e o frete entra no total e no QR code da compra.
- **Carrinho que respeita o estoque** da API e fica salvo no `localStorage`.
- **Processo de equipe de verdade:** 140 commits em git-flow, 35 branches de feature mantidas no GitHub, Conventional Commits, 17 versões marcadas e [changelog](CHANGELOG.md) por entrega.

## Etapas

O trabalho está dividido em epics, que o professor publica como issues. Cada entrega vira uma versão.

| Epic | Entrega | Versão |
|---|---|---|
| 01 | Documentação, git-flow e equipe | 0.1.0 |
| 02 | Teste da API, cards dos produtos e limite de 20 | 0.2.0 |
| 03 | Cabeçalho e rodapé | 0.3.0 |
| 04 | Carrossel, busca e impacto visual | 0.4.0 |
| 05 | Faixa de benefícios e filtro por categoria | 0.5.0 |
| 06 | Página de contato | 0.8.0 |
| 07 | Página sobre nós e visual novo | 0.9.0 |
| 08 | Carrinho, modal de compra, QR code e botões da compra | 0.6.0 e 0.7.0 |
| 09 | Gráficos dos produtos | 0.10.0 |
| 10 | Login, frete e mapa com Leaflet | 0.11.0 |

## O que o site faz

- Mostra 20 produtos em cards, com foto, preço com desconto, nota e estoque.
- Cada grupo de categorias tem uma cor.
- Abre os detalhes de um produto, consultando a API pelo código dele.
- Avisa quando a API não responde.
- Cabeçalho e rodapé que se ajustam ao tamanho da tela.
- Carrossel de destaques que troca sozinho, com botões para avançar, voltar e pausar.
- Busca por nome, entendendo palavras comuns em português.
- Vitrine de abertura com produtos na prateleira.
- Faixa de benefícios com os pilares da loja.
- Filtro rápido por categoria, com uma cor para cada grupo.
- Carrinho de compra: adiciona, muda a quantidade, tira e soma o total. Fica salvo no navegador.
- Janela de compra com o resumo do pedido e um QR code com o número e o total.
- Botões Adicionar ao carrinho, Finalizar a compra e Continuar comprando no produto e no carrinho.
- Página de contato com formulário de mensagem, telefone, horário de atendimento, redes sociais e mapa.
- Menu e rodapé iguais em todas as páginas.
- Página sobre nós com a história, os pilares e a equipe.
- Gráficos com a quantidade, o preço médio e a nota média de cada categoria.
- Login de exercício pelo botão com o emblema da loja.
- Cálculo do frete pela localização do navegador ou pelo estado, somado no total da compra.
- Mapa das lojas com Leaflet e pinos com o emblema da loja.

## Como abrir

Acesse o site ou dê dois cliques em `index.html`. É preciso ter internet.

Para usar um servidor local, com Python instalado, rode `npm start` e acesse http://localhost:5500.

## Como testar

Com Node 22 ou mais novo, rode `npm test`. Os casos estão em [docs/teste-da-api.md](docs/teste-da-api.md).

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Página inicial: vitrine, produtos e carrinho |
| `contato.html` | Página de contato |
| `sobre.html` | Página sobre nós |
| `css/estilo.css` | Visual |
| `js/api.js` | Consultas à API e limite de 20 produtos |
| `js/dados.js` | Categorias, cores e palavras em português |
| `js/comum.js` | Ferramentas usadas pelos arquivos de tela |
| `js/entrega.js` | Lojas, estados e cálculo do frete |
| `js/conta.js` | Regras da conta de exercício |
| `js/carrinho.js` | Regras do carrinho: somar, respeitar o estoque e guardar |
| `js/qrcode.js` | Endereço do QR code na API goQR |
| `js/app.js` | Cards, busca e detalhes |
| `js/compra.js` | Gaveta do carrinho e janela de compra |
| `js/contato.js` | Formulário de contato |
| `js/graficos.js` | Modal de gráficos |
| `js/frete.js` | Modal do frete |
| `js/mapa.js` | Mapa das lojas |
| `js/login.js` | Tela de login |
| `js/carrossel.js` | Carrossel de destaques |
| `img/` | Fotos da vitrine, do carrossel e da equipe |
| `tests/` | Testes da API, do carrinho, do QR code, dos gráficos, do frete, da conta e das páginas |
| `docs/como-o-site-funciona.md` | Guia do site para estudar e apresentar |
| `docs/git-flow.md` | Como a equipe usa as branches |
| `docs/teste-da-api.md` | Teste da API |

## Como contribuir

O projeto usa git-flow. Leia [docs/git-flow.md](docs/git-flow.md) antes do primeiro commit. Cada feature tem sua branch no GitHub (`feature/carrinho-de-compra`, `feature/pagina-de-contato`...); a lista por parte do site está em [Features do projeto](docs/git-flow.md#features-do-projeto).

## Limitações

- Os produtos vêm em inglês e com preços em dólar, como a API envia.
- A compra é simulada: nada é cobrado nem entregue.
- O formulário de contato é simulado: a mensagem não sai do navegador.
- O login é de exercício: não há servidor, e só o e-mail fica guardado no navegador.
- O frete usa a distância em linha reta até a loja fictícia mais perto.
- A busca entende só as palavras em português listadas em `js/dados.js`.
