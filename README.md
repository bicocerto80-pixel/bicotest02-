# 🏗 API RESTful - Bico Certo (Backend)

Este repositório contém o código-fonte gerado estruturalmente para o backend do marketplace de serviços informais **Bico Certo**.

Trata-se de uma arquitetura limpa, escalável (MVC modernizado), assíncrona orientada por TypeScript em cima do ecossistema Node.js.

## 🚀 Tecnologias Integradas

- **Node.js + Express + TypeScript**: Alta performance, tipagem rigorosa, prevenção de bugs e fácil escalabilidade horizontal.
- **Prisma ORM**: Comunicação limpa, versionada (migrations) e segura com banco de dados MySQL ou PostgreSQL. Previne SQL Injections e facilita a escalabilidade rápida via esquemas nativos.
- **Socket.io**: Comunicação via WebSocket Bidirecional que possibilita que os chats aconteçam instantaneamente assim como os eventos descritos em nosso frontend (simulação WhatsApp). Mensagens criptografadas trafegadas e vinculadas aos selos seguros.
- **JWT + Bcrypt**: Armazenamento trancado das senhas e autenticação de usuários e serviços (Tokens). Apenas pessoas e perfis autênticos terão acesso a funcionalidades restritas através de Roles (`CONTRATANTE`, `PRESTADOR`).
- **Segurança (Helmet, RateLimit, CORS)**: Rotas fechadas com regras estritas para barrar robôs (brute-forces), ataques de repetição e vazamento de headers HTTP. 

## 📂 Arquitetura do Projeto

Os arquivos foram gerados no formato de projeto pronto para scale, mas você precisará instalar o **Node.js** em seu Windows para ver a mágica rodar localmente.

```
📁 backend
 ├── 📄 package.json          // Dependências listadas pelo gerenciador local (npm)
 ├── 📄 tsconfig.json         // Configuração das compilações limpas Typescript
 ├── 📄 .env.example          // Variáveis vitais de conexões
 │
 ├── 📁 prisma
 │    └── 📄 schema.prisma    // Todas as 12 tabelas modeladas seguindo perfeitamente os requisitos (Usuários, Assinaturas, Rankings, Pagamentos, etc.)
 │
 └── 📁 src
      ├── 📄 server.ts        // Entrada Principal (Portas HTTP e injeção do socket)
      ├── 📄 app.ts           // Onde todas as rotas e regras defensivas são anexadas  
      ├── 📄 socket.ts        // Central do Chat e Comunicação assíncrona (WebSocket)
      │
      ├── 📁 lib
      │    └── 📄 prisma.ts   // Padrão Singleton do BD para evitar vazamento de memória
      │
      ├── 📁 middlewares
      │    ├── 📄 auth.middleware.ts  // Autorizações JWT e validação de permissões (Jovem, Alfa) 
      │    └── 📄 error.middleware.ts // Tratamento global inteligente de erros assíncronos
      │
      ├── 📁 controllers
      │    └── 📄 auth.controller.ts  // Entrada de regras (Requisição <-> Resposta)
      │
      ├── 📁 services
      │    └── 📄 auth.service.ts     // Lógicas duras isoladas, hash, geração e fluxos
      │
      └── 📁 routes
           └── 📄 auth.routes.ts      // Agrupamento MVC final
```

## 🛠️ Como Iniciar este Servidor

Como detectamos que a sua máquina Windows atualmente **não possui o ambiente de desenvolvimento backend Node.js instalado**, siga rigorosamente estes 3 passos simples para trazê-lo à vida!

### Passo 1: Instale os Requisitos Básicos

1. Faça o download no site oficial: [Node.js (LTS Version)](https://nodejs.org/) e finalize a instalação padrão do Windows ("Next, Next, Finish").
2. Reinicie os terminais/cmd do seu computador.

### Passo 2: Inicialize o projeto via Terminal
Pelo terminal (Ou no VS Code) dentro da exata pasta `backend` abra o CMD ou PowerShell e digite:
```bash
npm install
```
Isso vai baixar milhares de arquivos da web validando todos os pré-requisitos automáticos de segurança na pasta `node_modules/`.

### Passo 3: Conexão e Banco de Dados (PostgreSQL)

Crie num futuro muito próximo seu PostgreSQL gratuito no site *Supabase* ou instale ele em seu próprio servidor/computador.
Depois de instalar:

1. Renomeie o arquivo `.env.example` apenas para `.env`.
2. Altere o valor da variável de ambiente `DATABASE_URL` para apontar ao seu link seguro.
3. Para injetar e criar as tabelas no seu banco automaticamente graças a nossa magia Prisma:
```bash
npx prisma db push
```

### Passo 4: Rodar o Servidor Central
```bash
npm run dev
```

Tudo pronto! Seu servidor Bico Certo emitirá no console que está de pé com PostgreSQL, MVC limpo e Chat Socket rodando escutando a porta padrão 3000. 

A arquitetura e tabelas estruturais de todos os requisitos do marketplace (Usuários com Fotos, Ranking por notas Alfa/Jovem/Filhote, Histórico de Serviços pagos via descontos estritos, Tabelas de Segurança e Auth Centralizada) foram todas criadas nas pastas apropriadas. Tudo isso escalará facilmente por causa do encapsulamento em "Services" e "Controllers" separados!
