# Controle Financeiro: Frontend

Interface web do Controle Financeiro, feita com React + Vite + TypeScript.

## Tecnologias

- React + Vite + TypeScript
- Axios (requisições à API)
- shadcn/ui + Tailwind CSS (componentes e estilo)
- Sonner (notificações/toasts)
- Lucide (ícones)

## Como executar

O backend precisa estar rodando. Veja o [README do backend](../backend/README.md).

```bash
npm install
cp .env.exemplo .env
npm run dev
```

Acesse `http://localhost:5173`.

| Script            | Descrição                                   |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento        |
| `npm run build`   | Verifica os tipos e gera a versão de produção |
| `npm run preview` | Abre a versão gerada pelo build             |

## Variáveis de ambiente

| Variável       | Descrição        | Padrão                  |
| -------------- | ---------------- | ----------------------- |
| `VITE_API_URL` | Endereço da API  | `http://localhost:3000` |

## Funcionalidades

- Cadastro e login de usuário
- Resumo do mês com proventos, despesas e saldo
- Listagem dos lançamentos com filtro por mês e por tipo
- Cadastro e edição de lançamentos em um modal
- Exclusão com modal de confirmação
- Mensagens de sucesso e erro em notificações (toasts)
- Opção de sair da conta
- Se o token expirar, o usuário volta para a tela de login

## Estrutura de pastas

```
src/
├── components/
│   ├── ui/                    componentes do shadcn/ui
│   ├── LancamentoDialog.tsx   modal de cadastro e edição
│   └── ExcluirDialog.tsx      modal de confirmação de exclusão
├── lib/
│   ├── api.ts                 instância do Axios (URL da API e token)
│   ├── formatacao.ts          formatação de moeda e data
│   └── utils.ts               utilitário do shadcn/ui
├── pages/
│   ├── Auth.tsx               telas de login e cadastro
│   └── Dashboard.tsx          área de gerenciamento dos lançamentos
├── App.tsx                    controla se o usuário está logado
├── main.tsx                   ponto de entrada
├── types.ts                   tipos usados no projeto
└── index.css                  Tailwind e tema
```

## Autenticação

Após o login, o token e os dados do usuário ficam salvos no `localStorage`. A instância do Axios em `src/lib/api.ts` envia o token automaticamente no header `Authorization` de todas as requisições. Se a API responder `401`, a sessão é apagada e o usuário volta para o login.
