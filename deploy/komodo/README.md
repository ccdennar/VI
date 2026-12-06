# CI/CD: GitHub Actions → GHCR → Komodo (GitOps)

This guide takes you from the zip file to automatic, Git-driven deployments on your own server.

## How it works

```
 you push to main
        │
        ▼
 ┌──────────────── GitHub Actions ─────────────────┐
 │ 1. CI: lint · typecheck · build · smoke test    │
 │ 2. Build Docker image → ghcr.io (private)       │
 │ 3. Promote: commit the new image tag + digest   │
 │    to deploy/komodo/compose.yaml   ◄── GitOps   │
 └─────────────────────────────────────────────────┘
        │  GitHub webhook (push)
        ▼
 ┌──────────────── Your VPS ───────────────────────┐
 │ Komodo pulls the repo, sees the new image,      │
 │ pulls it from GHCR, and redeploys the stack.    │
 │   web     → Next.js + Payload (127.0.0.1:3000)  │
 │   backup  → nightly DB + uploads backup         │
 │ Nginx → HTTPS → veritasimperium.com             │
 └─────────────────────────────────────────────────┘
```

- **Git is the source of truth.** What's running is exactly what `deploy/komodo/compose.yaml` on `main` says.
- **Rolling back** means reverting a commit.
- **No inbound SSH from GitHub.** Your server pulls changes itself, so GitHub never needs access to it.
- **Every image is traceable.** Each image is tagged with its commit (`sha-abc1234`) and pinned by digest, so the exact build always runs. A signed build-provenance attestation is attached to each image.

## What each file does

| File | Purpose |
|---|---|
| `.github/workflows/ci.yml` | Checks on every pull request and branch: lint, typecheck, Payload types, build, and a smoke test on a fresh database. On pull requests it also does a Docker build check. |
| `.github/workflows/release.yml` | On `main`: runs CI, builds and pushes the image to GHCR, then commits the new image to `compose.yaml` |
| `.github/dependabot.yml` | Weekly update pull requests for npm, GitHub Actions and Docker |
| `Dockerfile` | Production image: non-root user, health check, standalone Next.js |
| `docker/entrypoint.sh` | Takes a database snapshot **before every start**, so before migrations run. Keeps the last 10. |
| `deploy/komodo/compose.yaml` | The production stack Komodo runs (web and backup) |
| `deploy/komodo/scripts/backup.sh` | Nightly SQLite backup and uploads tarball, with 14-day retention |
| `deploy/komodo/resources.toml` | *Optional:* the Komodo stack defined as code (Resource Sync) |
| `deploy/nginx.conf` | HTTPS reverse proxy for the website |
| `deploy/nginx-komodo.conf` | HTTPS reverse proxy for the Komodo dashboard and webhook |
| `src/app/healthz/route.ts` | `GET /healthz`, used by Docker, Komodo and uptime monitors |

---

## Step 1: Put the code on GitHub

```bash
cd veritas-imperium
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/veritas-imperium.git
git push -u origin main
```

Create the repository on GitHub first, and make it **private**. `.gitignore` already excludes `.env`, databases and uploads, but double-check that `.env` was not committed:

```bash
git ls-files .env   # must print nothing
```

**Allow Actions to write:**

1. Go to Settings → Actions → General → Workflow permissions.
2. Select **Read and write permissions**.
3. Save.

**What the first push does:** the **Release** workflow runs CI, then publishes the image to `ghcr.io/YOUR_GITHUB_USERNAME/veritas-imperium`. GHCR images from a private repository are private.

**Optional, but recommended: require approval before production deploys.**

1. Go to Settings → Environments → `production` → Required reviewers.
2. Add yourself.

The promote step will then wait for your click.

> **Branch protection:** if you protect `main` so that it requires pull requests, allow the `github-actions[bot]` to bypass. Otherwise it can't commit the image update.

## Step 2: Prepare the server (Ubuntu 24.04 or 26.04 LTS)

