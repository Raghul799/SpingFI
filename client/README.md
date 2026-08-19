🚀 SpringFi — AI-Powered Personal Financial Intelligence

SpringFi is a modern, full-stack personal finance application that helps users track spending, eliminate money leaks, set savings goals, and manage category budgets. Powered by NVIDIA NIM (Llama 3.1 8B Instruct), SpringFi automatically parses bank statement PDFs, cleans raw transaction data, provides financial health scoring, and powers an interactive floating AI financial assistant.

✨ Features

🤖 AI Financial Intelligence:
1)PDF Bank Statement Parser: Upload bank statement PDFs to automatically extract, clean merchant names, and categorize transactions.
2)Discretionary Money Leak Detection: Automatically flags non-essential or impulse purchases (e.g., subscriptions, food delivery, game top-ups).
3)AI Financial Health Check: Generates a financial health score (out of 100), total leak summary, and actionable savings advice.
4)Interactive AI Assistant: Floating chat widget powered by Llama 3.1 8B Instruct with live Markdown rendering for conversational queries about your spending.

📊 Dashboard & Financial Analytics
1)Spending Distribution Chart: Interactive Recharts pie chart showing category breakdown percentages.
2)Monthly Category Budgets: Customizable category limits with real-time progress bars and over-budget warnings.
3)Savings Goals Tracker: Create goal targets (e.g., Emergency Fund, New Laptop), log contributions, and track progress percentages.
4)Transaction Management:

     1)Real-time search by merchant/category.

     2)Category and Money Leak filtering.

     3)Manual cash/offline entry modal with real-time AI categorization.

     4)Instant CSV data export for spreadsheet analysis.

     5)Inline deletion and leak status toggling.


🛠️ Tech Stack
Frontend
Framework: React (TypeScript) + Vite

Styling: Tailwind CSS

Icons: Lucide React

Data Visualization: Recharts

Markdown Rendering: React Markdown

Backend
Runtime: Node.js with Express (TypeScript)

Database: PostgreSQL (Hosted on Neon)

ORM: Prisma ORM

Authentication: JWT & Bcrypt password hashing

AI Engine: NVIDIA NIM API (meta/llama-3.1-8b-instruct) via openai SDK

File Processing: Multer & pdf-parse

📁 Project Structure:

SpringFi/
├── client/                   # React Frontend
│   ├── src/
│   │   ├── api/              # Axios client configuration
│   │   ├── components/       # UI Components (Dashboard, SavingsGoalsTracker, etc.)
│   │   ├── App.tsx           # Main Application Router
│   │   └── main.tsx          # Application Entry
│   ├── package.json
│   └── vite.config.ts
└── README.md
│
├── server/                   # Express Backend
    ├── prisma/               # Database Schema
    │   └── schema.prisma
    ├── src/
    │   ├── config/           # Database Connection
    │   ├── controllers/      # Route Controllers (Transactions, Savings, Auth)
    │   ├── middleware/       # JWT Auth Middleware
    │   ├── routes/           # Express API Routes
    │   ├── services/         # AI & PDF Parser Services
    │   └── index.ts          # Server Entry Point
    ├── .env                  # Environment Variables
    └── package.json


⚙️ Getting Started
Prerequisites
Node.js (v18 or higher)

PostgreSQL Database (e.g., Neon Postgres)

NVIDIA Developer Key (NVIDIA NIM API Key)

Setup Environment Variables
Backend (server/.env)
Create a .env file inside the server/ directory:

PORT=5000
DATABASE_URL="postgresql://user:password@ep-example-12345.region.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key"
NVIDIA_API_KEY="nvapi-your_nvidia_nim_api_key"

Installation & Run
1. Backend Setup

# Navigate to server directory
cd server

# Install dependencies
npm install

# Push database schema to PostgreSQL
npx prisma db push

# Generate Prisma Client
npx prisma generate

# Start backend development server
npm run dev

The server will start running on http://localhost:5000.


2. Frontend Setup
# Open a new terminal and navigate to client directory
cd client

# Install dependencies
npm install

# Start frontend development server
npm run dev
The application will open on http://localhost:5173.

🔗 API Routes Overview

Method,Endpoint,Description
POST,/api/auth/register,Register a new user
POST,/api/auth/login,Login and obtain JWT token
GET,/api/transactions,Fetch user transactions
POST,/api/transactions,Manually log a transaction
POST,/api/transactions/upload,Upload bank statement PDF
GET,/api/transactions/health-check,Generate AI health report
POST,/api/transactions/ask,Ask AI Assistant a financial question
PUT,/api/transactions/:id,Update transaction leak status/category
DELETE,/api/transactions/:id,Delete transaction
GET,/api/savings,Fetch user savings goals
POST,/api/savings,Create a new savings goal
PUT,/api/savings/:id/add,Add deposit contribution to a goal
DELETE,/api/savings/:id,Delete savings goal

📝 License
This project is open-source and available under the MIT License.