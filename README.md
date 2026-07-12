# GrowEasy CRM AI-Powered CSV Importer

A responsive, high-performance web application designed to bulk import lead records from **any** CSV column structure, layout, or naming convention, dynamically mapping and sanitizing fields using AI.

This repository was created as an assignment submission for the **Software Developer** position at **GrowEasy**.

---

## 🚀 Key Features

* **Intelligent AI Field Mapping**: No fixed column headers required. Whether headers are named `Full Name`, `Contact Detail`, or `Status Info`, the system leverages Large Language Models (Gemini/OpenAI) to map columns to target fields.
* **Interactive Column Schema Mapper**: An interactive drop-down interface on the raw preview screen allowing users to review AI fuzzy mappings and manually override/select specific target database fields prior to confirmation.
* **SaaS-Grade JWT User Authentication**: Secured database APIs using Bearer JWT tokens. Features a glassmorphic login gate (`admin@groweasy.ai` / `password123`) with automatic client-side route redirects.
* **Server-Side SQLite Database (WAL Mode)**: Mapped leads persist in a server-side SQLite database managed via Node's native `DatabaseSync` engine, configured in WAL (Write-Ahead Logging) mode to support concurrent writes.
* **API Rate Limiting & Security Headers**: Integrated API security headers via `helmet` and request rate limiters (`express-rate-limit`) on upload and confirm routes to block automated DoS attacks.
* **Premium Glassmorphic Dark/Light UI**: A modern dashboard design tailored to GrowEasy’s design language (Teal + Orange/Coral accents) with a theme switcher.
* **CSV Structural Preview**: Displays uploaded CSV contents in a responsive, scrollable preview table with sticky headers prior to sending data to the AI.
* **Server-Sent Events (SSE) Progress Tracker**: Real-time batch-by-batch progress reporting ("Processing batch 2 of 5...") so users are never left waiting.
* **Built-in Sample Template Downloader**: A quick download button that provides a messy test CSV containing missing values, split names, mixed statuses, and multiple contact methods.
* **Error Sanitization & Skip Rules**: Automates database cleaning:
  - If a row lacks both email and mobile numbers, it is skipped.
  - Limits `crm_status` and `data_source` to allowed CRM constants.
  - Merges excess emails/mobiles into the consolidation notes field.
* **Offline CRM Leads Database**: Mapped leads persist in the database and are fully viewable and filterable under a dedicated "Manage Leads" dashboard view.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js (App Router, React 19, TypeScript, Vanilla CSS, Jest + React Testing Library)
* **Backend**: Node.js v22 + Express (TypeScript, tsx compiler, Node native test runner)
* **Database**: SQLite (Node.js built-in `DatabaseSync` API)
* **AI Provider**: Google Gemini (via `@google/genai`), Groq API, or OpenAI (via `openai`)
* **CSV Parsing**: PapaParse (Stream processing)

---

## 📁 Repository Structure

```text
├── backend/
│   ├── middleware/
│   │   └── auth.ts             # JWT authentication validation middleware
│   ├── routes/
│   │   ├── auth.ts             # Authentication JWT login routes
│   │   └── import.ts           # Stream uploads & confirm routes (secured via JWT)
│   ├── services/
│   │   ├── ai.service.ts       # LLM prompts, batch logic, & validation rules
│   │   └── db.service.ts       # SQLite WAL database service
│   ├── test/
│   │   └── ai.service.test.ts  # Backend unit tests
│   ├── server.ts               # Express entrypoint (Helmet & Rate Limiting)
│   ├── test_ai.ts              # Clean integration test runner
│   ├── test_messy_mapping.ts   # Messy layout mapping verification test
│   ├── tsconfig.json           # Backend TypeScript configuration
│   └── Dockerfile
├── frontend/
│   ├── __tests__/
│   │   └── ProcessIndicator.test.tsx  # Jest component tests
│   ├── src/
│   │   ├── app/                # Layout, styling, landing page, & login route
│   │   └── components/         # UploadZone, PreviewTable overrides, & virtual list
│   ├── jest.config.mjs         # Jest testing configuration
│   ├── tsconfig.json           # Frontend TypeScript configuration
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml          # Container orchestration config
└── README.md                   # This document
```

---

