# Controle Financeiro

Sistema web para registrar e acompanhar despesas e proventos mensais.

- **Backend:** Node.js + Express, autenticação com JWT e senhas com hash (bcrypt)
- **Frontend:** React + Vite + TypeScript, com shadcn/ui (Tailwind CSS) e Axios

Os dados ficam armazenados em memória (vetores), então são perdidos ao reiniciar o servidor.

## Requisitos

- Node.js 18 ou superior

## Como executar

### Backend

```bash
cd backend
npm install
cp .env.exemplo .env
npm run dev
```

A API sobe em `http://localhost:3000`.

### Frontend

Em outro terminal:

```bash
cd frontend
npm install
cp .env.exemplo .env
npm run dev
```

Acesse `http://localhost:5173`.

> No Windows (PowerShell), troque `cp` por `copy`.

## Variáveis de ambiente

**backend/.env**

| Variável         | Descrição                       | Exemplo   |
| ---------------- | ------------------------------- | --------- |
| `PORT`           | Porta da API                    | `3000`    |
| `JWT_SECRET`     | Segredo usado para assinar o JWT | `segredo` |
| `JWT_EXPIRES_IN` | Tempo de expiração do token     | `1h`      |

**frontend/.env**

| Variável       | Descrição         | Exemplo                 |
| -------------- | ----------------- | ----------------------- |
| `VITE_API_URL` | Endereço da API   | `http://localhost:3000` |

## Rotas da API

| Método | Rota                | Autenticação | Descrição                         |
| ------ | ------------------- | ------------ | --------------------------------- |
| POST   | `/cadastro`         | Não          | Cadastra um usuário               |
| POST   | `/login`            | Não          | Faz login e retorna o token       |
| GET    | `/lancamentos`      | Sim          | Lista os lançamentos do usuário   |
| GET    | `/lancamentos/:id`  | Sim          | Busca um lançamento               |
| POST   | `/lancamentos`      | Sim          | Cria um lançamento                |
| PUT    | `/lancamentos/:id`  | Sim          | Atualiza um lançamento            |
| DELETE | `/lancamentos/:id`  | Sim          | Exclui um lançamento              |
| GET    | `/resumo?mes=AAAA-MM` | Sim        | Resumo do mês (proventos, despesas e saldo) |

Nas rotas autenticadas, envie o header:

```
Authorization: Bearer <token>
```

### Filtros da listagem

`GET /lancamentos` aceita os filtros opcionais via query string:

- `mes` — formato `AAAA-MM` (ex: `2026-12`)
- `tipo` — `despesa` ou `provento`
- `categoria` — ex: `Alimentação`

Exemplo: `GET /lancamentos?mes=2026-12&tipo=despesa`

### Exemplos de corpo das requisições

**Cadastro**

```json
{
  "nome": "Maria",
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Login**

```json
{
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Lançamento**

```json
{
  "descricao": "Salário",
  "tipo": "provento",
  "valor": 2500,
  "categoria": "Salário",
  "data": "2026-12-05"
}
```

## Regras

- Cada usuário só acessa os próprios lançamentos. Tentar buscar, editar ou excluir um lançamento de outro usuário retorna `404`.
- O dono do lançamento é definido pelo backend a partir do token.
- Descrição, tipo, valor, categoria e data são obrigatórios.
- O valor deve ser um número positivo.
- O tipo deve ser `despesa` ou `provento`.
- O saldo pode ser negativo.
