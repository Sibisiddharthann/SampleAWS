# Simple Blog Application (React + FastAPI + MySQL + Docker + Jenkins)

This project is a minimal full-stack blog app built to learn CI/CD. Users can read posts; admins can create, edit, and delete posts.

## Quick Start (Docker)

1. Start the stack:

```bash
docker compose up -d --build
```

2. Open the app:

- Frontend: http://localhost:3000
- Backend: http://localhost:8000/health

Default admin credentials:
- Username: `admin`
- Password: `admin123`

## How It Works (Simple)

- **Frontend (React + Vite)** calls the API and renders posts.
- **Backend (FastAPI)** exposes REST endpoints and uses JWT auth for admin actions.
- **Database (MySQL)** stores users and posts.
- **Docker Compose** runs all services together.
- **Jenkins** runs tests, builds images, and deploys with Docker Compose.

## Key Endpoints

- `GET /posts` ? list published posts
- `GET /posts/{id}` ? read a post
- `POST /admin/login` ? admin login (returns JWT)
- `POST /posts` ? create post (admin only)
- `PUT /posts/{id}` ? update post (admin only)
- `DELETE /posts/{id}` ? delete post (admin only)

## Local Dev Without Docker

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Tests

Backend:

```bash
cd backend
pytest -q
```

Frontend:

```bash
cd frontend
npm test -- --watch=false
```

## CI/CD (Jenkins)

The `Jenkinsfile` has stages:

1. Checkout
2. Backend tests (pytest)
3. Frontend tests (Jest)
4. Build Docker images
5. Deploy with Docker Compose

To run Jenkins via Docker Compose:

```bash
docker compose up -d jenkins
```

Then open: http://localhost:8080

Note: If you want Jenkins to build Docker images, the Jenkins container must have access to Docker. On Windows with Docker Desktop, that requires additional setup (mounting Docker socket / pipe).

## Environment Variables

See `.env` for defaults. You can change credentials, DB name, or JWT secret there.