# CSV Analyzer - Full-Stack CSV Analyzer

![CI Pipeline](https://github.com/RonaldCedeno/fullstack-csv-analyzer/actions/workflows/ci.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.11-blue)
![Django](https://img.shields.io/badge/Django-5.0-green)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6)

> Full-Stack CSV Analyzer application built with Django REST Framework, Celery, RabbitMQ, React, and TypeScript.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Architecture](#%EF%B8%8F-architecture)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [CI/CD](#-cicd)
- [Development](#-development)
- [Configuration](#-configuration)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

A full-stack application for analyzing product quotation history. It processes CSV files containing stock codes and matches them against existing quotations to provide insights into:

- **How often** products are quoted
- **Total value** of all quotations for each product
- **Average price** per product

The application allows users to:

1. Upload CSV files containing stock codes
2. Process them asynchronously using Celery
3. Match stock codes against parts and their quote line items
4. Calculate statistics (quote count, total price, average price)
5. View results in real-time via WebSocket
6. Search and filter results through an interactive dashboard

---

## 🛠 Tech Stack

### Backend

- **Django 5.0** - Web framework
- **Django REST Framework** - API development
- **Celery** - Asynchronous task processing
- **RabbitMQ** - Message broker
- **Redis** - Result backend + WebSocket layer
- **PostgreSQL** - Database
- **Django Channels** - WebSocket support
- **Daphne** - ASGI server

### Frontend

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Ant Design** - UI components
- **RTK Query** - API state management
- **WebSocket API** - Real-time updates

### DevOps

- **Docker & Docker Compose** - Containerization
- **GitHub Actions** - CI/CD pipeline
- **pytest** - Backend testing
- **Vitest** - Frontend testing

---

## ✨ Features

### Core Functionality

- ✅ CSV file upload with validation
- ✅ Asynchronous processing with Celery
- ✅ Real-time notifications via WebSocket
- ✅ Paginated results table (10 items per page)
- ✅ Search filtering by stock code
- ✅ Statistics dashboard (totals, averages)
- ✅ Responsive design

### Technical Features

- ✅ Type-safe TypeScript implementation
- ✅ RTK Query for efficient API caching
- ✅ Docker Compose orchestration
- ✅ Healthcheck configurations
- ✅ Atomic Git commits
- ✅ Automated testing suite
- ✅ CI/CD pipeline with GitHub Actions

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────┐
│         Docker Compose Network              │
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │PostgreSQL│  │ RabbitMQ │  │  Redis   │ │
│  │  :5433   │  │  :5672   │  │  :6379   │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘ │
│       │             │             │        │
│       └─────────────┼─────────────┘        │
│                     │                      │
│         ┌───────────▼──────────┐           │
│         │  Django Backend      │           │
│         │  (Daphne :8000)      │◄──────────┼─── HTTP/WS
│         └──────────────────────┘           │
│                     │                      │
│         ┌───────────▼──────────┐           │
│         │  Celery Worker       │           │
│         └──────────────────────┘           │
│                                             │
└─────────────────────────────────────────────┘
                      ▲
                      │ HTTP API + WebSocket
                      │
           ┌──────────┴──────────┐
           │  React Frontend     │
           │  (Vite :5173)       │
           └─────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- Git

### 1. Clone Repository

```bash
git clone https://github.com/RonaldCedeno/fullstack-csv-analyzer.git
cd fullstack-csv-analyzer
```

### 2. Create Environment File

Create the `.env.docker` file (required by Docker Compose):

```bash
# On Windows (CMD)
type nul > backend\.env.docker

# On Linux/Mac
touch backend/.env.docker
```

**Note**: The `.env.docker` file can be left empty - Docker Compose will use default values specified in `docker-compose.yml`.

### 3. Start Backend Services (Docker)

```bash
# Option 1: Start in detached mode (runs in background)
docker-compose up -d

# Option 2: Start without detached mode (see console output)
docker-compose up
```

**Tip**: Use `docker-compose up` (without `-d`) to see all container logs and startup progress in real-time. Use `Ctrl+C` to stop all services when running in foreground mode.

```bash
# Check services status
docker-compose ps

# View logs for all services
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f celery
```

### 4. Seed Database (Optional)

Load sample data for testing:

```bash
docker-compose exec backend python manage.py seed_database
```

This command loads sample parts, quotes, and quote line items from `backend/fixtures/sample.csv`.

### 5. Start Frontend (Local Development)

```bash
cd frontend
npm install
npm run dev
```

### 6. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin (create admin user first)
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)

### 7. Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (if needed)
docker-compose down -v
```

**Note**: If you started services without `-d`, use `Ctrl+C` to stop them.

---

## 📁 Project Structure

```
fullstack-csv-analyzer/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI/CD
│
├── backend/
│   ├── config/                    # Django project settings & config
│   │   ├── settings.py            # Main settings
│   │   ├── test_settings.py       # Test-specific settings
│   │   ├── urls.py                # Root URL configuration
│   │   ├── asgi.py                # ASGI config for Daphne
│   │   ├── wsgi.py                # WSGI config
│   │   └── celery.py              # Celery configuration
│   ├── apps/
│   │   └── csv_analyzer/          # Main Django app
│   │       ├── models.py          # Part, Quote, QuoteLineItem, CsvResult
│   │       ├── tasks.py           # Celery CSV processing tasks
│   │       ├── views.py           # API endpoints (ViewSets)
│   │       ├── serializers.py     # DRF serializers
│   │       ├── urls.py            # API routes
│   │       ├── consumers.py       # WebSocket consumers
│   │       ├── routing.py         # WebSocket routing
│   │       ├── admin.py           # Django admin configuration
│   │       ├── tests/             # pytest tests
│   │       └── management/        # Custom management commands
│   │           └── commands/
│   │               ├── create_admin.py
│   │               └── seed_database.py
│   ├── fixtures/
│   │   └── sample.csv             # Sample CSV for seeding
│   ├── requirements.txt           # Python dependencies
│   ├── pytest.ini                 # pytest configuration
│   ├── Dockerfile                 # Backend container image
│   ├── entrypoint.sh              # Container startup script
│   ├── manage.py                  # Django management script
│   └── BUSINESS_LOGIC_EXPLANATION.md  # Business logic documentation
│
├── frontend/
│   ├── src/
│   │   ├── api/                   # RTK Query configuration
│   │   │   ├── baseApi.ts         # API configuration
│   │   │   └── csvApi.ts          # CSV endpoints
│   │   ├── components/            # React components
│   │   │   ├── common/            # Reusable components (ErrorAlert, LoadingSpinner)
│   │   │   ├── upload/            # UploadButton component
│   │   │   ├── results/           # Results table, filters, stats
│   │   │   └── layout/            # DashboardLayout component
│   │   ├── hooks/                 # Custom React hooks
│   │   │   ├── useCsvResults.ts   # CSV results management
│   │   │   ├── useUploadCsv.ts    # CSV upload logic
│   │   │   └── useWebSocket.ts    # WebSocket connection
│   │   ├── pages/                 # Page components
│   │   │   └── Dashboard.tsx      # Main dashboard page
│   │   ├── types/                 # TypeScript type definitions
│   │   │   ├── api.ts             # API types
│   │   │   └── csvResult.ts       # CSV result types
│   │   ├── utils/                 # Utility functions
│   │   │   └── formatters.ts      # Data formatting
│   │   ├── constants/             # Configuration constants
│   │   │   └── config.ts          # App configuration
│   │   └── store/                 # Redux store
│   │       └── store.ts           # RTK Query store
│   ├── __tests__/                 # Test files
│   │   ├── hooks/
│   │   └── utils/
│   ├── package.json               # Node dependencies
│   └── vitest.config.ts           # Vitest configuration
│
├── docker-compose.yml             # Docker orchestration
└── README.md                      # This file
```

---

## 📡 API Documentation

### Upload CSV

```http
POST /api/upload-csv/
Content-Type: multipart/form-data

Body:
{
  "file": <CSV file>
}

Response:
{
  "message": "CSV file uploaded successfully. Processing started.",
  "task_id": "abc123...",
  "file_name": "data.csv"
}
```

### Get CSV Results

```http
GET /api/csv-results/

Query Parameters:
  - search: string (filter by stock_code)
  - page: number (default: 1)

Response:
{
  "count": 100,
  "next": "http://...?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "stock_code": "ABC123",
      "quotes_found": 5,
      "total_price": "500.00",
      "avg_price": "100.00",
      "file_uploaded": "data.csv",
      "created_at": "2025-01-01T10:00:00Z"
    }
  ]
}
```

**Note**: The API uses server-side pagination with a default page size of 10 results per page.

### WebSocket

```http
WS /ws/csv-progress/

Message Format:
{
  "type": "csv_processing_complete",
  "task_id": "abc123...",
  "file_name": "data.csv",
  "results_created": 50,
  "status": "completed"
}
```

---

## 🧪 Testing

### Backend Tests (pytest)

```bash
cd backend

# Run all tests
pytest -v

# Run specific test file
pytest apps/csv_analyzer/tests/test_tasks.py -v
```

### Frontend Tests (Vitest)

```bash
cd frontend

# Run all tests
npm test

# Run with UI (optional)
npm run test:ui
```

### Test Coverage

**Backend Tests (`test_tasks.py`):**
- CSV processing business logic
- Quote calculations (count, total price, average price)
- Part matching and validation
- Edge cases (missing parts, no quotes)

**Frontend Tests:**
- **`useCsvResults.test.ts`**: Hook tests for stats calculation and filtering
- **`formatters.test.ts`**: Currency, number, and filename formatting utilities

---

## 🔄 CI/CD

### GitHub Actions Pipeline

Automated pipeline runs on every push to `main`:

1. **Backend Tests**
   - Sets up Python 3.11
   - Installs dependencies
   - Runs pytest test suite

2. **Frontend Tests**
   - Sets up Node.js 18
   - Installs dependencies
   - Runs Vitest test suite

3. **Docker Build**
   - Verifies Docker images build successfully
   - Validates docker-compose configuration

4. **Code Quality**
   - Runs flake8 for backend linting
   - Runs ESLint for frontend linting

**View Pipeline**: [GitHub Actions](https://github.com/RonaldCedeno/fullstack-csv-analyzer/actions)

---

## 💻 Development

The project uses Docker for backend services and local development for the frontend.

### Recommended: Docker + Local Frontend

This is the easiest way to develop:

```bash
# Start backend services with Docker
docker-compose up -d

# Start frontend locally
cd frontend
npm install
npm run dev
```

### Backend Development (Optional: Outside Docker)

If you want to run the backend locally:

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed database with sample data (optional)
python manage.py seed_database

# Create admin user (optional)
python manage.py createsuperuser

# Terminal 1: Run Django server with Daphne (for WebSocket support)
daphne -b 0.0.0.0 -p 8000 config.asgi:application

# Terminal 2: Run Celery worker
celery -A config worker --loglevel=info --pool=solo
```

**Note**: You'll still need PostgreSQL, Redis, and RabbitMQ running (via Docker or local install).

### Docker Development Workflow

**Starting the development environment:**

```bash
# Start all backend services in detached mode (runs in background)
docker-compose up -d

# View logs
docker-compose logs -f

# Create admin user (optional)
docker-compose exec backend python manage.py create_admin
```

**Stopping the development environment:**

```bash
# Stop all services (keeps data in volumes)
docker-compose down

# Stop and remove all data
docker-compose down -v
```

**Important**: Keep `docker-compose up -d` running while developing. Use `docker-compose down` when finished.

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Additional Docker Commands

```bash
# Rebuild specific service
docker-compose up -d --build backend

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f celery

# Execute command in backend container
docker-compose exec backend python manage.py shell

# Check container logs
docker-compose logs -f
```

---

## 🔧 Configuration

### Environment Variables

The application uses sensible defaults, so environment variables are optional.

**For Docker** - Create `backend/.env.docker`:
```env
DEBUG=True
SECRET_KEY=your-secret-key-here
POSTGRES_DB=csv_analyzer_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
RABBITMQ_USER=admin
RABBITMQ_PASS=admin
RABBITMQ_HOST=rabbitmq
REDIS_HOST=redis
REDIS_PORT=6379
```

**For Local Development** - Create `backend/.env`:
```env
DEBUG=True
SECRET_KEY=your-secret-key-here
POSTGRES_DB=csv_analyzer_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5433
RABBITMQ_USER=admin
RABBITMQ_PASS=admin
RABBITMQ_HOST=localhost
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Note**: 
- Docker Compose reads from `.env.docker`
- Local development reads from `.env`
- Both are optional and will use defaults if not provided

---

## 🔧 Troubleshooting

### Container Exits Immediately

**Problem**: Containers start and exit immediately with code 255 or similar.

**Solutions**:
- Check logs: `docker-compose logs backend` or `docker-compose logs celery`
- Rebuild without cache: `docker-compose build --no-cache backend celery`
- Ensure `.env.docker` file exists (can be empty)

### Services Won't Start

**Problem**: Services fail to start or are unhealthy.

**Solutions**:
- Check if ports are already in use (PostgreSQL: 5433, Redis: 6379, RabbitMQ: 5672, 15672, Backend: 8000)
- Stop conflicting services: `docker ps` to see running containers
- Check Docker Desktop is running (Windows/Mac)
- Try `docker-compose down -v` to remove volumes and start fresh

---

## 📝 Notes

- **Frontend is not dockerized** - runs locally for development
- **Backend services are containerized** - PostgreSQL, Redis, RabbitMQ, Django, Celery
- **Type-safe** implementation throughout the stack
- **Business logic documentation** - See [backend/BUSINESS_LOGIC_EXPLANATION.md](backend/BUSINESS_LOGIC_EXPLANATION.md) for detailed explanations

---

## 👨‍💻 Author

**Ronald Cedeno**
