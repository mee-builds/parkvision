# ParkVision AI

Full-stack parking space detection system using YOLOv8, FastAPI, and React.

## Stack
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + React Query + Axios
- **Backend**: FastAPI + SQLAlchemy + JWT Auth
- **AI**: YOLOv8 (Ultralytics) + OpenCV
- **Database**: PostgreSQL (or SQLite fallback)

## Manual Setup

### 1. Database Setup
You can run this project with either **PostgreSQL** or **SQLite**.

#### Option A: PostgreSQL & pgAdmin (Recommended for development/production)
1. Install **PostgreSQL** and **pgAdmin** locally on your machine.
2. Create a database named `parkvision`.
3. In `backend/.env`, configure your database URL:
   ```env
   DATABASE_URL=postgresql+psycopg2://<username>:<password>@localhost:5432/parkvision
   ```

#### Option B: SQLite (Quickest, no setup required)
1. Open `backend/.env` and uncomment the SQLite line (and comment out the PostgreSQL line):
   ```env
   DATABASE_URL=sqlite:///./parkvision.db
   ```

---

### 2. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment:
   ```bash
   python -m venv .venv
   ```
3. Activate the virtual environment:
   - **Windows (PowerShell)**: `.venv\Scripts\Activate.ps1`
   - **Windows (CMD)**: `.venv\Scripts\activate.bat`
   - **macOS / Linux**: `source .venv/bin/activate`
4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   *YOLOv8 weights (`yolov8n.pt`) will automatically download on the first request/run.*

---

### 3. Frontend Setup
1. Open a second terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

---

## Features
- JWT auth (register/login)
- Image & video parking detection (YOLOv8)
- Bounding boxes + occupancy stats
- Detection history
- PDF/CSV reports
- Manual parking-slot annotation (polygon coordinates)
- Admin panel (user management, analytics)
- Dark/light mode

## API Endpoints
See `http://localhost:8000/docs` (auto-generated Swagger UI).

Key routes:
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `POST /detect/image`, `POST /detect/video`
- `GET /history`, `GET /history/{id}`, `DELETE /history/{id}`
- `GET /reports/pdf/{id}`, `GET /reports/csv/{id}`
- `GET /admin/users`, `GET /admin/analytics`

## Folder Structure
```
parkvision-ai/
├── backend/
│   └── app/
│       ├── api/         # FastAPI routers
│       ├── auth/        # JWT + password hashing
│       ├── database/    # SQLAlchemy session
│       ├── detection/   # YOLO inference + slot logic
│       ├── models/      # ORM models
│       ├── services/    # Storage, reports
│       └── core/        # Config, schemas
├── frontend/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── api/
│       └── hooks/
├── uploads/
└── outputs/
```
