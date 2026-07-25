# Construction Project Tracker

Track **Investments, Expenses, and Income** across multiple construction projects with partner-level ledgers and dashboards.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: MySQL 8.0

## Quick Start

### 1. Start MySQL (via Docker)

```bash
docker compose up -d
```

This starts a MySQL 8.0 container on port 3306 with database `construction_tracker`.

### 2. Configure Environment

Edit `backend/.env` (or the root `.env` file) if needed:

```env
DATABASE_URL="mysql://user:password@localhost:3306/construction_tracker"
PORT=3000
```

### 3. Install & Setup Backend

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```

The backend starts on `http://localhost:3000`.

### 4. Install & Setup Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173` and proxies API calls to the backend.

## API Routes

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects with summary |
| GET | `/api/projects/:id` | Project detail with partner stats |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project and all related data |

### Persons
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/persons/project/:projectId` | List persons in project |
| GET | `/api/persons/:id` | Get person details |
| GET | `/api/persons/:id/ledger` | Get person ledger (debit/credit/balance) |
| POST | `/api/persons` | Create person |
| PUT | `/api/persons/:id` | Update person |
| DELETE | `/api/persons/:id` | Delete person and transactions |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions/project/:projectId` | List transactions (filterable by `?person_id=`, `?type=`, `?date_from=`, `?date_to=`) |
| POST | `/api/transactions` | Create transaction (transfers create 2 rows atomically) |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |

## Project Structure

```
construction-tracker/
├── docker-compose.yml
├── .env
├── README.md
├── backend/
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src/
│       ├── index.js
│       ├── middleware/
│       │   └── validate.js
│       ├── routes/
│       │   ├── projects.js
│       │   ├── persons.js
│       │   └── transactions.js
│       └── services/
│           ├── projectService.js
│           ├── personService.js
│           └── transactionService.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── index.js
        ├── context/
        │   └── AppContext.jsx
        └── components/
            ├── Layout.jsx
            ├── ProjectList.jsx
            ├── ProjectDashboard.jsx
            ├── PersonList.jsx
            ├── PersonLedger.jsx
            ├── TransactionForm.jsx
            └── Charts.jsx
```

## Key Design Decisions

- **Inter-partner transfers** are wrapped in a Prisma `$transaction` — both the sender's credit row and receiver's debit row are created atomically.
- **Ledger balance** = `SUM(credit) - SUM(debit)` per person, computed server-side from the transaction table.
- **Deletion** cascades: deleting a project removes its persons and transactions. Deleting a person removes their transactions.
- **Charts** use Recharts for pie (contribution share), bar (income vs expenses), and line (cash flow over time).