**Recommended size:** 2 vCPU and 4 GB RAM. The website itself is light, but Komodo runs MongoDB alongside it.

```bash
# As root: create a deploy user and basic hardening
adduser deploy && usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable

# Docker Engine + Compose plugin (official convenience script)
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy

# Nginx + Certbot
apt install -y nginx certbot python3-certbot-nginx

# Backup folder used by the stack
mkdir -p /var/backups/veritas-imperium
```

Then set `PermitRootLogin no` and `PasswordAuthentication no` in `/etc/ssh/sshd_config`, and run `systemctl restart ssh`.

## Step 3: Install Komodo

Follow the official installation guide at **https://komo.do/docs/setup**. It's the authoritative source, and Komodo's files change between versions. In short:

1. Download the official MongoDB compose file and `compose.env` into `/opt/komodo`.
2. Edit `compose.env`. At minimum, set:
   - `KOMODO_HOST=https://komodo.veritasimperium.com`
   - `KOMODO_INIT_ADMIN_USERNAME` and `KOMODO_INIT_ADMIN_PASSWORD`
   - `KOMODO_DATABASE_PASSWORD`, `KOMODO_WEBHOOK_SECRET` and `KOMODO_JWT_SECRET`

   Generate each secret with `openssl rand -hex 24`, and **save `KOMODO_WEBHOOK_SECRET`**, because you'll need it in Step 6.
3. Start it with `docker compose -p komodo -f mongo.compose.yaml --env-file compose.env up -d`.

The Komodo dashboard runs on port 9120. Don't open that port in the firewall. Instead, publish it through Nginx with HTTPS:

```bash
sudo cp deploy/nginx-komodo.conf /etc/nginx/sites-available/komodo.veritasimperium.com
sudo ln -s /etc/nginx/sites-available/komodo.veritasimperium.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d komodo.veritasimperium.com
```

Point a DNS `A` record for `komodo.veritasimperium.com` (and for `veritasimperium.com`) at the server first. **Recommended:** uncomment the `allow`/`deny` lines in that config so only your IP can open the dashboard. `/listener/` must stay public for the GitHub webhook, and Komodo verifies it with your webhook secret.

## Step 4: Give Komodo access to GitHub

Create two GitHub tokens, then add them in Komodo under **Settings → Providers**.

| Komodo setting | GitHub token to create | Permission |
|---|---|---|
| **Git account** (to clone the private repo) | Fine-grained personal access token, for this repository only | *Contents: Read-only* |
| **Registry account** for `ghcr.io` (to pull the private image) | Personal access token (classic). GHCR requires the classic type. | `read:packages` only |

For both, use your GitHub username as the account name. Give the tokens an expiry and set a calendar reminder to rotate them.

## Step 5: Create the stack

**Option A: in the Komodo UI (simplest)**

1. Go to **Stacks → New Stack** and name it `veritas-imperium`.
2. **Server:** this VPS. Komodo adds the local server during installation.
3. **Source:** Git repo.
   - Provider: `github.com`
   - Account: your Git account
   - Repo: `YOUR_GITHUB_USERNAME/veritas-imperium`
   - Branch: `main`
4. **Run directory:** `deploy/komodo`. **File paths:** `compose.yaml`.
5. Under **Advanced → Image registry**, select your `ghcr.io` registry account, so Komodo logs in before pulling.
6. **Environment:**
   ```
   PAYLOAD_SECRET = [[VERITAS_PAYLOAD_SECRET]]
   NEXT_PUBLIC_SERVER_URL = https://veritasimperium.com
   TZ = America/Edmonton
   ```
   Create `VERITAS_PAYLOAD_SECRET` under **Settings → Variables**, mark it **secret**, and use the value from `openssl rand -hex 32`. Add the `SMTP_*` variables too if you want email alerts for new inquiries.
7. Save, then click **Deploy**.

**Option B: configuration as code (Resource Sync)**

