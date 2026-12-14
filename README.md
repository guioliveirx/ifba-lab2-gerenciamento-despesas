# Controle Financeiro

Sistema web para registrar e acompanhar despesas e proventos mensais. Cada usuário cria uma conta, faz login e gerencia somente os próprios lançamentos, com um resumo do mês mostrando proventos, despesas e saldo.

- **Proventos:** valores recebidos (salário, bolsa, pagamento por serviços...)
- **Despesas:** valores gastos (alimentação, transporte, moradia...)

## Tecnologias

| Parte    | Tecnologias                                              |
| -------- | -------------------------------------------------------- |
| Backend  | Node.js, Express, JWT (jsonwebtoken), bcryptjs           |
| Frontend | React, Vite, TypeScript, Axios, shadcn/ui, Tailwind CSS  |

## Estrutura

```
.
├── backend/    API REST em Node.js + Express
└── frontend/   Aplicação React + Vite + TypeScript
```

Cada parte tem seu próprio README com mais detalhes:

- [Backend](backend/README.md): instalação, variáveis de ambiente e documentação de todas as rotas
- [Frontend](frontend/README.md): instalação, scripts e organização das pastas

## Como executar

Requisito: **Node.js 18 ou superior**.

**1. Backend** (em um terminal)

```bash
cd backend
npm install
cp .env.exemplo .env
npm run dev
```

**2. Frontend** (em outro terminal)

```bash
cd frontend
npm install
cp .env.exemplo .env
npm run dev
```

Depois é só acessar `http://localhost:5173`.

> No Windows (PowerShell), troque `cp` por `copy`.

## Observação

Os usuários e lançamentos ficam armazenados em memória (vetores). Ao reiniciar o servidor, todos os dados são perdidos.
