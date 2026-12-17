# taquangkhoi.com command interface: `just --list` shows every task.
set shell := ["bash", "-uc"]

default:
    @just --list

# Dev server on http://localhost:3000.
dev:
    pnpm dev

# Production build.
build:
    pnpm build

# Serve the built app locally.
preview:
    pnpm preview

# Build and deploy the Cloudflare Worker.
deploy:
    pnpm run deploy

# Deploy dry run; uploads nothing.
deploy-check:
    pnpm build
    pnpm exec wrangler deploy --dry-run

# Unit tests.
test:
    pnpm test

# Biome check.
check:
    pnpm check
