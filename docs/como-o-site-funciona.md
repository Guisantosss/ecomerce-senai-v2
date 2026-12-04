# Como o site funciona

Este guia explica cada parte da Gôndola: o que ela faz, como funciona por dentro e em qual arquivo está. No fim, há um roteiro de apresentação e as perguntas que o professor pode fazer.

- **Site:** https://guisantosss.github.io/ecomerce-senai-v2/
- **Código:** https://github.com/Guisantosss/ecomerce-senai-v2

---

## 1. Visão geral

A Gôndola é uma loja virtual de estudo. Os produtos são de verdade, vindos de uma API, mas a loja é fictícia: nada é vendido, cobrado nem entregue.

O site foi feito com **HTML, CSS e JavaScript puro**, sem framework (como React) e sem servidor próprio. Tudo roda no navegador. Por isso, ele abre com dois cliques no `index.html` e pode ser publicado de graça no GitHub Pages.

### As três páginas

| Página | Arquivo | O que tem |
|---|---|---|
| Inicial | `index.html` | Vitrine, busca, carrossel, benefícios, cálculo do frete, filtro, produtos, gráficos, detalhes, carrinho e compra |
| Contato | `contato.html` | Formulário de mensagem, dados da loja, horário, redes sociais e mapa das lojas |
| Sobre nós | `sobre.html` | História, pilares e equipe |

As três têm o mesmo **cabeçalho** (logo, menu e botão Entrar) e o mesmo **rodapé**.

### As pastas

| Pasta | O que guarda |
|---|---|
| `css/` | `estilo.css`, o visual de todas as páginas |
| `js/` | Um arquivo por assunto (lista completa na seção 7) |
| `img/` | Fotos da vitrine e do carrossel, emblema, pino do mapa e imagens da equipe |
| `tests/` | Os 41 testes automáticos |
| `docs/` | Documentação: git-flow, teste da API e este guia |

---

## 2. Ideias que aparecem no site inteiro

Vale entender estas antes de ver cada parte.

**API.** Um endereço na internet que devolve dados, em vez de uma página. A Gôndola usa três:

