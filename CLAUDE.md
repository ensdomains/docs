# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the official ENS documentation site ([docs.ens.domains](https://docs.ens.domains)), built with [Vocs](https://vocs.dev/) and deployed to Cloudflare Workers with Static Assets.

## Commands

```bash
# Install dependencies
bun install

# Start development server (generates content first, then serves)
bun run dev

# Build for production
bun run build

# Serve the production build (static assets + API Worker) locally with Wrangler
bun run build && bun run preview

# Type-check the site and the Worker
bun run check

# Build and deploy to Cloudflare Workers
bun run deploy

# Regenerate external content only
bun run generate

# Format code
bunx prettier --write .
```

**Requirements:** Bun 1.2.8+, Node 22+

## Architecture

### Content Generation (`scripts/`)

External content is fetched at build time via `bun run generate`:

- **ensips.ts**: Fetches ENSIPs from [ensdomains/ensips](https://github.com/ensdomains/ensips), converts to MDX, generates sidebar JSON
- **deployments.ts**: Fetches contract addresses from [ensdomains/ens-contracts](https://github.com/ensdomains/ens-contracts) staging branch
- **dao-proposals.ts**: Scans local `src/pages/dao/proposals/` for proposal files (named like `1.2.mdx` for Term 1, Proposal 2)

Generated files go to `src/data/generated/` and `src/pages/ensip/`. These are cached locally—delete them to re-fetch.

### Documentation Structure

- **`src/pages/`**: MDX documentation content organized by topic (contracts, dao, resolvers, web, wrapper, etc.)
- **`src/components/`**: React components used in MDX files (e.g., `ContractDeployments.tsx`, `Libraries.tsx`)
- **`src/data/`**: Static data files and generated JSON from build scripts

### Configuration

- **`vocs.config.ts`**: Main Vocs config with sidebar structure, theme, and edit links. Uses `renderStrategy: 'full-static'`, so `vocs build` pre-renders every page to `dist/public`
- **`src/pages/_root.css`** / **`src/pages/_layout.tsx`**: Global styles and the client layout (Wagmi/React Query providers). Components using hooks need `'use client'`
- **`public/`**: Static assets plus Cloudflare `_headers` (CSP) and `_redirects`
- **`scripts/markdown-twins.ts`**, **`scripts/csp-hashes.ts`**: Post-build steps that publish each page's Markdown at `<path>.md` and add per-page CSP hashes for Vocs' inline scripts
- **`worker/`**: Small Cloudflare Worker for `/api/*` (OG images, Plausible proxy, CCIP-Read example gateway). Everything else is served by Workers Static Assets, configured in `wrangler.jsonc`

### Code Style

Uses Prettier with:

- No semicolons
- Single quotes
- 2-space indentation
- Import sorting (third-party → @/ → relative)