## 📦 Setup & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.x or v20.x recommended)
* An API Key for [Groq Console](https://console.groq.com/) (recommended/free), [Google Gemini](https://aistudio.google.com/), or [OpenAI](https://platform.openai.com/)

---

### Method A: Local Manual Running

#### 1. Start the Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
4. Edit the `.env` file and insert your API Key:
    ```env
    PORT=5000
    AI_PROVIDER=groq # 'groq', 'gemini' or 'openai'
    GROQ_API_KEY=YOUR_GROQ_API_KEY
    GROQ_MODEL=llama-3.3-70b-specdec # optional model choice
    GEMINI_API_KEY=YOUR_GEMINI_API_KEY
    OPENAI_API_KEY=YOUR_OPENAI_API_KEY
    ```
5. Launch the server in development mode:
   ```bash
   npm run dev
   ```
   *The server runs on `http://localhost:5000`.*

#### 2. Start the Frontend
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The client application runs on `http://localhost:3000`.*

---

### Method B: Docker Compose (Easiest)

If you have Docker and Docker Compose installed, run the entire app locally in containers:

1. Create a `.env` file in the root workspace folder:
    ```env
    AI_PROVIDER=groq
    GROQ_API_KEY=your-groq-api-key
    ```
2. Spin up the containers:
   ```bash
   docker-compose up --build
   ```
3. Access the applications:
   * **Frontend**: `http://localhost:3000`
   * **Backend**: `http://localhost:5000`

---

## 🧪 Unit Tests

The backend includes an automated unit test suite built using **Node.js's native test runner** (no extra testing packages required, ensuring extremely fast execution). 

To run the unit tests:
```bash
cd backend
npm run test:unit
```

To run both the unit tests and the standard integration test (which calls the real AI API using your `.env` key):
```bash
cd backend
npm test
```

To run the messy mapping validation test (which passes simulated Facebook Lead Exports, Google Ads Exports, and messy manual Excel sheets to the AI to verify field extraction and mapping accuracy):
```bash
cd backend
npm run test:messy
```

---

## 🌐 Deployment Instructions

### Frontend (Deploying to Vercel)
The Next.js frontend is fully compatible with Vercel:
1. Install [Vercel CLI](https://vercel.com/cli) or import the repository directly on the [Vercel Dashboard](https://vercel.com/new).
2. Connect the `frontend` folder as the root directory of your Vercel project.
3. Configure the Build Command: `npm run build` and Output Directory: `.next`.
4. Add the environment variables:
   - `NEXT_PUBLIC_API_URL` (pointing to your hosted backend URL, e.g., `https://your-backend.railway.app`).
5. Click **Deploy**.

### Backend (Deploying to Railway / Render)
The Express backend can be deployed to Render or Railway using its Dockerfile or directly as a Node service:

#### Option A: Railway (Using Dockerfile)
1. Link your GitHub repository on Railway.
2. Railway will automatically detect the backend's `Dockerfile` and configure a containerized deployment.
3. In the project settings, add the required Environment Variables:
   - `PORT=5000`
   - `AI_PROVIDER` (e.g. `groq`, `gemini`, or `openai`)
   - `GROQ_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY`
4. Deploy the service and copy the public URL provided.

#### Option B: Render (Web Service)
1. Create a new **Web Service** on Render.
2. Connect your repository and select `backend` as the base directory.
3. Set the Runtime to `Node` and Build Command to `npm install`.
4. Set the Start Command to `npm start`.
5. Under Environment, add your keys and environment configuration variables.

---

## 📋 Target CRM Schema & Rules

Mapped records will conform to the following fields:

| Field | Type | Description / Constraints |
| :--- | :--- | :--- |
| `created_at` | Date String | Parsed to ISO format, convertible via `new Date()`. |
| `name` | String | Cleansed full name (combines split columns). |
| `email` | String | Primary email address. |
| `country_code` | String | Country dialing code (e.g. `+91`, `+1`). |
| `mobile_without_country_code` | String | Phone number excluding country dialing code. |
| `company` | String | Company name. |
| `city` | String | City name. |
| `state` | String | State name. |
| `country` | String | Country name. |
| `lead_owner` | String | Assigned owner. |
| `crm_status` | Enum | Valid values: `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE` |
| `crm_note` | String | Consolidated remarks, secondary emails/phones. |
| `data_source` | Enum | Valid values: `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots` |
| `possession_time` | String | Property possession date/time. |
| `description` | String | Extra lead descriptors. |

### System Logic Constraints:
1. **First-Priority Contact Mappings**: If multiple email addresses or phone numbers are identified, the first is allocated to primary fields (`email` / `mobile_without_country_code`), and remaining entries are concatenated inside `crm_note`.
2. **Mandatory Skip Rule**: If a row contains **neither** a phone number nor an email address, it is skipped. The frontend will separate these out under a "Skipped" tab showing the reason.
