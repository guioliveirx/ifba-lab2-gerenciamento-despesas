# Controle Financeiro: Backend

API REST para cadastro de usuários, login com JWT e gerenciamento de lançamentos financeiros (despesas e proventos).

## Tecnologias

- Node.js + Express
- jsonwebtoken (geração e validação do JWT)
- bcryptjs (hash das senhas)
- cors e dotenv

## Como executar

```bash
npm install
cp .env.exemplo .env
npm run dev
```

A API sobe em `http://localhost:3000`.

| Script        | Descrição                                        |
| ------------- | ------------------------------------------------ |
| `npm run dev` | Inicia o servidor reiniciando a cada alteração   |
| `npm start`   | Inicia o servidor normalmente                    |

## Variáveis de ambiente

| Variável         | Descrição                         | Padrão    |
| ---------------- | --------------------------------- | --------- |
| `PORT`           | Porta da API                      | `3000`    |
| `JWT_SECRET`     | Segredo usado para assinar o JWT  | `segredo` |
| `JWT_EXPIRES_IN` | Tempo de expiração do token       | `1h`      |

## Regras de negócio

- As senhas são armazenadas como hash (bcrypt).
- O login gera um JWT com prazo de expiração.
- As rotas de lançamentos e resumo exigem o token e passam pelo middleware `autenticar`.
- O dono do lançamento é definido pelo backend a partir do token. Um `usuarioId` enviado no corpo é ignorado.
- Um usuário nunca acessa lançamentos de outro. Buscar, editar ou excluir um lançamento de outra pessoa retorna `404`, como se ele não existisse.
- Descrição, tipo, valor, categoria e data são obrigatórios.
- O valor deve ser um número positivo.
- O tipo deve ser `despesa` ou `provento`.
- O saldo pode ser negativo quando as despesas superam os proventos.

---

## Rotas

| Método | Rota               | Autenticação | Descrição                          |
| ------ | ------------------ | ------------ | ---------------------------------- |
| POST   | `/cadastro`        | Não          | Cadastra um usuário                |
| POST   | `/login`           | Não          | Faz login e retorna o token        |
| GET    | `/lancamentos`     | Sim          | Lista os lançamentos (com filtros) |
| GET    | `/lancamentos/:id` | Sim          | Busca um lançamento                |
| POST   | `/lancamentos`     | Sim          | Cria um lançamento                 |
| PUT    | `/lancamentos/:id` | Sim          | Atualiza um lançamento             |
| DELETE | `/lancamentos/:id` | Sim          | Exclui um lançamento               |
| GET    | `/resumo`          | Sim          | Resumo do mês                      |

### Configurando o Postman / Insomnia

Para facilitar, crie um **ambiente (environment)** com duas variáveis:

| Variável  | Valor                                   |
| --------- | --------------------------------------- |
| `baseUrl` | `http://localhost:3000`                 |
| `token`   | o token retornado pela rota `/login`    |

Nos exemplos abaixo, `{{baseUrl}}` e `{{token}}` se referem a essas variáveis.

Nas rotas autenticadas, envie sempre o header:

```
Authorization: Bearer {{token}}
```

> No Postman, também dá para usar a aba **Authorization**, escolher **Bearer Token** e informar `{{token}}`.

### Erros de autenticação

Valem para todas as rotas que exigem token:

| Status | Situação                    | Resposta                                    |
| ------ | --------------------------- | ------------------------------------------- |
| 401    | Header não enviado          | `{ "erro": "Token não informado" }`         |
| 401    | Token inválido ou expirado  | `{ "erro": "Token inválido ou expirado" }`  |

---

### POST `/cadastro`

Cadastra um novo usuário.

**Requisição**

```http
POST {{baseUrl}}/cadastro
Content-Type: application/json
```

```json
{
  "nome": "Maria Silva",
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Resposta `201 Created`**

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "email": "maria@email.com"
}
```

**Erros**

| Status | Situação                         | Resposta                                                     |
| ------ | -------------------------------- | ------------------------------------------------------------ |
| 400    | Nome vazio ou ausente            | `{ "erro": "Nome é obrigatório" }`                           |
| 400    | E-mail em formato inválido       | `{ "erro": "E-mail inválido" }`                              |
| 400    | Senha com menos de 6 caracteres  | `{ "erro": "A senha deve ter pelo menos 6 caracteres" }`     |
| 409    | E-mail já cadastrado             | `{ "erro": "E-mail já cadastrado" }`                         |

