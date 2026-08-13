# Wax & Wane Records

Small e-commerce site. FastAPI + SQLite backend, React + Vite frontend.

## Backend

```
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

SQLite file `store.db` created automatically on first run, seeded with 8 records.

## Frontend

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — Vite proxies `/api` to the backend on :8000.

## What's there

- Product grid, filter by genre
- Product detail modal
- Cart (server-side, tied to a session cookie) — add/update/remove
- Checkout: decrements stock, creates an order row, clears cart
- Data persists in `store.db` across restarts

## Deploying via Jenkins

`Jenkinsfile` at the repo root builds the frontend, then rsyncs both
apps to a server over SSH: backend runs via **systemd**, frontend is
static files served by **nginx** (which also reverse-proxies `/api` to
the backend, so both sides are same-origin — no CORS setup needed).

Config files are in `deploy/`:

- `deploy/wax-and-wane-backend.service` — systemd unit for the backend
- `deploy/nginx-wax-and-wane.conf` — nginx site config

### One-time server setup

On the target server (Ubuntu/Debian assumed):

```
sudo apt install python3-venv nginx
sudo useradd -m -s /bin/bash deploy          # if it doesn't exist yet
sudo mkdir -p /opt/wax-and-wane
sudo chown deploy:deploy /opt/wax-and-wane
```

Copy the two `deploy/` config files onto the server:

```
sudo cp deploy/wax-and-wane-backend.service /etc/systemd/system/
sudo cp deploy/nginx-wax-and-wane.conf /etc/nginx/sites-available/wax-and-wane
sudo ln -s /etc/nginx/sites-available/wax-and-wane /etc/nginx/sites-enabled/
```

Edit both files: replace `your-server-ip-or-domain` with the real
address, then:

```
sudo systemctl daemon-reload
sudo systemctl enable wax-and-wane-backend
sudo systemctl restart nginx
```

Let the `deploy` user restart the backend service without a password
(Jenkins runs this over SSH):

```
echo "deploy ALL=(ALL) NOPASSWD: /bin/systemctl restart wax-and-wane-backend" | sudo tee /etc/sudoers.d/wax-and-wane
```

### One-time Jenkins setup

1. **Credentials**: add the `deploy` user's SSH private key as an "SSH
   Username with private key" credential — note its ID.
2. **New Pipeline job** → "Pipeline script from SCM" → this repo →
   script path `Jenkinsfile`.
3. Edit the `environment {}` block at the top of the `Jenkinsfile`:
   `DEPLOY_HOST`, `DEPLOY_USER`, `SSH_CREDENTIALS_ID` (the ID from
   step 1).
4. Jenkins agent needs `rsync` and an SSH client available, plus the
   **SSH Agent plugin** installed (provides the `sshagent` step).

Every build: builds the frontend, rsyncs `backend/` and
`frontend/dist/` to the server, reinstalls backend deps in a venv,
restarts the systemd service, then curl-checks both endpoints.

`store.db` on the server is left alone by the deploy (rsync excludes
it) — data survives redeploys as long as you don't wipe `/opt/wax-and-wane/backend`.

## Alternative: Docker (optional, not required for the Jenkins setup above)

If you'd rather containerize instead of using systemd/nginx directly,
`backend/Dockerfile`, `frontend/Dockerfile`, and `docker-compose.yml`
are still in this repo:

```
docker compose up --build
```

Frontend on :8080, backend on :8000. Same env vars apply
(`FRONTEND_ORIGINS`, `VITE_API_URL`, `ENV=production`) — see the
Dockerfiles' comments. This path isn't wired into the Jenkinsfile above;
ask if you want a Docker-based Jenkins pipeline instead.
