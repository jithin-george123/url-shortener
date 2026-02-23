# Dockerized URL Shortener Dashboard Application

Production-style full-stack URL shortener with a modern dashboard UI.

## Tech Stack

- Frontend: HTML, CSS, Vanilla JavaScript + Tailwind CSS CDN
- Backend: Node.js + Express
- Database: MongoDB
- Containerization: Docker + Docker Compose
- API: REST + JSON

## Folder Structure

```text
.
|-- backend
|   |-- Dockerfile
|   |-- package.json
|   |-- .env.example
|   `-- src
|       |-- app.js
|       |-- server.js
|       |-- config
|       |   `-- db.js
|       |-- controllers
|       |   |-- activityController.js
|       |   |-- redirectController.js
|       |   `-- urlController.js
|       |-- middleware
|       |   |-- activityLogger.js
|       |   `-- errorHandlers.js
|       |-- models
|       |   |-- Activity.js
|       |   `-- Url.js
|       |-- routes
|       |   |-- activityRoutes.js
|       |   |-- apiRoutes.js
|       |   `-- urlRoutes.js
|       |-- services
|       |   `-- activityService.js
|       `-- utils
|           |-- generateShortCode.js
|           `-- validators.js
|-- frontend
|   |-- Dockerfile
|   |-- nginx.conf
|   |-- index.html
|   |-- styles.css
|   `-- app.js
`-- docker-compose.yml
```

## Architecture

- Frontend is served via Nginx.
- Nginx proxies `/api/*` to backend REST API and `/:shortCode` to backend redirect handler.
- Backend handles URL creation, retrieval, deletion, sorting/filtering/search.
- MongoDB stores URL documents and activity timeline events.
- Redirect endpoint increments clicks and logs click activity.
- QR codes are generated server-side as Data URLs and rendered in dashboard.

## API Endpoints

- `GET /api/health`
- `POST /api/urls`
- `GET /api/urls?search=&sortBy=&order=&tag=`
- `DELETE /api/urls/:id`
- `GET /api/activities?limit=40`
- `GET /:shortCode` (redirect)

## Setup and Run

### Prerequisites

- Docker
- Docker Compose

### Run

```bash
docker-compose up --build
```

Open:

- Dashboard: [http://localhost:8080](http://localhost:8080)
- Backend health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)

Quick launch link:
- [Run the app](http://localhost:8080)
## Notes

- Mongo data is persisted in Docker volume `mongo_data`.
- Short code uniqueness is enforced with a Mongo unique index.
- Dark mode is persisted in browser localStorage.
- Tags support multiple values (comma-separated).


