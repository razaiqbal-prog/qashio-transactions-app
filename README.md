# 💸 Simple Expense Tracker

Track your income, expenses, and budgets with a clean, event-driven architecture using **NestJS** and **Next.js**.

---

## 🧰 Tech Stack

### 🛠 Backend
- **Framework**: NestJS with TypeScript
- **ORM**: TypeORM (preferred) or Prisma
- **Database**: PostgreSQL (preferred) or SQL
- **Event Streaming**: Kafka (preferred)

### 💻 Frontend
- **Framework**: Next.js (App Router)
- **Language**: TypeScript + React 18+
- **UI Library**: MUI v7 (DataGrid, Dialogs, Forms)
- **State/Data**: React Query

---

## 📦 Backend Requirements

### 🔁 Transactions
CRUD operations for tracking individual entries:

- Properties:
  - `amount` 💰
  - `category` 🏷️
  - `date` 📅
  - `type` (`income` | `expense`)

### 🏷️ Categories
- Users can create and list categories
- Each transaction must belong to a category

### 💰 Budgets Module
- Set a budget (e.g., $500) per category over a time period (e.g., monthly)
- View current spending vs. budget

#### 🧩 Event-Driven Pattern
- Emit an event when a transaction is created or updated
- Listen for the event to (Optional) :
  - Log activity
  - Check budget usage
  - Perform related actions

---

## ✅ Technical Expectations

- Modular, maintainable structure
- Validate input using **DTOs**
- Centralized and custom error handling
- Auto-generate docs with **Swagger/OpenAPI**
- Use NestJS decorators (built-in and custom)
- JWT-based authentication (optional)

---

## 📡 API Endpoints (Minimum)

### Transactions
- `POST /transactions`
- `GET /transactions`
- `GET /transactions/:id`
- `PUT /transactions/:id`
- `DELETE /transactions/:id`

### Categories
- `POST /categories`
- `GET /categories`

---

## 🖥️ Frontend Requirements

### 🔍 `/transactions` Page
- Fetch transaction data with React Query (`/api/transactions`)
- Display paginated table (10 items per page)
- Support sortable columns and filters
- Reference design: `Transactions.fig`

### 📄 Transaction Detail View
- Click a row → open a modal or drawer
- Display full transaction details

### ➕ Create Transaction (`/transactions/new`)
- Form for adding a new transaction
- Includes category dropdown, date picker, and type selector

### 🚦 UX & Resilience
- Use loading spinners or skeletons
- Show MUI alerts on error
- Handle empty states (e.g., "No transactions found")

---

## 🚀 Backend Bonus Features
- JWT-based authentication
- Custom decorators, Guards, Pipes, filters ..etc.
- Summary/report endpoint (e.g., total income/expense for a date range)
- Filtering, sorting & pagination (by category, date, etc.)
- Unit tests for services/controllers

---

## 🚀 Frontend Bonus Features
- Form validation with Zod/Yup
- Unit tests for UI components and logic
- Global or advanced state management
- UI/UX enhancements beyond base design
- Filtering, sorting & pagination (by category, date, etc.)


---

## 📬 Deliverables

- A public **GitHub repository**

---

## 🚀 Running the Project

To start the entire application, simply run:

```bash
docker-compose up --build
```

This command will:
- Build the Docker images for both frontend and backend
- Start the services defined in `docker-compose.yml`
- Make the application accessible locally

### 🔧 Environment

- The frontend expects `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:3000/api`) so it can talk to the Nest API from both Docker and local dev shells.
- The backend reads the existing `DATABASE_URL` or individual `DB_*` variables plus Kafka settings from `docker-compose.yml`.
- The frontend is running on `http://localhost:4000`

Happy tracking! 💸
