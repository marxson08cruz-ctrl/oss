API REST simples de Restaurantes

Descrição
Uma API REST mínima implementada com o módulo `http` do Node.js (sem dependências externas). Permite criar, listar, atualizar e excluir restaurantes, com persistência simples em arquivo JSON (`data/restaurants.json`).

Como executar
Requer Node.js (v12+).

Abra um terminal na pasta `restaurant-api` e execute:

```powershell
node index.js
```

O servidor por padrão escuta a porta 3000.

Endpoints
- GET /restaurants
  - Lista todos os restaurantes.
- GET /restaurants/:id
  - Retorna restaurante por id (inteiro).
- POST /restaurants
  - Cria um restaurante. Corpo JSON: { "name": "Nome", "address": "Endereço" }
- PUT /restaurants/:id
  - Atualiza restaurante existente. Corpo JSON igual ao POST.
- DELETE /restaurants/:id
  - Remove restaurante.

Exemplos rápidos usando curl (Windows PowerShell):

```powershell
# Listar
curl http://localhost:3000/restaurants

# Criar
curl -Method POST http://localhost:3000/restaurants -Body '{"name":"Pizzaria X","address":"Rua A, 123"}' -ContentType 'application/json'

# Atualizar
curl -Method PUT http://localhost:3000/restaurants/1 -Body '{"name":"Pizzaria Y","address":"Rua B, 45"}' -ContentType 'application/json'

# Deletar
curl -Method DELETE http://localhost:3000/restaurants/1
```

Observações
- Implementação intencionalmente simples para uso acadêmico.
- Se preferir, posso adaptar para usar Express, o que exigirá `npm init` e instalar dependências.