| API | Para quê |
|---|---|
| [DummyJSON](https://dummyjson.com/docs/products) | Os 194 produtos, em 24 categorias |
| [goQR](https://goqr.me/api/) | A imagem do QR code da compra |
| [OpenStreetMap](https://www.openstreetmap.org/) | Os pedaços do mapa (pelo Leaflet) |

**`fetch`.** O comando do JavaScript que pede dados a uma API. Ele é *assíncrono*: o site continua funcionando enquanto espera a resposta. Por isso aparecem `async` e `await` no código.

**Separar regra e tela.** Quase todo assunto tem dois arquivos:
- um com as **regras**, que não mexe na tela e pode ser testado sozinho (`carrinho.js`, `entrega.js`, `conta.js`, `dados.js`, `api.js`);
- outro que **liga as regras à tela** (`compra.js`, `frete.js`, `login.js`, `app.js`).

**Cada arquivo de tela é fechado em si mesmo.** O código fica dentro de `(() => { ... })()`, uma função que roda na hora e guarda as variáveis só para ela. Assim, um arquivo não mexe sem querer nas variáveis de outro. A única exceção é o carrinho: ele devolve o objeto `Compra`, com as três ações que a página de produtos usa (`Compra.colocar`, `Compra.abrirCarrinho` e `Compra.abrir`).

**Ferramentas comuns.** O `comum.js` guarda o que vários arquivos usam: `$` (atalho para achar um elemento), `clonar` (copia um `<template>`), os formatos de dinheiro e de nota, e `novoPedido` (cancela um pedido antigo à API).

**`<template>`.** Um pedaço de HTML guardado na página que não aparece na tela. O JavaScript faz uma cópia (*clonar*), preenche e coloca na tela. É assim que nascem os cards, os itens do carrinho e as linhas do resumo.

**`textContent`, nunca `innerHTML`.** Todo texto que vem da API entra com `textContent`, que trata tudo como texto puro. Se um nome de produto tivesse código escondido, ele apareceria como letras e não rodaria. Isso protege contra um ataque chamado XSS.

**`<dialog>`.** A tag do HTML para janelas que abrem por cima da página (os "modais"). A página inicial tem seis: detalhes, carrinho, compra, gráficos, frete e login. O navegador cuida do fundo escuro, de travar a página atrás e de fechar com a tecla Esc.

**`localStorage`.** Uma memória pequena do navegador, que continua lá depois de fechar a página. O site guarda nela o carrinho (`gondola-carrinho`) e o e-mail do login (`gondola-conta`). Ela fica só no computador da pessoa: nada vai para servidor.

**O CSS tem um índice.** O `estilo.css` começa com a lista das suas 18 seções, na ordem em que as partes aparecem na tela: cores, base, peças comuns (botão, janela, formulário), cabeçalho, topo, carrossel, benefícios, prateleira, detalhes, carrinho, compra, gráficos, frete, login, contato, sobre, rodapé e "menos movimento".

**Tokens de cor.** No topo do `estilo.css`, as cores têm nome: `--tinta` (azul-escuro do texto), `--azul`, `--amarelo`, `--oferta` (vermelho do desconto), `--papel` (branco) e `--neutro` (cinza-azulado). Cada grupo de categorias tem uma cor clara, escolhida pelo atributo `data-cor` (rosa, lilás, mel, verde, céu, laranja, água).

**Responsivo.** O mesmo site se ajusta ao tamanho da tela. O CSS começa pelo celular e muda em dois pontos (*breakpoints*): a partir de 700 px (tablet) e de 1000 px (computador).

**Acessibilidade.** O site também funciona para quem usa teclado ou leitor de tela:
- botões de verdade, com nome (`aria-label`) quando só têm ícone;
- foco visível;
- avisos que o leitor de tela anuncia (`role="status"`);
- respeito a quem pede menos movimento no sistema (`prefers-reduced-motion`): as animações param.

---

## 3. Página inicial, parte por parte

### 3.1 Cabeçalho

- **Logo com emblema:** o emblema é um arco azul numa "prateleira" amarela. Clicar no logo volta ao início.
- **Menu:** Produtos, Sobre nós e Contato. A página atual fica marcada em amarelo (`aria-current="page"`).
- **Botão Entrar:** abre a tela de login (seção 6).
- No computador, o cabeçalho fica **fixo no topo** ao rolar a página (`position: sticky`). No celular, ele rola junto para não ocupar a tela.

### 3.2 Topo e busca (`app.js`, `dados.js`, `api.js`)

O topo tem a frase "Do batom ao sofá, tudo na mesma prateleira", a busca e a **vitrine**: quatro arcos coloridos com produtos que "pousam" na prateleira amarela quando a página abre. Cada arco é um botão de atalho (maquiagem, móveis, mercado, acessórios).

**Como a busca funciona:**
1. A pessoa digita, e o site espera ela parar por **400 ms** antes de buscar. Isso evita um pedido para cada letra.
2. A função `traduzir` (em `dados.js`) ajeita a palavra: tira acentos, passa para minúsculas e aceita plural. "Relógios" vira "relogio".
3. Se a palavra está na lista de **41 palavras em português**, ela vira o que a API entende: "relogio" vira `watch`, e "celular" vira a categoria `smartphones`.
4. Se o resultado é uma categoria, o site pede `/products/category/...`; senão, pede `/products/search?q=...`.
5. Se nada for encontrado, aparece um aviso com sugestões de palavras.

**Pedidos que atropelam.** Se a pessoa digita rápido, um pedido antigo pode chegar depois do novo e trocar a tela errado. A função `novoPedido` usa um `AbortController` (um "botão de cancelar" pedidos) para cancelar o anterior sempre que um novo começa.

### 3.3 Carrossel de destaques (`carrossel.js`)

- Quatro destaques (perfumes, bolsas, decoração, esportes), cada um com um botão que faz a busca.
- Troca sozinho a cada **5 segundos**.
- Para quando o mouse ou o foco do teclado está em cima, e tem botão de **Pausar**. Começa parado se a pessoa pediu menos movimento.
- As setas e os pontinhos levam a cada slide. Também dá para arrastar com o dedo, porque é uma rolagem com *scroll-snap* (a rolagem "encaixa" em cada slide).
- Os slides escondidos ficam `inert`, ou seja, o teclado não entra neles.

### 3.4 Benefícios e cálculo do frete (`entrega.js`, `frete.js`)

A faixa escura mostra 4 benefícios (entrega, pagamento seguro, troca, atendimento). No primeiro fica o botão **Calcular frete**.

**Como o frete é calculado:**
1. O modal oferece **Usar minha localização**. O navegador pergunta se pode informar onde a pessoa está (API de Geolocalização, `navigator.geolocation`).
2. Se a pessoa não deixar, ela escolhe o **estado** numa lista, e o site usa a capital como ponto.
3. Com o ponto em mãos, `lojaMaisPerto` mede a distância até as três lojas fictícias (São Paulo, Recife e Curitiba) e escolhe a menor. A distância usa a **fórmula de Haversine**, que calcula a distância entre dois pontos levando em conta que a Terra é redonda.
4. `cotar` calcula duas opções:

| Opção | Preço | Prazo |
|---|---|---|
| Econômica | US$ 3,90 + US$ 0,004 por km | 2 dias + 1 dia a cada 500 km |
| Expressa | US$ 7,90 + US$ 0,008 por km | Amanhã, se estiver a até 30 km; senão, 1 dia + 1 a cada 1.000 km |

A localização não é guardada.

**O frete entra na compra.** O mesmo bloco de cálculo aparece em dois lugares: no modal "Calcular frete" e na janela de compra (seção 3.9). Os dois compartilham uma escolha só: se a pessoa calculou o frete no modal, a compra já abre com aquela entrega. Quando o lugar é informado, a entrega **Econômica** já vem marcada, e dá para trocar para **Expressa**.

No código, `frete.js` cria o objeto `Frete`:
- `Frete.montar(lugar, aoMudar)` põe o bloco de cálculo num lugar da página e avisa a cada troca;
- `Frete.escolhida()` devolve a entrega escolhida (nome, preço e prazo).

### 3.5 Prateleira de produtos (`app.js`, `api.js`)

- **Filtro por categoria:** uma pílula para cada uma das 24 categorias, com a cor do grupo. Escolher uma categoria apaga a busca; buscar uma palavra volta o filtro para "Tudo".
- **Limite de 20 produtos.** A API recebe `limit=20`, e mesmo assim o código corta a lista em 20 (`slice`), caso ela mande mais.
- **Enquanto carrega**, aparecem 20 blocos cinza piscando (o *esqueleto*). Assim a página não pula quando os produtos chegam.
- **Se a API falhar**, aparece um aviso com o botão "Tentar de novo". As mensagens dizem o que houve: sem internet, API lenta demais (mais de **10 segundos**) ou código de erro.
- O botão **Ver em gráficos** abre o painel de números (seção 3.10).

### 3.6 Card de produto

Cada card mostra:
- foto sobre a cor da categoria, apoiada numa **prateleira amarela** (o detalhe visual mais marcante do site);
- selo vermelho de desconto, quando houver;
- nome e marca;
- preço antigo riscado e preço com desconto;
- nota com estrela;
- estoque, em vermelho quando há 10 ou menos ("Só 4 em estoque");
- botão **+**, que põe o produto no carrinho sem abrir nada;
- botão **Ver detalhes**. O card inteiro é clicável, graças a uma camada invisível por cima dele.

### 3.7 Detalhes do produto

Ao abrir os detalhes, o site busca o produto completo na API (`/products/{id}`) e mostra:
- foto grande, descrição (em inglês, como a API manda) e código do produto;
- os três botões pedidos no Epic 08:

| Botão | O que faz |
|---|---|
| Adicionar ao carrinho | Põe o produto no carrinho e abre a gaveta do carrinho |
| Finalizar a compra | Abre a janela de compra só com esse produto |
| Continuar comprando | Fecha a janela e volta para a loja |

### 3.8 Carrinho (`carrinho.js`, `compra.js`)

- O botão **Carrinho**, fixo no canto da tela, mostra quantos itens há. O número dá um "pulo" quando entra um produto.
- O carrinho abre como uma **gaveta** que desliza da direita.
- Na gaveta dá para aumentar, diminuir e tirar cada item. O total é somado na hora.
- **A quantidade não passa do estoque**: o botão + fica desativado no limite.
- **Os preços são somados em centavos** (números inteiros). Somar valores quebrados no computador gera erros pequenos, como 0,1 + 0,2 = 0,30000000000000004; com centavos isso não acontece.
- Tudo fica salvo no `localStorage`: fechou a página, o carrinho continua lá.
- Os botões **Finalizar a compra** e **Continuar comprando** ficam no fim da gaveta.

### 3.9 Compra e QR code (`compra.js`, `qrcode.js`)

1. A janela de compra mostra o resumo do pedido, com cada item, quantidade e preço.
2. Na parte **Entrega**, a pessoa usa a localização ou escolhe o estado e marca Econômica ou Expressa (seção 3.4).
3. A soma aparece embaixo: **Produtos + Frete = Total**. O "Total a pagar" também aparece ao lado do QR code.
4. **Sem entrega escolhida, não há QR code e o botão Concluir fica bloqueado.** Escolhida a entrega, o site monta um texto curto: "Gôndola, pedido 123456: 3 itens, entrega econômica US$ 3,91, total US$ 44,24. Pagamento simulado, nada foi cobrado."
5. Esse texto vai para a API **goQR**, que devolve a imagem do QR code. Apontando a câmera do celular, aparece esse texto. Trocar a entrega atualiza o total e o QR code na hora.
6. **Concluir compra** mostra "Pedido 123456 confirmado" e o prazo da entrega escolhida. Se a compra veio do carrinho, o carrinho é esvaziado.

O pagamento é **simulado**: não é um Pix de verdade (os preços estão em dólar e a loja é de estudo). Se o QR code não carregar, aparece um aviso no lugar.

### 3.10 Gráficos (`graficos.js`, com Chart.js)

O botão **Ver em gráficos** abre o painel "A prateleira em números":
1. O site pede **todos os 194 produtos** de uma vez (`limit=0`), só com os campos necessários.
2. `resumirCategorias` (em `dados.js`) agrupa por categoria: quantos produtos, preço médio (já com desconto) e nota média.
3. No topo aparecem quatro números: produtos, categorias, preço médio e nota média.
4. Abas trocam o gráfico entre **Quantidade**, **Preço médio** e **Nota média**. São barras deitadas, da maior para a menor, com os nomes das categorias em português.
5. Se uma categoria estiver escolhida no filtro, a barra dela fica em azul e as outras em cinza.
6. No preço, os carros custam muito mais que o resto, então a escala sobe de 10 em 10 vezes (US$ 1, 10, 100, 1 mil...). Sem isso, quase todas as barras sumiriam.
7. Abaixo dos gráficos há uma **tabela** com os mesmos números, para quem não enxerga o gráfico ou prefere ler.

---

## 4. Página de contato (`contato.html`, `contato.js`, `mapa.js`)

- **Banner:** um fone de ouvido num arco, com dois balões de conversa que aparecem um depois do outro.
- **Formulário:** nome, e-mail, assunto e mensagem. O próprio navegador confere os campos antes de enviar:
  - o nome não pode ser só espaços;
  - o e-mail precisa ter formato de e-mail;
  - a mensagem precisa ter pelo menos 10 caracteres.

  O envio é simulado: a tela mostra "Recebemos sua mensagem, Ana!", mas nada sai do navegador.
- **Atendimento, horário e redes sociais**, em quadros coloridos.
- **Mapa com Leaflet** (Epic 10). Leaflet é uma biblioteca de mapas gratuita:
  - `L.map` cria o mapa;
  - `L.tileLayer` busca os pedaços do mapa no OpenStreetMap;
  - `L.marker` coloca um pino em cada loja, usando a imagem `img/pino.svg`, que tem o **emblema da Gôndola**;
  - clicar num pino abre um balão com o endereço; clicar numa loja da lista ao lado leva o mapa até ela e abre o balão;
  - a rodinha do mouse não dá zoom, para não atrapalhar a rolagem da página;
  - se o mapa não carregar, a lista de endereços continua aparecendo.

## 5. Página sobre nós (`sobre.html`)

- **Topo** com quatro produtos nos arcos (perfume, bolsa, planta e raquete), no mesmo estilo da página inicial.
- **Nossa história:** de onde vem a ideia da loja.
- **Nossos pilares:** Variedade, Preço justo, Transparência e Gente de verdade.
- **Quem faz a Gôndola:** G Santos e Amaral, com imagem e o que cada um fez.

## 6. Login (`conta.js`, `login.js`)

- O botão **Entrar** (com o emblema da loja) fica no cabeçalho das três páginas. O professor pediu "ao clicar no tucano", que é o logo da loja dele; aqui o equivalente é o emblema da Gôndola.
- A tela pede e-mail e senha (mínimo de 6 caracteres) e tem a opção **Mostrar a senha**.
- Ao entrar, o botão vira "Olá, Ana". O nome sai do e-mail: `primeiroNome("ana.lima@...")` devolve "Ana".
- **Só o e-mail fica guardado**, no `localStorage`. A função `entrar` recebe apenas o e-mail, então não há como a senha ser guardada. A senha também é apagada do formulário assim que a janela fecha.
- **Sair da conta** apaga o e-mail guardado.
- É um login de exercício: não existe servidor conferindo a senha.

---

## 7. Todos os arquivos de JavaScript

| Arquivo | Tipo | O que faz |
|---|---|---|
| `api.js` | Regra | Pedidos à DummyJSON: listar, buscar, por categoria, por código e todos. Limite de 20, prazo de 10 s e mensagens de erro |
| `dados.js` | Regra | As 24 categorias com nome em português e cor, as 41 palavras da busca, `traduzir`, `precoFinal` (preço com desconto) e `resumirCategorias` |
| `carrinho.js` | Regra | Adicionar, mudar a quantidade, respeitar o estoque, somar em centavos e guardar no navegador |
| `qrcode.js` | Regra | Monta o endereço da imagem do QR code na API goQR |
| `entrega.js` | Regra | As 3 lojas, as 27 capitais, a distância (Haversine) e o preço do frete |
| `conta.js` | Regra | Login de exercício: primeiro nome, entrar, sair (guarda só o e-mail) |
| `comum.js` | Ferramenta | `$`, `clonar`, formatos de número e `novoPedido`, usados pelos arquivos de tela |
| `app.js` | Tela | Busca, filtro, cards e janela de detalhes |
| `compra.js` | Tela | Botão e gaveta do carrinho, aviso de produto adicionado e janela de compra. Devolve o objeto `Compra` |
| `graficos.js` | Tela | Painel de gráficos com Chart.js |
| `frete.js` | Tela | Bloco de cálculo do frete (no modal e na compra). Devolve o objeto `Frete` |
| `carrossel.js` | Tela | Carrossel de destaques |
| `contato.js` | Tela | Formulário de contato |
| `mapa.js` | Tela | Mapa das lojas com Leaflet |
| `login.js` | Tela | Botão Entrar e janela de login |

**A ordem dos scripts importa.** Os arquivos são carregados um depois do outro no fim do HTML, e um arquivo de tela só funciona se as regras que ele usa já foram carregadas antes. Por exemplo, `api.js`, `dados.js` e `comum.js` vêm antes de `app.js`.

**Bibliotecas de fora** (Chart.js e Leaflet) vêm de sites de CDN (servidores que entregam bibliotecas prontas), com uma versão fixa e um código de segurança (`integrity`). Se alguém alterar o arquivo no CDN, o navegador se recusa a rodar.

---

## 8. Testes automáticos

Com Node 22 ou mais novo, `npm test` roda os **41 testes** (`node --test`). Alguns chamam a API de verdade; outros usam uma API "de mentira" para simular falhas, como falta de internet e lentidão.

| Arquivo | Testes | O que confere |
|---|---|---|
| `api.test.js` | 13 | Lista de 20, busca, categoria, código, erro 404, sem internet, API lenta, tradução das palavras |
| `carrinho.test.js` | 7 | Somar, não passar do estoque, tirar item, total em centavos |
| `qrcode.test.js` | 3 | Texto do pedido, endereço com acento e símbolo, a API devolve uma imagem |
| `graficos.test.js` | 4 | Preço com desconto, resumo por categoria e toda categoria traduzida |
| `entrega.test.js` | 5 | Distância SP–RJ (cerca de 360 km), loja mais perto, frete cresce com a distância |
| `conta.test.js` | 3 | Primeiro nome e que só o e-mail é guardado |
| `paginas.test.js` | 6 | Cabeçalho, rodapé e login iguais nas três páginas, e nenhum link quebrado |

---

## 9. Git-flow e versões

O projeto segue o **git-flow**, um combinado sobre para que serve cada branch (detalhes em [git-flow.md](git-flow.md)):

| Branch | Para quê |
|---|---|
| `main` | Só versões prontas, cada uma com uma tag (v0.1.0 ... v0.11.0) |
| `develop` | A próxima versão em construção |
| `feature/...` | Uma tarefa de cada vez, como `feature/calculo-do-frete` |
| `release/x.y.z` | Fecha uma versão: número, histórico e README |
| `hotfix/x.y.z` | Correção rápida do que já foi lançado (0.4.1 e 0.5.1) |
| `gh-pages` | Cópia da `main` que o GitHub Pages publica |

**Cada feature tem sua branch no GitHub**, como `feature/carrinho-de-compra`, `feature/pagina-de-contato` e `feature/tela-de-login`. A lista completa, agrupada por parte do site, está em [git-flow.md](git-flow.md#features-do-projeto). No GitHub, ela aparece na aba **Branches**.

Os commits seguem um padrão no começo da mensagem: `feat:` para função nova, `fix:` para correção, `style:` para visual, `test:` para testes e `chore:` para manutenção.

### Versões e epics

| Versão | Epic | Entrega |
|---|---|---|
| 0.1.0 | 01 | Documentação, git-flow e equipe |
| 0.2.0 | 02 | Teste da API, cards e limite de 20 |
| 0.3.0 | 03 | Cabeçalho e rodapé |
| 0.4.0 | 04 | Carrossel, busca e impacto visual |
| 0.5.0 | 05 | Benefícios e filtro (feito pelo Amaral) |
| 0.6.0 e 0.7.0 | 08 | Carrinho, compra, QR code e os 3 botões |
| 0.8.0 | 06 | Página de contato |
| 0.9.0 | 07 | Página sobre nós e visual novo |
| 0.10.0 | 09 | Gráficos |
| 0.11.0 | 10 | Login, frete e mapa com Leaflet |
| 0.11.1 | | Este guia |
| 0.11.2 | | Código organizado (clean code) |
| 0.11.3 | 10 | Frete somado na compra |

O Epic 08 saiu antes dos Epics 06 e 07. Por isso, a partir da 0.6.0, o número da versão segue a ordem de entrega e não o número do epic. O histórico completo está em [CHANGELOG.md](../CHANGELOG.md).

---

## 10. Roteiro para apresentar (cerca de 5 minutos)

1. **Abra o site** e mostre o topo: a vitrine e o cabeçalho que fica fixo ao rolar.
2. **Busque "relógios"** e explique a tradução para `watch`. Depois clique numa categoria no filtro.
3. **Clique no + de um produto** e mostre o número do carrinho subindo. Abra os detalhes de outro produto e mostre os 3 botões.
4. **Abra o carrinho**, mude uma quantidade e **finalize a compra**. Escolha o estado na parte Entrega, troque entre Econômica e Expressa e mostre o total e o QR code mudando. Se der, leia o QR code com o celular.
5. **Calcular frete:** escolha um estado e explique a loja mais perto e o preço pela distância.
6. **Ver em gráficos:** troque as abas e explique a escala do preço.
7. **Entrar:** faça login e mostre o "Olá" no cabeçalho. Explique que só o e-mail é guardado.
8. **Contato:** mostre o formulário e o mapa. Clique numa loja da lista para o mapa ir até ela.
9. **GitHub:** mostre **Insights > Network** (as branches e merges) e as **Tags** (uma por versão). Se quiser, rode `npm test` e mostre os 41 testes passando.

## 11. Perguntas que o professor pode fazer

**Por que não usaram React ou outro framework?**
Para aprender a base: HTML, CSS e JavaScript puro. O site é pequeno e não precisa de framework.

**De onde vêm os produtos?**
Da API DummyJSON, pedida com `fetch`. Os produtos vêm em inglês e com preço em dólar, como a API manda.

**Por que só 20 produtos?**
Era um pedido do Epic 02. A API recebe `limit=20`, e o código ainda corta em 20 por garantia.

**Como o carrinho continua depois de fechar a página?**
Fica salvo no `localStorage` do navegador.

**Por que somar o preço em centavos?**
Porque o computador erra um pouquinho ao somar números quebrados. Com inteiros, a soma fica exata.

**O pagamento é de verdade?**
Não. O QR code só mostra o resumo do pedido, e nada é cobrado.

**Como o frete é calculado?**
Pela distância em linha reta (fórmula de Haversine) entre a pessoa e a loja mais perto. O preço é uma taxa fixa mais um valor por km, e ele é somado no total da compra.

**A senha do login é guardada?**
Não. A função que guarda a conta só recebe o e-mail.

**Por que `textContent` e não `innerHTML`?**
Segurança. Com `textContent`, um texto vindo da API nunca vira código na página.

**E se a internet cair?**
Cada parte avisa o que houve: a lista mostra "Tentar de novo", o QR code e o mapa mostram um aviso, e o frete pede o estado.

**Como vocês sabem que funciona?**
Pelos 41 testes automáticos e pelos testes no navegador, no computador e no celular, antes de cada versão.

**Por que o Epic 08 veio antes do 06 e do 07?**
Ele chegou primeiro para a equipe. A tabela do README mostra qual versão tem cada epic.

## 12. Limitações (o que o site não faz)

- Não vende de verdade: o carrinho, a compra, o pagamento, o frete e o login são de exercício.
- Os produtos e as descrições ficam em inglês, como a API manda.
- A busca em português entende só as 41 palavras da lista.
- O frete usa a distância em linha reta, não o caminho das estradas.
- As lojas e os endereços são fictícios.
