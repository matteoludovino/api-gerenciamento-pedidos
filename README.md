# 🍽️ Restaurant POS API

> **Enterprise-grade REST API** for restaurant order management (Point of Sale), built with **Node.js · Express · Sequelize ORM · MySQL**.

---

## 📁 Estrutura do Projeto

```
restaurant-pos/
├── migrations/                        # Versionamento do banco de dados
│   ├── 20240101000001-create-clients.js
│   ├── 20240101000002-create-products.js
│   ├── 20240101000003-create-orders.js
│   └── 20240101000004-create-order-items.js
│
├── seeders/                           # Dados iniciais para desenvolvimento
│   ├── 20240101000001-demo-clients.js
│   ├── 20240101000002-demo-products.js
│   └── 20240101000003-demo-orders.js
│
└── src/
    ├── config/
    │   └── database.js                # Config Sequelize (todos os envs)
    │
    ├── models/
    │   ├── index.js                   # Instância Sequelize + associações
    │   ├── Client.js
    │   ├── Product.js
    │   ├── Order.js                   # State machine de status
    │   └── OrderItem.js
    │
    ├── controllers/
    │   ├── clientController.js
    │   ├── productController.js
    │   └── orderController.js
    │
    ├── services/
    │   └── orderService.js            # Lógica de negócio dos pedidos
    │
    ├── routes/
    │   ├── clientRoutes.js
    │   ├── productRoutes.js
    │   └── orderRoutes.js
    │
    ├── middlewares/
    │   ├── errorHandler.js            # Handler global + factory createError()
    │   └── validation.js             # Schemas express-validator
    │
    ├── utils/
    │   └── logger.js                  # Winston logger estruturado
    │
    └── app.js                         # Bootstrap do Express
```

---

## ⚡ Pré-requisitos

| Ferramenta | Versão mínima |
|------------|---------------|
| Node.js    | 18.x          |
| MySQL      | 8.x           |
| npm        | 9.x           |

---

## 🚀 Como Rodar o Projeto

### 1. Clone e instale as dependências

```bash
git clone https://github.com/seu-usuario/restaurant-pos-api.git
cd restaurant-pos-api
npm install
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
# edite o arquivo .env com suas credenciais MySQL
```

Exemplo de `.env`:

```env
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

DB_HOST=localhost
DB_PORT=3306
DB_NAME=restaurant_pos
DB_USER=root
DB_PASS=yourpassword

LOG_LEVEL=info
```

### 3. Crie o banco de dados no MySQL

```sql
CREATE DATABASE restaurant_pos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Rode as Migrations

```bash
npm run db:migrate
```

### 5. (Opcional) Popule com dados iniciais

```bash
npm run db:seed
```

### 6. Inicie o servidor

```bash
# desenvolvimento (hot-reload)
npm run dev

# produção
npm start
```

Servidor disponível em: `http://localhost:3000`

---

## 🗄️ Migrations & Seeders

| Comando | Descrição |
|---------|-----------|
| `npm run db:migrate` | Executa todas as migrations pendentes |
| `npm run db:migrate:undo` | Desfaz todas as migrations |
| `npm run db:seed` | Executa todos os seeders |
| `npm run db:seed:undo` | Desfaz todos os seeders |
| `npm run db:reset` | Undo + migrate + seed (dev) |

---

## 📡 Endpoints da API

Base URL: `http://localhost:3000/api/v1`

### 👤 Clientes

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/clients` | Criar cliente |
| `GET` | `/clients` | Listar todos |
| `GET` | `/clients/:id` | Buscar por ID |
| `PUT` | `/clients/:id` | Atualizar |
| `DELETE` | `/clients/:id` | Remover |

### 🍔 Produtos

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/products` | Criar produto |
| `GET` | `/products` | Listar todos |
| `GET` | `/products/:id` | Buscar por ID |
| `PUT` | `/products/:id` | Atualizar |
| `DELETE` | `/products/:id` | Remover |

