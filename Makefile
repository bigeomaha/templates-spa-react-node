.PHONY: dev stop build check ci test test-unit test-integration \
        coverage db-migrate db-generate db-seed db-studio db-reset \
        setup install review

# ── Development ─────────────────────────────────────────────────
dev:
	docker compose up

stop:
	docker compose down

build:
	npm run build --prefix frontend
	npm run build --prefix backend

# ── Setup ────────────────────────────────────────────────────────
setup:
	cp .env.example .env.local
	npm run install:all
	npx husky init
	@echo "Setup complete. Edit .env.local with your values, then run: make dev"

install:
	npm run install:all

# ── Quality ──────────────────────────────────────────────────────
check:
	npm run typecheck --prefix frontend
	npm run typecheck --prefix backend
	npm run lint --prefix frontend
	npm run lint --prefix backend

# ── Tests ────────────────────────────────────────────────────────
test:
	npm run test --prefix backend
	npm run test:run --prefix frontend

test-unit:
	npm run test:unit --prefix backend

test-integration:
	npm run test:integration --prefix backend

coverage:
	npm run test:coverage --prefix backend

# ── CI (mirrors GitHub Actions) ──────────────────────────────────
ci:
	docker compose -f docker-compose.test.yml up \
	  --abort-on-container-exit \
	  --exit-code-from backend_test

# ── Database ─────────────────────────────────────────────────────
db-migrate:
	npm run db:migrate --prefix backend

db-generate:
	npm run db:generate --prefix backend

db-seed:
	npm run db:seed --prefix backend

db-studio:
	npm run db:studio --prefix backend

db-reset:
	@echo "WARNING: This will delete all data."
	@read -p "Continue? [y/N] " confirm && [ "$$confirm" = "y" ]
	npm run db:reset --prefix backend

# ── AI Review ────────────────────────────────────────────────────
review:
	node .github/scripts/ai-review.js
