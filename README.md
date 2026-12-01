# Galeria MZ

**Arte feita em Moçambique, para pendurar em qualquer parede.**

A Galeria MZ é uma plataforma de venda de quadros de artistas e ateliers moçambicanos para o mundo inteiro. Nasceu de uma ideia simples: quem pinta em Moçambique merece uma montra bonita, fácil de usar e que chegue a qualquer país, e quem compra merece conhecer a história de cada obra e saber exatamente o que está a levar para casa.

> Estado do projeto: em desenvolvimento. O fluxo completo de compra, venda e administração já funciona. Os pagamentos online ainda não estão ligados.

## O que se pode fazer

### Quem compra
- Navegar pela galeria, procurar por título, filtrar por categoria e por preço, e ordenar.
- Ver cada quadro com várias fotos, ampliar, ler a história, a ficha técnica (tamanho, peso, materiais, técnica) e ver o vídeo de como foi feito.
- **Ver o quadro "na parede"**: uma pré-visualização à escala, ao lado de um sofá de 2 m, para perceber o tamanho real.
- Conhecer o artista e todas as obras dele.
- Escolher a moeda (MT, USD, EUR, GBP, ZAR ou BRL): os preços são convertidos automaticamente.
- Registar o pedido e continuar a conversa pelo WhatsApp, onde recebe os dados de pagamento. O valor final fica fixado no momento do pedido.

### Quem vende (artistas e empresas)
- Criar conta, aceitar os termos e aguardar aprovação.
- Publicar quadros com várias fotos, escolher a foto principal, editar, ocultar e controlar o stock (um quadro pode ter várias unidades ou reproduções).
- Definir o preço sempre em meticais, o valor que realmente quer receber.
- Acompanhar os pedidos e marcar como enviados. Os dados do cliente só aparecem depois de o pagamento estar confirmado.

### Administração
- Aprovar ou bloquear vendedores, com motivo. Um vendedor bloqueado pode pedir o desbloqueio.
- Remover ou restaurar anúncios que não cumpram as regras, explicando o motivo ao vendedor.
- Gerir os pedidos: confirmar o pagamento (o stock desce), marcar como enviado ou entregue, ou cancelar (o stock volta).
- Atualizar as taxas de câmbio quando for preciso.

## Como funcionam os preços

O artista fixa o preço em **meticais**. A plataforma converte para a moeda do cliente com taxas de câmbio atualizadas todos os dias. Há duas percentagens configuráveis, ambas a `0` por defeito (o cliente vê o preço real):

| Configuração | O que faz |
|---|---|
| `app.preco.comissao-percentagem` | Comissão da plataforma, somada ao preço |
| `app.preco.margem-cambio-percentagem` | Margem de proteção contra variações do câmbio (só em moedas estrangeiras) |

O artista recebe sempre o valor que pediu. As taxas ficam guardadas em cada pedido, por isso nada muda depois de o cliente o registar.

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security (JWT), Spring Data JPA |
| Base de dados | MySQL / MariaDB, migrações com Flyway |
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Câmbio | [ExchangeRate-API](https://www.exchangerate-api.com) (taxas diárias) |

Backend e frontend vivem na mesma pasta, para o projeto ficar leve e simples de mexer.

## Estrutura

```
galeria-mz/
├── backend/     API em Spring Boot
├── frontend/    Site em React + TypeScript
├── uploads/     Fotos dos quadros (não vai para o Git)
└── README.md
```

## Como correr no seu computador

**Precisa de:** Java 21, Node.js e MySQL ou MariaDB (por exemplo, o XAMPP).

1. **Base de dados.** Ligue o MySQL e crie uma base vazia:
   ```sql
   CREATE DATABASE galeria_mz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
   As tabelas são criadas automaticamente quando o backend arranca.

2. **Backend.**
   ```bash
   cd backend
   ./mvnw spring-boot:run        # no Windows: .\mvnw spring-boot:run
   ```
   A API fica em `http://localhost:8080`.

3. **Frontend.** Crie o ficheiro `frontend/.env` com o número de WhatsApp da plataforma (só dígitos, com indicativo):
   ```
   VITE_WHATSAPP=258XXXXXXXXX
   ```
   Depois:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   O site abre em `http://localhost:5173`.

## Próximos passos

- Pagamentos integrados: M-Pesa, e-Mola, bancos e carteiras internacionais.
- Avisos por email ou WhatsApp quando o estado de um pedido mudar.
- Painel de acertos de contas com os artistas.
- Publicação em servidor, com domínio próprio.

## Autor
Nelson Nhavene
nelsonnhavenee@gmail.com
