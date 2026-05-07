# VS Code in the Browser

Run VS Code entirely inside Docker and access it at a URL.
No local install required — any device with a browser becomes a full development environment
with GitHub Copilot, the AI pipeline, your dev stack, and your project all in one isolated space.

---

## The options

| Option | Copilot support | Requires internet | Best for |
|--------|----------------|-------------------|---------|
| **VS Code Tunnel** (Microsoft official) | ✓ Full native | Yes | This template — full Copilot |
| **code-server** (Coder, open source) | ✗ Workaround only | No | Offline / air-gapped |
| **openvscode-server** (Gitpod) | ✗ Workaround only | No | Closest to upstream VS Code |

**Use VS Code Tunnel for this template.** The entire pipeline depends on GitHub Copilot agents.
Microsoft's Terms of Service prevent non-Microsoft VS Code builds (code-server, openvscode-server)
from accessing the official marketplace where Copilot lives. Don't fight it — use the tunnel.

---

## Option A — VS Code Tunnel (recommended)

### How it works

```
Docker container runs VS Code CLI
  → CLI authenticates with GitHub (one-time)
  → Creates encrypted tunnel via Microsoft relay
  → You open vscode.dev in any browser
  → Full VS Code + Copilot + your project
```

### Add to docker-compose.yml

```yaml
services:

  # Add this alongside your existing frontend/backend/db services
  vscode:
    image: mcr.microsoft.com/devcontainers/base:ubuntu
    volumes:
      - .:/workspace                         # your entire project
      - vscode_extensions:/root/.vscode-server  # extension cache
    working_dir: /workspace
    environment:
      - TUNNEL_NAME=${TUNNEL_NAME:-my-project-dev}
    command: >
      bash -c "
        apt-get update -q && apt-get install -y curl &&
        curl -fsSL 'https://code.visualstudio.com/sha/download?build=stable&os=cli-alpine-x64'
          -o /tmp/code.tar.gz &&
        tar -xzf /tmp/code.tar.gz -C /usr/local/bin &&
        code tunnel --accept-server-license-terms --name $$TUNNEL_NAME
      "
    stdin_open: true
    tty: true
    # No ports needed — tunnel handles all connectivity

volumes:
  postgres_data:
  vscode_extensions:    # ← add this to your existing volumes block
```

Add to `.env.local`:
```bash
TUNNEL_NAME=my-project-dev   # your unique tunnel name
```

### First run

```bash
docker compose up vscode
```

You'll see:
```
To grant access to the server, please log into https://github.com/login/device
and use code: XXXX-XXXX

VS Code Server is running at: https://vscode.dev/tunnel/my-project-dev
```

Open the device activation URL, enter the code, and you're done.
After that the tunnel reconnects automatically on every `docker compose up`.

### Access from anywhere

```
Browser:     https://vscode.dev/tunnel/my-project-dev
Desktop:     Install "Remote - Tunnels" extension → Connect to Tunnel → my-project-dev
Mobile:      Same URL in any browser
```

---

## Option B — code-server (offline / no Microsoft account)

Use this if you need fully self-hosted with no Microsoft dependency,
are working in an air-gapped environment, or don't want a GitHub account.

**Note:** GitHub Copilot requires a workaround (see below).

### Add to docker-compose.yml

```yaml
services:

  vscode:
    image: lscr.io/linuxserver/code-server:latest
    ports:
      - "8080:8080"                     # access at http://localhost:8080
    volumes:
      - .:/workspace
      - codeserver_config:/config
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=America/New_York
      - PASSWORD=${CODE_SERVER_PASSWORD:-changeme}
      - DEFAULT_WORKSPACE=/workspace
    restart: unless-stopped

volumes:
  postgres_data:
  codeserver_config:    # ← add this
```

Add to `.env.local`:
```bash
CODE_SERVER_PASSWORD=your_strong_password
```

### Access

```bash
docker compose up vscode
# Open: http://localhost:8080
# Password: whatever you set above
```

### GitHub Copilot workaround for code-server

Microsoft prohibits non-Microsoft VS Code builds from accessing the official marketplace.
Copilot is only available there. Workaround:

```bash
# 1. On a machine with real VS Code installed, find the installed extension:
ls ~/.vscode/extensions/ | grep copilot

# 2. Navigate to the extension folder and package it:
cd ~/.vscode/extensions/github.copilot-<version>
npx vsce package --allow-missing-repository

# 3. In code-server (browser):
#    Extensions panel → "..." menu → "Install from VSIX"
#    Upload the .vsix file

# Repeat when Copilot updates — this is the main pain point
```

---

## What runs where

| Thing | Container | URL |
|-------|-----------|-----|
| VS Code editor | vscode | vscode.dev/tunnel/name or localhost:8080 |
| Terminal | vscode | VS Code integrated terminal |
| AI agents + Copilot | vscode | VS Code Copilot Chat |
| MCP server | mcp | Connected via .vscode/mcp.json |
| Frontend app | frontend | localhost:3000 |
| Backend API | backend | localhost:3001 |
| Database | db | localhost:5432 |

Everything runs in Docker. Your Mac (or any machine) just runs a browser.

---

## Team setup

Every developer on your team:

```bash
git clone <repo>
cd <project>
cp .env.example .env.local
# edit .env.local with real values
docker compose up
# open https://vscode.dev/tunnel/<tunnel-name>
# authenticate with GitHub once
```

Same Node version, same extensions, same AI pipeline config, same database schema.
No "works on my machine". No local install. No environment drift.

---

## Tradeoffs

**VS Code Tunnel**
- ✓ Full Copilot support
- ✓ Works from any device, anywhere
- ✓ No port exposure required
- ✗ Requires internet connection
- ✗ Microsoft relay in the middle (data passes through Microsoft servers)
- ✗ Requires GitHub account

**code-server**
- ✓ Fully self-hosted, no external dependencies
- ✓ Works offline and on local networks
- ✓ No Microsoft account required
- ✗ GitHub Copilot requires manual .vsix installation and maintenance
- ✗ Open VSX marketplace is smaller than Microsoft marketplace
- ✗ Not the official VS Code binary (fork-based)
