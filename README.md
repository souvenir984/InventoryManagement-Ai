# InventoryManagement-Ai

A modern, high-performance, full-stack Inventory Management Application featuring a React + Vite + TypeScript frontend and a FastAPI backend with PostgreSQL/Supabase database connectivity.

## Project Structure

```text
├── Backend/          # FastAPI REST API, SQLAlchemy, Docker, and PostgreSQL connection setup
├── Frontend/         # React, Vite, Tailwind CSS, TypeScript, and React Router SPA routing
└── README.md         # Comprehensive project documentation
```

## Features

- **Dashboard Panel**: Summary counters (Total Items, Stock Value, Costs, Inventories, Categories) with real-time API integrations.
- **Location & Inventory Management**: Interactive CRUD panel to handle multi-warehouse or stock locations.
- **Category Control**: Modular organizational trees to group inventory items.
- **Item Level CRUD**: High-fidelity overlays to administer detailed stock records (SKU, Minimum stock, Unit prices, Supplier values).
- **Authentication**: JWT token validation with secure hashing and Pydantic schema validation.

## Deployment Setup

- **Frontend**: Fully optimized for **Vercel** with custom SPA rewrites (`vercel.json`).
- **Backend**: Containerized via **Docker** and ready for deployment on **Render** (supporting direct connections to Supabase PostgreSQL).

## Getting Started

### Backend Setup
1. Navigate to `/Backend`
2. Create your virtual environment and install requirements:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Set your variables in `.env` and launch:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to `/Frontend`
2. Install dependencies and start the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
