# DPA Compass Frontend - Docker Deployment Package

## 1. Overview

This package contains the Docker deployment files for the DPA Compass React/Vite frontend.

The application is built using:

- React 19
- Vite 8
- Node.js 22
- Nginx
- Docker

`requirements.txt` is included as a human-readable dependency reference. It is NOT a Python requirements file and must not be installed with pip.

The actual Node dependencies are installed from:

- package.json
- package-lock.json

using:

    npm ci

---

## 2. Required Project Files

Place these Docker files in the root of the frontend project:

    package.json
    package-lock.json
    Dockerfile
    nginx.conf
    docker-compose.yml
    .dockerignore
    requirements.txt

The existing frontend source folders such as `src/` and `public/` must remain in the project.

---

## 3. Prerequisites

For Docker deployment, the deployment machine requires:

- Docker
- Docker Compose

Node.js is NOT required on the deployment machine.

---

## 4. Local Development

From the frontend project directory:

    npm ci
    Copy-Item .env.example .env
    npm run dev

Vite serves the app at `http://localhost:5173`. Edit `.env` to point at the
backend services you are running. The same `.env` is used by local Vite and
Docker Compose, so you don't need separate frontend settings for those two
modes. Vite restarts when `.env` changes; refresh the browser if the page was
already open.

## 5. Build the Docker Image

Open a terminal in the frontend project directory:

    cd dpa-compass-frontend

Build the image:

    docker compose build

Alternatively:

    docker build -t dpacompass-frontend .

---

## 6. Start the Frontend

Using Docker Compose:

    docker compose up -d

The frontend will be available at:

    http://localhost:3000

For a remote server:

    http://SERVER_IP:3000

---

## 7. Check Container Status

    docker ps

The expected container name is:

    dpacompass-frontend

---

## 8. View Logs

    docker logs dpacompass-frontend

For continuous logs:

    docker logs -f dpacompass-frontend

---

## 9. Stop the Frontend

    docker compose down

---

## 10. Restart the Frontend

    docker compose restart

---

## 11. Rebuild After Code Changes

Normal rebuild:

    docker compose down
    docker compose build
    docker compose up -d

Clean rebuild:

    docker compose down
    docker compose build --no-cache
    docker compose up -d

---

## 12. React Router Configuration

The included nginx.conf contains:

    try_files $uri $uri/ /index.html;

This is required so React Router routes continue to work after refreshing pages such as:

    /login
    /dashboard
    /audits
    /applications

---

## 13. Backend API Configuration

Copy `.env.example` to `.env` and set the browser-facing service URLs. Compose
loads these values when it starts the container, and the Docker entrypoint
writes them into runtime config. Changing `.env` does not require rebuilding
the image. Apply edits with:

    docker compose up -d

Compose recreates the frontend container with the new values. Reload the page
to use them. `docker compose restart` alone reuses the old container
environment, so use `docker compose up -d` after editing `.env`.
Compose requires the four service URLs below to be set; it will report a clear
error instead of silently using a localhost URL when one is missing. The
optional report-generation URL defaults to the main API URL.

The supported variables are:

    VITE_API_BASE_URL
    VITE_SOCKET_BASE_URL
    VITE_CONSENT_API_BASE_URL
    VITE_DATA_BREACH_API_BASE_URL
    VITE_REPORT_GENERATION_BASE_URL

Use addresses reachable from the user's browser. If the backend is on another
LAN machine, set each URL to that machine's LAN IP or hostname and the port it
publishes, for example `http://192.168.1.50:8001` (replace the example IP and
port with your backend's actual values). Use the same URL whether the frontend
runs with `npm run dev` or Docker Compose.

For a backend in Docker on that other machine, publish its port on the host
(for example, `8001:8000`) and use the other machine's LAN address with the
published host port. Do not use its private Docker container IP; the browser
cannot normally route to that address. The backend must listen on a network
interface reachable over the LAN, and its host firewall must allow the port.
`localhost` means the user's own machine. These settings are public frontend
values; do not put passwords, tokens, or other secrets here.

---

## 14. WebSocket Configuration

If the application uses Django Channels/WebSockets, make sure the frontend WebSocket URL points to the deployed backend.

Example:

    ws://SERVER_IP:8000/ws/...

For HTTPS deployments, use:

    wss://SERVER_DOMAIN/ws/...

The backend must also allow the frontend origin and expose the WebSocket endpoint.

---

## 15. Troubleshooting

### Container is not running

Check:

    docker ps -a

Then inspect:

    docker logs dpacompass-frontend


### Port 3000 is already in use

Change the host port in docker-compose.yml:

    ports:
      - "3001:80"

Then access:

    http://localhost:3001


### React route gives 404 after refresh

Verify that nginx.conf contains:

    location / {
        try_files $uri $uri/ /index.html;
    }

Then rebuild the image.


### API requests fail

Check:

1. Backend is running.
2. Backend URL is correct.
3. The `.env` values are correct and `docker compose up -d` was run after edits.
4. Django CORS configuration allows the frontend origin.
5. Firewall/security-group rules allow the required backend port.


### WebSocket connection fails

Check:

1. Django Channels is running.
2. Redis is available if required by the backend.
3. WebSocket URL is correct.
4. The backend WebSocket route exists.
5. Production reverse-proxy configuration supports WebSocket upgrades.

---

## 16. Dependency Installation for Local Development

If Node.js is installed locally:

    npm ci

Start development server:

    npm run dev

Build production files:

    npm run build

Preview production build:

    npm run preview

Run lint:

    npm run lint

---

## 17. Important Note About requirements.txt

This project is NOT a Python application.

Do not run:

    pip install -r requirements.txt

For Node dependencies use:

    npm ci

The authoritative dependency files are:

    package.json
    package-lock.json

The requirements.txt file is provided only as a dependency/reference document for deployment documentation.
