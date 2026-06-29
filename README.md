# Aethelgard Legal — Law Firm Management ERP

A secure, high-performance web-based ERP platform designed for law firms to streamline litigation workflows, automate hearing tracking, manage billing operations, organize legal briefs, and coordinate firm staff rosters.

Designed with a premium **Noir & Gold Glassmorphism** user interface based on the firm's strict aesthetic guidelines.

---

## 🏛️ High-Level System Architecture

The project is split into a separated RESTful API backend and a single-page React frontend.

```mermaid
graph TD
    Client[Browser Frontend / React v19] -->|HTTPS Requests| Router[Local Apache Router index.php]
    Router -->|Redirection| FrontendServer[Vite Server Port 3000]
    Client -->|API / JWT Auth| ExpressAPI[Node.js Express API Port 5000]
    ExpressAPI -->|Sequelize ORM| Database[(SQLite / MySQL / Postgres)]
    ExpressAPI -->|node-cron| CronJob[Daily 8:00 AM Hearing Scanner]
    ExpressAPI -->|Private Disk Stream| Storage[backend/uploads/private/]
```

---

## 💎 Noir & Gold Design System
The visual style implements strict corporate identity guidelines:
* **Backgrounds**: Slate-Dark surfaces (`#121317`, `#0D0E12`) with atmospheric WebGL-like gold light leaks.
* **Glassmorphism**: Backdrop blur panels (`backdrop-blur-[20px]`) bordered with subtle gold lines (`#f2ca50` / `rgba(212, 175, 55, 0.2)`).
* **Typography**: Clean, premium sans-serif typography utilizing the **Inter** font family.
* **Spacings**: Custom layouts honoring unified desktop and mobile margins (`p-margin-desktop`, `p-margin-mobile`).

---

## 🔐 Core System Users (Role-Based Access Control)

1. **Super Admin (Firm Owner / Manager)**:
   * Full access to financial ledgers, total collection metrics, and expense outlays.
   * Manage user accounts, reassign cases, and inspect system audit logs.
2. **Lawyer (Senior Litigator)**:
   * View assigned litigation briefs and court schedules.
   * Log judge decisions, request postponements, and schedule court sessions.
3. **Administrative Employee (Associate)**:
   * Onboard new client entities.
   * Create initial case files, allocate contracted budgets, and log administrative outlays.

---

## 🛠️ Tech Stack & Dependencies

### Backend API (`/backend`)
* **Framework**: Node.js & Express.js
* **Security & CORS**: Helmet, Cross-Origin Resource Sharing
* **Authentication**: JWT (JSON Web Tokens) with custom middleware guards
* **Database / ORM**: Sequelize ORM mapping SQLite (default) or PostgreSQL/MySQL
* **Scheduler**: `node-cron` executing daily scans for court date notifications

### Frontend Client (`/frontend`)
* **Core**: React v19 & Vite
* **Styling**: Tailwind CSS v4 & PostCSS integration
* **Animations**: Framer Motion
* **Analytics**: Recharts (for financial forecast visualization)
* **Iconography**: Google Material Symbols Outlined & Lucide React

---

## 📂 Project Structure

```bash
Lawmanagement/
├── backend/                  # RESTful API Backend Service
│   ├── config/               # Database connect configuration
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Authentication and route guards
│   ├── models/               # Sequelize DB schemas & associations
│   ├── routes/               # Express endpoints router
│   ├── scripts/              # node-cron scheduler tasks
│   ├── uploads/private/      # Encrypted document vault storage
│   ├── database.sqlite       # Default local SQLite database file
│   └── server.js             # Express application entrypoint
│
├── frontend/                 # Vite + React Client Application
│   ├── src/
│   │   ├── components/       # Shared UI parts (Sidebar, Navbar)
│   │   ├── context/          # Auth context and API fetch wrappers
│   │   ├── pages/            # Role dashboards, CRM, Vault, Calendar
│   │   └── index.css         # Tailwind directives and custom variables
│   ├── postcss.config.js     # PostCSS loader configuration
│   └── tailwind.config.js    # Design system typography and color rules
│
└── index.php                 # Laragon auto-routing bridge script
```

---

## 🚀 Installation & Local Environment Setup

### Prerequisites
* Node.js (v18+)
* Laragon or Apache Local Virtual Host

### 1. Backend Service Setup
1. Open a terminal in the `/backend` directory.
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Initialize and seed default database schema and roles:
   ```bash
   node seed.js
   ```
4. Start the Express development server:
   ```bash
   npm start
   ```
   *The API will start listening on `http://localhost:5000`.*

### 2. Frontend client Setup
1. Open a terminal in the `/frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React compiler:
   ```bash
   npm run dev
   ```
   *The client interface will run on `http://localhost:3000`.*

### 3. Local Virtual Host Redirection
If using Laragon, maps your workspace to `http://lawmanagement.test/`. 
The custom root **`index.php`** script will automatically detect the Vite dev server and redirect your browser to `http://localhost:3000`.

---

## 🔑 Default Seeded Accounts
| Role | Professional Email | Security Key (Password) |
| :--- | :--- | :--- |
| **Super Admin** | `admin@aethelgard.com` | `password123` |
| **Lawyer** | `lawyer@aethelgard.com` | `password123` |
| **Employee** | `employee@aethelgard.com` | `password123` |

---

## 🛡️ Document Security Protocols
Legal briefs uploaded to Aethelgard Legal are **not** stored in public assets directories. Files are streamed securely from a private directory (`/backend/uploads/private/`) only after verifying the user's active JWT authentication token.
