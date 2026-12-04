# Git-flow do projeto

Git-flow é um combinado sobre para que serve cada branch (linha de trabalho).

| Branch | Para que serve | Sai de | Volta para |
|---|---|---|---|
| `main` | Versões prontas, cada uma com sua tag | | |
| `develop` | Próxima versão em construção | `main` | |
| `feature/nome` | Uma tarefa nova | `develop` | `develop` |
| `release/x.y.z` | Fechamento de um epic | `develop` | `main` e `develop` |
| `hotfix/x.y.z` | Correção urgente do que já foi lançado | `main` | `main` e `develop` |
| `gh-pages` | Cópia da `main` que o GitHub Pages mostra no site | `main` | |

Ninguém faz commit direto na `main`, na `develop` nem na `gh-pages`.

## Fazer uma tarefa

```
git switch develop
git pull
git switch -c feature/nome-da-tarefa
git add .
git commit -m "feat: descreve o que foi feito"
git push -u origin feature/nome-da-tarefa
```

No GitHub, abra um pull request (pedido para juntar o código) de `feature/nome-da-tarefa` para `develop`. O colega revisa, aprova e faz o merge.

Depois do merge, **a branch da tarefa continua no GitHub**. Assim cada feature fica separada e fácil de achar na aba **Branches** do repositório.

## Features do projeto

São 35 branches `feature/`, uma por tarefa, agrupadas aqui pela parte do site:

| Parte do site | Branches `feature/` |
|---|---|
| Documentação e fluxo | `documentacao`, `git-flow`, `link-do-projeto`, `guia-do-site`, `organiza-documentacao`, `features-no-github` |
| Produtos e API | `teste-da-api`, `cards-dos-produtos`, `estilo-dos-cards`, `limite-de-20` |
| Cabeçalho e rodapé | `cabecalho`, `rodape`, `menu-em-telas-pequenas`, `cabecalho-em-telas-estreitas` |
| Busca, vitrine e carrossel | `formulario-de-busca`, `busca-no-javascript`, `carrossel`, `impacto-visual`, `visual-novo` |
| Benefícios e filtro (Amaral) | `faixa-de-beneficios`, `filtro-por-categoria` |
| Carrinho e compra | `carrinho-de-compra`, `modal-de-comprar`, `api-qrcode`, `estilo-da-compra`, `tres-botoes-da-compra` |
| Frete | `calculo-do-frete`, `frete-na-compra` |
| Contato e mapa | `pagina-de-contato`, `mapa-leaflet` |
| Sobre nós | `pagina-sobre-nos` |
| Gráficos | `graficos-das-categorias` |
| Login | `tela-de-login` |
| Organização do código | `organiza-css`, `organiza-js` |

Cada branch termina no último commit da tarefa e já está juntada na `develop`. Para ver o que uma feature mudou, abra a branch no GitHub ou rode `git log develop..feature/nome` (vazio quer dizer "já juntada") e `git show` nos commits dela.

## Fechar um epic

Troque `x.y.z` pelo número da versão.

1. Crie a branch: `git switch develop`, `git pull` e `git switch -c release/x.y.z`.
2. Atualize o número em `package.json`, `README.md` e no rodapé de `index.html`. Anote as mudanças no `CHANGELOG.md`.
3. Rode `npm test` e faça o commit.
4. Junte nas duas branches, crie a tag e publique:

```
git switch main
git merge --no-ff release/x.y.z
git tag -a vx.y.z -m "Versão x.y.z"
git switch develop
git merge --no-ff release/x.y.z
git branch -d release/x.y.z
git push origin main develop --follow-tags
git push origin main:gh-pages
```

A última linha atualiza o site. Espere de 1 a 3 minutos.

## Número da versão

O formato é `maior.menor.correção`. Cada entrega de epic sobe o número do meio, na ordem em que fica pronta. Até o Epic 05, o número do epic e o da versão são iguais. O Epic 08 saiu antes dos Epics 06 e 07, então a tabela do README mostra qual versão tem cada epic. Uma correção depois do lançamento sobe o último número, como 0.2.1.

## Mensagens de commit

| Início | Quando usar |
|---|---|
| `feat:` | Função nova |
| `fix:` | Correção |
| `docs:` | Documentação |
| `style:` | Visual |
| `test:` | Testes |
| `refactor:` | Organiza o código sem mudar o que o site faz |
| `chore:` | Configuração e versão |