1. Edit `deploy/komodo/resources.toml`: replace the username and the server name.
2. Commit the change.
3. In Komodo, create a **Resource Sync** pointing at this repo with resource path `deploy/komodo/resources.toml`, then run it.
4. Select the registry account (Step 5A, item 5) in the stack's Advanced settings.

## Step 6: Connect the GitHub webhook (the GitOps trigger)

1. In Komodo, open the stack → **Config → Webhooks**, and copy the deploy URL. It looks like this:
   `https://komodo.veritasimperium.com/listener/github/stack/<ID>/deploy`
2. In GitHub, go to repository **Settings → Webhooks → Add webhook** and fill it in:
   - **Payload URL:** the URL from step 1
   - **Content type:** `application/json`
   - **Secret:** your `KOMODO_WEBHOOK_SECRET`
   - **Events:** *Just the push event*

From now on, every promote commit makes Komodo redeploy. A push that doesn't change `compose.yaml` simply finds nothing to update.

## Step 7: Publish the website over HTTPS

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/veritasimperium.com
sudo ln -s /etc/nginx/sites-available/veritasimperium.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d veritasimperium.com -d www.veritasimperium.com
```

Then open `https://veritasimperium.com/admin` and create your first admin user. Check `https://veritasimperium.com/healthz`: it should return `{"status":"ok", ...}`, with the deployed version.

---

## Day-to-day

| Task | How |
|---|---|
| **Release a change** | Merge into `main`. CI, then the image, then the promote commit, then Komodo redeploys. Expect about 5–10 minutes. |
| **See what's live** | `/healthz` shows `version: sha-xxxxxxx`. The `image:` line in `compose.yaml` shows the same. |
| **Roll back** | Revert the latest `deploy: promote sha-…` commit on `main`. Komodo redeploys the previous image. |
| **Tagged release** | Push a tag such as `v1.2.0`. The image is also tagged `1.2.0` and `1.2` in GHCR. |
| **Dependency updates** | Review Dependabot's pull requests on Mondays. Each one runs the full CI. |
| **Logs and metrics** | In the Komodo dashboard, open the stack for logs, container stats and a terminal. Server CPU, memory and disk alerts are under **Servers**. |

## Backups and restore

These two layers of backup run automatically:

- **Before every start or deploy:** `prestart-<time>.db` in the data volume under `backups/`. The newest 10 are kept.
- **Nightly at 03:00:** `veritas-<time>.db.gz` and `media-<time>.tar.gz` in `/var/backups/veritas-imperium` on the host. They're kept for 14 days.

**Copy backups off the server too,** for example with `rclone` or `restic` to object storage. A backup on the same disk doesn't protect against losing the server.

**To restore the database:**

```bash
# 1. Stop the web container (Komodo → stack → Stop, or:)
docker stop veritas-imperium
# 2. Copy a backup into the data volume
gunzip -c /var/backups/veritas-imperium/veritas-YYYYMMDDTHHMMSSZ.db.gz > /tmp/restore.db
docker run --rm -v veritas-imperium_veritas_data:/data -v /tmp:/tmp alpine \
  sh -c 'cp /tmp/restore.db /data/veritas.db && rm -f /data/veritas.db-wal /data/veritas.db-shm && chown 1001:1001 /data/veritas.db'
# 3. Start again (Komodo → Deploy)
```

## Troubleshooting

| Symptom | Check |
|---|---|
| Promote step fails with `403` or "push rejected" | Settings → Actions → Workflow permissions must be *Read and write*. Also check branch protection lets `github-actions[bot]` push. |
| Komodo can't pull the image | Make sure the stack's registry account is selected, and that the classic token has `read:packages` and hasn't expired. |
| Webhook shows a red ✗ in GitHub | Check the secret matches `KOMODO_WEBHOOK_SECRET`, and that `https://komodo…/listener/` is reachable from the internet. |
| Container restarts repeatedly | Look at the stack logs in Komodo. A missing `PAYLOAD_SECRET` or `NEXT_PUBLIC_SERVER_URL` stops the stack with a clear message. |
