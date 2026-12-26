# DEVRON

**Intelligence Beyond Browsing.**

DEVRON is an AI-powered browser intelligence assistant designed to help users research, understand, and interact with information directly from their browser.

The project begins as a Google Chrome extension with a voice-first experience, supported by a dedicated backend for AI processing, web research, and future intelligence capabilities.

## Project Vision

DEVRON aims to make browser-based information discovery faster, more accessible, and more intelligent.

Rather than simply generating responses, DEVRON is being designed to retrieve relevant information, evaluate sources, and deliver grounded answers with traceable references.

## Core Principles

- **Accuracy:** Prioritise reliable, source-grounded answers.
- **Speed:** Minimise the time between user input and useful responses.
- **Transparency:** Make supporting sources accessible to users.
- **Privacy:** Keep user data and webpage access under explicit user control.
- **Extensibility:** Build a modular foundation for future capabilities.
- **Engineering quality:** Emphasise testing, security, maintainability, and measurable performance.

## Product Scope

The planned initial product capabilities include:

- Voice-first interaction through a Chrome Side Panel.
- Text-based questions and AI responses.
- Web research and source-grounded answers.
- Streaming responses.
- Clickable source references.
- Explicit, user-initiated webpage context.

These are product objectives, not claims that every capability is currently implemented.

Future capabilities may include document intelligence, personal knowledge management, and an interactive learning assistant.

## Current Development Status

DEVRON has completed its initial repository foundation and Chrome extension foundation.

The current extension includes:

- Chrome Extension Manifest V3 configuration.
- WXT-based extension development environment.
- React and TypeScript application foundation.
- Chrome Side Panel as the primary interface.
- Tailwind CSS v4 integration.
- Centralised design tokens.
- Initial DEVRON visual identity and interface components.
- Responsive conversation layout and message composer.
- Accessible loading and error presentation components.

The current interface is a foundation for future functionality.

**Not yet implemented:**

- Actual microphone recording and audio processing.
- Speech-to-text transcription.
- AI provider integration.
- Backend API.
- Live web research.
- Actual message submission and AI responses.
- Source retrieval and citation validation.
- User accounts and persistent conversations.

## Technology Stack

### Extension

- Chrome Extension Manifest V3
- WXT
- React
- TypeScript
- Tailwind CSS v4
- Lucide React

### Planned Backend

- Cloudflare Workers
- Hono
- TypeScript
- GroqCloud for AI inference

Backend technologies and integrations will be validated during their respective implementation phases.

## Repository Structure

```text
devron/
├── apps/
│   └── extension/
│       ├── entrypoints/
│       │   ├── background.ts
│       │   └── sidepanel/
│       └── src/
│           ├── app/
│           ├── components/
│           └── styles/
├── packages/
├── README.md
└── ...
```

Shared packages will be introduced when genuinely needed.

## Design System

The extension uses a centralised design system to maintain visual consistency.

- Design tokens: `apps/extension/src/styles/tokens.css`
- Global styles and Tailwind integration: `apps/extension/src/styles/globals.css`
- Application shell: `apps/extension/src/app/`
- Interface components: `apps/extension/src/components/`

The visual direction is premium, minimal, futuristic, and sophisticated, using a dark interface and platinum-inspired brand identity.

The design system prioritises accessibility, readable contrast, reduced-motion preferences, responsive layouts, and efficient rendering.

## Development Environment

Requirements:

- Node.js
- npm
- Git

The repository uses pnpm `12.31.0` through npm exec to ensure a consistent package manager version.

### Install dependencies

From the repository root:

```bash
npm exec --yes --package=pnpm@12.31.0 -- pnpm install
```

### Run the extension in development mode

```bash
npm exec --yes --package=pnpm@12.31.0 -- pnpm --filter @devron/extension dev
```

### Run quality checks

```bash
npm exec --yes --package=pnpm@12.31.0 -- pnpm run lint

npm exec --yes --package=pnpm@12.31.0 -- pnpm run format:check

npm exec --yes --package=pnpm@12.31.0 -- pnpm --filter @devron/extension typecheck
```

### Build the Chrome extension

```bash
npm exec --yes --package=pnpm@12.31.0 -- pnpm --filter @devron/extension build
```

The production extension output is generated in:

```text
apps/extension/.output/chrome-mv3/
```

Load this directory as an unpacked extension through Chrome's Extensions page when testing a production build.

## Engineering Approach

Development follows a feature-driven process:

1. Define and review a feature specification.
2. Resolve requirements and architectural decisions.
3. Implement in small, verifiable steps.
4. Test expected behaviour.
5. Document implementation and update project progress.

The project prioritises measurable engineering quality over simply producing a working demonstration.

## License

All rights reserved. Licensing terms will be determined before public release.