---

### POST `/login`

Valida as credenciais e retorna o JWT.

**Requisição**

```http
POST {{baseUrl}}/login
Content-Type: application/json
```

```json
{
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Resposta `200 OK`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nome": "Maria Silva",
    "email": "maria@email.com"
  }
}
```

Copie o valor de `token` para a variável `token` do ambiente.

**Erros**

| Status | Situação                  | Resposta                                    |
| ------ | ------------------------- | ------------------------------------------- |
| 400    | E-mail ou senha ausentes  | `{ "erro": "Informe e-mail e senha" }`      |
| 401    | Credenciais incorretas    | `{ "erro": "E-mail ou senha incorretos" }`  |

---

### GET `/lancamentos`

Lista os lançamentos do usuário autenticado, do mais recente para o mais antigo.

**Filtros opcionais (query string)**

| Parâmetro   | Formato                    | Exemplo       |
| ----------- | -------------------------- | ------------- |
| `mes`       | `AAAA-MM`                  | `2026-12`     |
| `tipo`      | `despesa` ou `provento`    | `despesa`     |
| `categoria` | texto (ignora maiúsculas)  | `Alimentação` |

**Requisições**

```http
GET {{baseUrl}}/lancamentos
Authorization: Bearer {{token}}
```

```http
GET {{baseUrl}}/lancamentos?mes=2026-12&tipo=despesa
Authorization: Bearer {{token}}
```

```http
GET {{baseUrl}}/lancamentos?categoria=Moradia
Authorization: Bearer {{token}}
```

**Resposta `200 OK`**

```json
[
  {
    "id": 2,
    "descricao": "Aluguel",
    "tipo": "despesa",
    "valor": 1200,
    "categoria": "Moradia",
    "data": "2026-12-10",
    "usuarioId": 1
  },
  {
    "id": 1,
    "descricao": "Salário",
    "tipo": "provento",
    "valor": 2500,
    "categoria": "Salário",
    "data": "2026-12-05",
    "usuarioId": 1
  }
]
```

Se não houver lançamentos, retorna `[]`.

---

### GET `/lancamentos/:id`

Busca um lançamento específico do usuário autenticado.

**Requisição**

```http
GET {{baseUrl}}/lancamentos/1
Authorization: Bearer {{token}}
```

**Resposta `200 OK`**

```json
{
  "id": 1,
  "descricao": "Salário",
  "tipo": "provento",
  "valor": 2500,
  "categoria": "Salário",
  "data": "2026-12-05",
  "usuarioId": 1
}
```

**Erros**

| Status | Situação                                     | Resposta                                     |
| ------ | -------------------------------------------- | -------------------------------------------- |
| 404    | Lançamento não existe ou é de outro usuário  | `{ "erro": "Lançamento não encontrado" }`    |

---

### POST `/lancamentos`

Cria um lançamento para o usuário autenticado.

**Requisição**

```http
POST {{baseUrl}}/lancamentos
Authorization: Bearer {{token}}
Content-Type: application/json
```

```json
{
  "descricao": "Salário",
  "tipo": "provento",
  "valor": 2500,
  "categoria": "Salário",
  "data": "2026-12-05"
}
```

| Campo       | Tipo   | Regra                                  |
| ----------- | ------ | -------------------------------------- |
| `descricao` | texto  | obrigatório                            |
| `tipo`      | texto  | `despesa` ou `provento`                |
| `valor`     | número | obrigatório e maior que zero           |
| `categoria` | texto  | obrigatório                            |
| `data`      | texto  | data válida no formato `AAAA-MM-DD`    |

**Resposta `201 Created`**

```json
{
  "id": 1,
  "descricao": "Salário",
  "tipo": "provento",
  "valor": 2500,
  "categoria": "Salário",
  "data": "2026-12-05",
  "usuarioId": 1
}
```

**Erros**

| Status | Situação                                   | Resposta                                                       |
| ------ | ------------------------------------------ | -------------------------------------------------------------- |
| 400    | Descrição vazia ou ausente                 | `{ "erro": "Descrição é obrigatória" }`                        |
| 400    | Tipo diferente de despesa/provento         | `{ "erro": "Tipo deve ser \"despesa\" ou \"provento\"" }`      |
| 400    | Valor zero, negativo ou não numérico       | `{ "erro": "Valor deve ser um número positivo" }`              |
| 400    | Categoria vazia ou ausente                 | `{ "erro": "Categoria é obrigatória" }`                        |
| 400    | Data inválida ou fora do formato           | `{ "erro": "Data inválida (use o formato AAAA-MM-DD)" }`       |

