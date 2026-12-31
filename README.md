# Cheat-Ludo

![Social preview banner for Cheat-Ludo](docs/assets/social-card.png)

[![GitHub stars](https://img.shields.io/github/stars/RedKaiser505/Cheat-Ludo)](https://github.com/RedKaiser505/Cheat-Ludo/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/RedKaiser505/Cheat-Ludo)](https://github.com/RedKaiser505/Cheat-Ludo/commits/main)
[![Language](https://img.shields.io/github/languages/top/RedKaiser505/Cheat-Ludo)](https://github.com/RedKaiser505/Cheat-Ludo)

**Cheat-Ludo** is a TypeScript and React web application built with Vite, Tailwind CSS, Express, and `@google/genai` designed as a Ludo strategy assistant to help you analyze positions and stay undefeated in Ludo.

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Ludo Strategy Workflow**: Built specifically to help players evaluate Ludo gameplay and make stronger decisions.
- **Modern React 19 & TypeScript UI**: Fast, type-safe frontend styled with Tailwind CSS v4 and Lucide icons.
- **Google GenAI Integration**: Includes `@google/genai` for AI-assisted features and analysis.
- **PWA-Ready Build**: Configured with `vite-plugin-pwa` for installable progressive web app support.
- **Express & Environment Config**: Includes `express` and `dotenv` support with a `.env.example` template.

## Screenshots

![Social preview banner for Cheat-Ludo](docs/assets/social-card.png)

Additional application screenshots can be added under `docs/assets/` as you capture key workflows.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Build & Tooling**: Vite 8, `vite-plugin-pwa`, esbuild, `tsx`
- **AI & Backend**: `@google/genai`, Express, `dotenv`
- **Lockfile / Runtime**: Bun (`bun.lock`) or Node.js / npm

## Quick Start

Clone the repository and install dependencies:

```bash
git clone https://github.com/RedKaiser505/Cheat-Ludo.git
cd Cheat-Ludo
bun install
```

If you use npm instead of Bun:

```bash
npm install
```

Copy the example environment file and configure any required variables:

```bash
cp .env.example .env
```

Start the development server (runs on port `3000` bound to `0.0.0.0`):

```bash
bun run dev
```

## Available Scripts

The following scripts are defined in `package.json`:

- `dev`: Starts the Vite development server (`vite --port=3000 --host=0.0.0.0`).
- `build`: Compiles the production bundle with `vite build`.
- `preview`: Serves the production build locally with `vite preview`.
- `lint`: Runs TypeScript type checking (`tsc --noEmit`).
- `clean`: Removes build artifacts (`rm -rf dist server.js`).

## Project Structure

- `.env.example` – Template for environment variables.
- `index.html` – Application HTML entry point.
- `metadata.json` – Project metadata configuration.
- `public/` – Static public assets.
- `src/` – Application source code (TypeScript, React, CSS).
- `tsconfig.json` – TypeScript compiler configuration.
- `vite.config.ts` – Vite and PWA plugin configuration.

## Contributing

Contributions, bug reports, and feature suggestions are welcome. Fork the repository, create a feature branch, run `bun run lint` and `bun run build` to verify your changes, and open a pull request.

## License

No license file is currently detected in this repository. Please check the repository owner's terms before redistributing or using the code in production.