# Multi API System

An experimental AI workspace for routing requests across multiple model providers from a single interface.

## Purpose

The project explores a unified client experience for provider selection, response handling, and future failover workflows. It began as a Google AI Studio prototype and is retained as an earlier architecture experiment alongside the newer FATE-AI project.

## Local development

### Prerequisites

- Node.js 20 or newer
- A Gemini API key (optional for local runs; AI calls need one, either set server-side via `GEMINI_API_KEY` or supplied by the user in the UI)

```bash
git clone https://github.com/manav193/Multi_API_system.git
cd Multi_API_system
npm install
cp .env.example .env
```

The server loads `.env` (via `dotenv`); `.env.local` is **not** read. Never commit real API keys. For local development, edit `.env` and set `NODE_ENV=development` and `ALLOW_IN_MEMORY_STORE=true`, `SECURE_COOKIES=false`. The example file is production-oriented.

```bash
npm run dev     # Express + Vite dev server on http://localhost:3000
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (port 3000) |
| `npm run build` | Build the client (`dist/client`) and server bundle (`dist/server/index.cjs`) |
| `npm start` | Run the production bundle (requires `npm run build`) |
| `npm run lint` | Type-check client and server, then run ESLint |
| `npm test` | Run the Vitest suite (no API key needed) |

### Environment variables

See [.env.example](.env.example): `NODE_ENV`, `PORT` (optional, defaults to `3000`), `GEMINI_API_KEY`, `APP_URL`, `ALLOWED_ORIGINS`, `TRUST_PROXY`, `ALLOW_IN_MEMORY_STORE`, `SECURE_COOKIES`.

## Security notes

- Keep provider credentials outside browser-delivered source whenever possible.
- Do not commit `.env` or `.env.local` files.
- Custom keys added in the UI are registered in the server-side in-memory session (not stored in browser `localStorage`) and expire with the session or on logout; treat them as user-supplied session credentials, not durable secret storage.
- Review provider terms and rate limits before enabling public access.

## Project status

This repository represents an earlier multi-provider prototype. For the actively developed provider-routing workspace, see [FATE-AI](https://github.com/manav193/FATE-AI).

## Author

Created by [Manav Agarwal](https://github.com/manav193).