### 🧾 Pedidos

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/orders` | Criar pedido com itens |
| `GET` | `/orders` | Listar todos |
| `GET` | `/orders/:id` | Buscar por ID |
| `PATCH` | `/orders/:id/status` | Avançar status |

---

## 🔄 Máquina de Estados do Pedido

```
PENDING ──► PREPARING ──► READY ──► DELIVERED
```

Transições inválidas retornam `HTTP 422 INVALID_STATUS_TRANSITION`.

---

## 🧪 Exemplos de Requisições

### Criar Cliente

```http
POST /api/v1/clients
Content-Type: application/json

{
  "name": "Matteo Ludovino",
  "email": "matteoludovino@email.com",
  "phone": "+55 21 99999-0000"
}
```

**Resposta `201`:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "Matteo Ludovino",
    "email": "matteoludovino@email.com",
    "phone": "+55 21 99999-0000",
    "createdAt": "2024-01-15T12:00:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

---

### Criar Produto

```http
POST /api/v1/products
Content-Type: application/json

{
  "name": "Pizza Margherita",
  "description": "Molho de tomate, mussarela e manjericão.",
  "price": 45.90,
  "stock": 20
}
```

---

### Criar Pedido

```http
POST /api/v1/orders
Content-Type: application/json

{
  "clientId": 1,
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

**Resposta `201`:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "status": "PENDING",
    "total": "65.30",
    "client": {
      "id": 1,
      "name": "Matteo Ludovino",
      "email": "matteoludovino@email.com"
    },
    "items": [
      {
        "id": 1,
        "quantity": 2,
        "priceSnapshot": "28.90",
        "subtotal": "57.80",
        "product": { "id": 1, "name": "X-Burguer Clássico" }
      },
      {
        "id": 2,
        "quantity": 1,
        "priceSnapshot": "7.50",
        "subtotal": "7.50",
        "product": { "id": 3, "name": "Refrigerante Lata" }
      }
    ]
  }
}
```

---

### Avançar Status do Pedido

```http
PATCH /api/v1/orders/1/status
Content-Type: application/json

{
  "status": "PREPARING"
}
```

**Tentativa de transição inválida — Resposta `422`:**
```json
{
  "status": "error",
  "code": "INVALID_STATUS_TRANSITION",
  "message": "Cannot transition from \"PENDING\" to \"DELIVERED\". Allowed next status: \"PREPARING\"."
}
```

---

## 🏗️ Padrões de Resposta

Todas as respostas seguem o envelope:

```json
// Sucesso
{ "status": "success", "data": { ... } }

// Erro
{ "status": "error", "code": "ERROR_CODE", "message": "...", "errors": [] }
```

| HTTP Code | Significado |
|-----------|-------------|
| `200` | OK |
| `201` | Criado |
| `204` | Sem conteúdo (DELETE) |
| `400` | Validação falhou |
| `404` | Recurso não encontrado |
| `409` | Conflito (e-mail duplicado, estoque insuficiente) |
| `422` | Transição de estado inválida |
| `500` | Erro interno |

---

## 🏛️ Decisões de Arquitetura

| Decisão | Motivo |
|---------|--------|
| **MVC + Service Layer** | Controllers finos, lógica de negócio isolada e testável |
| **Transactions Sequelize** | Pedido + itens + decremento de estoque são atômicos |
| **Eager Loading (include)** | Evita N+1 queries ao retornar pedidos com itens/produtos |
| **`priceSnapshot`** | Preserva histórico mesmo se o preço do produto mudar |
| **State Machine no Model** | `canTransitionTo()` e `nextStatus` encapsulam regras no domínio |
| **`createError()` factory** | Erros operacionais padronizados com statusCode e code semântico |
| **Migrations + Seeders** | Versionamento e reprodutibilidade do banco em qualquer ambiente |

---

## 📦 Dependências

| Pacote | Uso |
|--------|-----|
| `express` | Framework HTTP |
| `sequelize` | ORM para MySQL |
| `mysql2` | Driver MySQL para Sequelize |
| `express-validator` | Validação e sanitização de inputs |
| `winston` | Logger estruturado |
| `dotenv` | Gerenciamento de variáveis de ambiente |
| `sequelize-cli` | CLI para migrations e seeders |
| `nodemon` | Hot-reload em desenvolvimento |
