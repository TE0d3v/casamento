# Nosso Casamento 💍

App para o casal organizar o casamento: orçamento e gastos, convidados, metas, tarefas e o que já está garantido. Funciona no celular e pode ser instalado na tela inicial (PWA), inclusive offline.

## O que tem

- **Início**: contagem regressiva, resumo do orçamento (previsto, pago, quanto sobra dos R$ 30 mil), convidados x meta, próximas tarefas e metas.
- **Gastos**: cada gasto tem categoria, status, valor previsto/fechado e quanto já foi pago. Dá para cadastrar vários orçamentos de fornecedores (nome, contato, valor) e marcar o escolhido. Contatos de WhatsApp e @instagram viram link.
- **Convidados**: quantidade de pessoas por linha (casal = 2), prioridade, grupos (ex.: cerimônia x festa), lado, confirmação de presença. Tem busca, filtros, "colar vários" e simulação de cortes por prioridade para chegar na meta.
- **Metas e tarefas**: tarefas com prazo e responsável, agrupadas por mês, com atrasadas em destaque. Metas podem ser digitadas à mão ou atualizar sozinhas (convidados, total previsto, total pago, tarefas feitas).
- **Já temos**: checklist de igreja, local, cerimonialista etc.
- **Ajustes**: dados do casamento e listas editáveis (categorias com teto, status, grupos, prioridades), backup em arquivo.

## Onde os dados ficam

Por enquanto, no próprio aparelho (localStorage). Use **Ajustes → Exportar backup** e **Importar backup** para passar os dados de um celular para o outro. A camada de dados (`src/store.tsx`, `StorageAdapter`) foi feita para trocar por sincronização (ex.: Supabase) depois, sem perder nada.

## Rodar no computador

```bash
npm install
npm run dev
```

## Publicar no GitHub Pages

1. Suba este projeto para um repositório no GitHub (branch `main`).
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada push na `main` publica em `https://<usuario>.github.io/<repositorio>/`.

## Instalar no celular

- **Android (Chrome)**: abra o link → menu ⋮ → "Adicionar à tela inicial" / "Instalar app".
- **iPhone (Safari)**: abra o link → botão Compartilhar → "Adicionar à Tela de Início".