**Exemplos de requisições inválidas para testar**

```json
{ "descricao": "Teste", "tipo": "investimento", "valor": 100, "categoria": "Outros", "data": "2026-12-01" }
```

```json
{ "descricao": "Teste", "tipo": "despesa", "valor": -50, "categoria": "Outros", "data": "2026-12-01" }
```

```json
{ "descricao": "Teste", "tipo": "despesa", "valor": "abc", "categoria": "Outros", "data": "2026-12-01" }
```

---

### PUT `/lancamentos/:id`

Atualiza um lançamento do usuário autenticado. Todos os campos devem ser enviados, com as mesmas regras da criação.

**Requisição**

```http
PUT {{baseUrl}}/lancamentos/1
Authorization: Bearer {{token}}
Content-Type: application/json
```

```json
{
  "descricao": "Salário de dezembro",
  "tipo": "provento",
  "valor": 2800,
  "categoria": "Salário",
  "data": "2026-12-05"
}
```

**Resposta `200 OK`**

```json
{
  "id": 1,
  "descricao": "Salário de dezembro",
  "tipo": "provento",
  "valor": 2800,
  "categoria": "Salário",
  "data": "2026-12-05",
  "usuarioId": 1
}
```

**Erros**

| Status | Situação                                     | Resposta                                     |
| ------ | -------------------------------------------- | -------------------------------------------- |
| 404    | Lançamento não existe ou é de outro usuário  | `{ "erro": "Lançamento não encontrado" }`    |
| 400    | Algum campo inválido                         | mesmas mensagens do `POST /lancamentos`      |

---

### DELETE `/lancamentos/:id`

Exclui um lançamento do usuário autenticado.

**Requisição**

```http
DELETE {{baseUrl}}/lancamentos/1
Authorization: Bearer {{token}}
```

**Resposta `204 No Content`** (sem corpo)

**Erros**

| Status | Situação                                     | Resposta                                     |
| ------ | -------------------------------------------- | -------------------------------------------- |
| 404    | Lançamento não existe ou é de outro usuário  | `{ "erro": "Lançamento não encontrado" }`    |

---

### GET `/resumo`

Retorna o total de proventos, o total de despesas e o saldo do mês informado, considerando somente os lançamentos do usuário autenticado.

**Requisição**

```http
GET {{baseUrl}}/resumo?mes=2026-12
Authorization: Bearer {{token}}
```

**Resposta `200 OK`**

```json
{
  "mes": "2026-12",
  "proventos": 2500,
  "despesas": 3100,
  "saldo": -600
}
```

**Erros**

| Status | Situação                          | Resposta                                            |
| ------ | --------------------------------- | --------------------------------------------------- |
| 400    | `mes` ausente ou fora do formato  | `{ "erro": "Informe o mês no formato AAAA-MM" }`    |

---

## Roteiro de teste: isolamento entre usuários

Sequência para demonstrar que um usuário não acessa os lançamentos de outro:

1. `POST /cadastro` com a **Maria** (`maria@email.com`).
2. `POST /cadastro` com o **João** (`joao@email.com`).
3. `POST /login` com a Maria e guarde o token como `tokenMaria`.
4. `POST /login` com o João e guarde o token como `tokenJoao`.
5. Com o `tokenMaria`, faça `POST /lancamentos` e anote o `id` retornado (ex: `1`).
6. Com o `tokenJoao`, tente acessar o lançamento da Maria:

| Requisição (com `tokenJoao`)  | Resultado esperado                         |
| ----------------------------- | ------------------------------------------ |
| `GET /lancamentos`            | `200` com `[]`: o João não vê nada da Maria |
| `GET /lancamentos/1`          | `404 Lançamento não encontrado`            |
| `PUT /lancamentos/1`          | `404 Lançamento não encontrado`            |
| `DELETE /lancamentos/1`       | `404 Lançamento não encontrado`            |
| `GET /resumo?mes=2026-12`     | `200` com todos os valores zerados         |

7. Com o `tokenMaria`, faça `GET /lancamentos/1` e veja que o lançamento continua lá, sem alteração.
