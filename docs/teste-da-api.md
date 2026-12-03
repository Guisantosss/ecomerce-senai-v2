# Teste da API

- **API:** https://dummyjson.com/products
- **API do QR code:** https://goqr.me/api/ (`api.qrserver.com`)
- **Como repetir:** `npm test` (precisa de Node 22 ou mais novo e de internet)

## Por que a DummyJSON

| API | Resposta | Busca por nome | Limite de itens |
|---|---|---|---|
| DummyJSON | Respondeu | Sim (`/search?q=`) | Sim (`limit`) |
| Fake Store API | Respondeu | Não | Sim (`limit`) |
| Platzi Fake Store | Não respondeu no teste | Não avaliada | Não avaliada |

## Consultas usadas

| Consulta | Endereço |
|---|---|
| Lista | `/products?limit=20` |
| Busca por nome | `/products/search?q=phone&limit=20` |
| Por categoria | `/products/category/laptops?limit=20` |
| Por código | `/products/1` |
| Todos os produtos (gráficos) | `/products?limit=0&select=category,price,discountPercentage,rating` |
| Lista de categorias (só no teste) | `/products/category-list` |
| QR code do pedido | `api.qrserver.com/v1/create-qr-code/?data=…&size=400x400` |

## Casos testados

| Caso | Esperado |
|---|---|
| Lista inicial | 20 produtos, com os campos do card |
| Buscar "phone" | Mais de 20 encontrados, 20 mostrados |
| Buscar nome que não existe, com espaço e símbolo | Lista vazia |
| Categoria "laptops" | Só notebooks |
| Categorias da tela | Iguais às da API |
| Cada palavra em português | Encontra ao menos um produto |
| Acento, maiúscula e plural | Palavra reconhecida |
| Palavra fora da lista | Vai para a API como foi digitada |
| Código 1 | Produto 1, com os campos dos detalhes |
| Código 99999 | Erro 404 com mensagem clara |
| API manda 30 produtos | Site usa 20 |
| Sem internet | Mensagem de erro clara |
| API lenta demais | Mensagem própria |
| Todos os produtos | Mais de 100, e toda categoria tem nome em português |
| Resumo por categoria | Quantidade, preço médio com desconto e nota média certos |
| Resumo do pedido | Número, itens, total e aviso de simulação |
| Texto com acento e símbolo no QR code | Chega inteiro na API |
| API do QR code | Devolve uma imagem PNG |
| Regras do carrinho (somar, estoque, tirar) | Ver `tests/carrinho.test.js` |

Os testes de tradução, limite forçado, falta de internet, lentidão, carrinho e resumo do pedido rodam sem internet. Os outros chamam a API de verdade.
