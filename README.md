# QuickSale Flash Sale Backend System

A microservice-based backend system for flash sales built with MERN stack, Kafka, and Docker.

## Architecture

The system consists of the following microservices:

1. **Auth Service** (Port 3001) - User authentication and JWT token management
2. **Inventory Service** (Port 3002) - Product catalog and stock management
3. **Order Service** (Port 3003) - Order creation with idempotency and outbox pattern
4. **Notifier Service** (Port 3004) - WebSocket-based real-time notifications
5. **API Gateway** (Port 3000) - Request routing, JWT verification, and rate limiting

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

## Setup & Running

### Using Docker Compose

\`\`\`bash
# Start all services
docker-compose up --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
\`\`\`

### Services will be available at:
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001
- Inventory Service: http://localhost:3002
- Order Service: http://localhost:3003
- Notifier Service: http://localhost:3004
- MongoDB: mongodb+srv://firstdata:firstdata@cluster0.3erpxfo.mongodb.net/
- Kafka: localhost:9092
- Redis: localhost:6379

## Database Schema

### Users Collection
\`\`\`javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  username: String (unique),
  createdAt: Date
}
\`\`\`

### Products Collection
\`\`\`javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  stock: Number,
  reserved: Number,
  version: Number (for optimistic locking),
  createdAt: Date
}
\`\`\`

### Orders Collection
\`\`\`javascript
{
  _id: ObjectId,
  orderId: String (unique),
  userId: String,
  productId: String,
  quantity: Number,
  status: String (pending|confirmed|failed),
  idempotencyKey: String (unique),
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Outbox Collection
\`\`\`javascript
{
  _id: ObjectId,
  aggregateId: String,
  eventType: String,
  payload: Object,
  published: Boolean,
  createdAt: Date
}
\`\`\`

## API Endpoints

### Authentication

**Register**
\`\`\`bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "username"
}
\`\`\`

**Login**
\`\`\`bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
\`\`\`

**Refresh Token**
\`\`\`bash
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
\`\`\`

### Inventory

**List Products**
\`\`\`bash
GET /api/inventory/products
Authorization: Bearer <access-token>
\`\`\`

**Add Product**
\`\`\`bash
POST /api/inventory/products
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Product Name",
  "description": "Description",
  "price": 99.99,
  "stock": 100
}
\`\`\`

**Reserve Stock**
\`\`\`bash
POST /api/inventory/reserve
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "productId": "product-id",
  "quantity": 5,
  "orderId": "order-id"
}
\`\`\`

### Orders

**Create Order**
\`\`\`bash
POST /api/orders
Authorization: Bearer <access-token>
Idempotency-Key: unique-key-123
Content-Type: application/json

{
  "userId": "user-id",
  "productId": "product-id",
  "quantity": 2
}
\`\`\`

**Get Order**
\`\`\`bash
GET /api/orders/:orderId
Authorization: Bearer <access-token>
\`\`\`

## Event Flow

1. User creates order → Order Service publishes `order.created` event
2. Inventory Service consumes `order.created` → reserves stock → publishes `inventory.result`
3. Order Service consumes `inventory.result` → updates order status → publishes `order.status`
4. Notifier Service consumes `order.status` → sends WebSocket notification to user

## WebSocket Connection

\`\`\`javascript
const socket = io('http://localhost:3004', {
  auth: {
    token: 'your-access-token'
  }
});

socket.on('order.update', (event) => {
  console.log('Order updated:', event);
});
\`\`\`

## Concurrency Safety

- **Optimistic Locking**: Product stock uses version field to detect concurrent modifications
- **Idempotency**: Orders use idempotency keys to prevent duplicate orders
- **Outbox Pattern**: Ensures reliable event publishing even if service crashes

## Development

To run services locally without Docker:

\`\`\`bash
# Terminal 1: Auth Service
cd services/auth-service
npm install
npm run dev

# Terminal 2: Inventory Service
cd services/inventory-service
npm install
npm run dev

# Terminal 3: Order Service
cd services/order-service
npm install
npm run dev

# Terminal 4: Notifier Service
cd services/notifier-service
npm install
npm run dev

# Terminal 5: API Gateway
cd services/api-gateway
npm install
npm run dev
\`\`\`

## Example Flow

1. **Register User**
   \`\`\`bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"user@test.com","password":"pass123","username":"testuser"}'
   \`\`\`

2. **Login**
   \`\`\`bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"user@test.com","password":"pass123"}'
   \`\`\`

3. **Add Product**
   \`\`\`bash
   curl -X POST http://localhost:3000/api/inventory/products \
     -H "Authorization: Bearer <access-token>" \
     -H "Content-Type: application/json" \
     -d '{"name":"Laptop","description":"Gaming Laptop","price":999.99,"stock":50}'
   \`\`\`

4. **Create Order**
   \`\`\`bash
   curl -X POST http://localhost:3000/api/orders \
     -H "Authorization: Bearer <access-token>" \
     -H "Idempotency-Key: order-123" \
     -H "Content-Type: application/json" \
     -d '{"userId":"user-id","productId":"product-id","quantity":1}'
   \`\`\`

5. **Connect WebSocket for Real-time Updates**
   \`\`\`javascript
   const socket = io('http://localhost:3004', {
     auth: { token: 'access-token' }
   });
   socket.on('order.update', console.log);
   \`\`\`

## License

MIT
