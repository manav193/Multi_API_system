# Multi API System

An experimental AI workspace for routing requests across multiple model providers from a single interface.

## Purpose

The project explores a unified client experience for provider selection, response handling, and future failover workflows. It began as a Google AI Studio prototype and is retained as an earlier architecture experiment alongside the newer FATE-AI project.

## Local development

### Prerequisites

- Node.js
- A valid Gemini API key for features that call Google AI services

```bash
git clone https://github.com/manav193/Multi_API_system.git
cd Multi_API_system
npm install
```

Create `.env.local` and configure the environment variables expected by the application. Never commit real API keys.

```bash
npm run dev
```

## Security notes

- Keep provider credentials outside browser-delivered source whenever possible.
- Do not commit `.env` or `.env.local` files.
- Treat browser-stored keys as user-controlled development credentials, not production secret storage.
- Review provider terms and rate limits before enabling public access.

## Project status

This repository represents an earlier multi-provider prototype. For the actively developed provider-routing workspace, see [FATE-AI](https://github.com/manav193/FATE-AI).

## Author

Created by [Manav Agarwal](https://github.com/manav193).
