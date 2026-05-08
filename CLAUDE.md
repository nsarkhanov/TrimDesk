# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TrimDesk is a multi-channel barbershop booking bot with LLM-powered conversational AI, Google Calendar integration, and voice message support. Built with Domain-Driven Design (DDD) and ports & adapters architecture.

**Stack:** TypeScript 5.6, Node.js 20+, Express, PostgreSQL 16, Redis 7, Pino (logging), Zod (validation), Docker Compose.

## Commands

```bash
npm run dev              # Start dev server with hot reload
npm run build            # TypeScript compilation → dist/
npm start                # Run compiled output
npm run lint             # ESLint on src/**/*.ts
npm run lint:fix         # ESLint auto-fix
npm run format           # Prettier on src/**/*.ts

npm test                 # All tests (Jest)
npm run test:unit        # Unit tests only (tests/unit)
npm run test:integration # Integration tests (tests/integration)
npm run test:e2e         # E2E tests (tests/e2e)
npm run test:coverage    # Jest with coverage

npm run migrate          # Run DB migrations (node-pg-migrate)
npm run migrate:down     # Rollback migration
npm run migrate:create   # Create new migration

# Docker
docker compose up -d postgres redis          # Start infrastructure
docker compose --profile local-llm up -d     # Include Ollama
docker compose up -d                         # Full stack (build + infrastructure)
```

## Architecture

### Layer boundaries (top → bottom)

```
Channel Layer (WhatsApp, Telegram adapters)
    → Gateway/Router (message normalization, session management)
    → LLM Orchestration (intent classification, slot extraction, dialogue state machine)
    → Domain Services (BookingDomainService, Calendar adapter)
    → Persistence (Postgres repositories, Redis sessions)
```

### Directory structure

- **`src/domain/`** — Pure business logic. No infrastructure dependencies.
  - `booking/entities/` — `Appointment` aggregate root with domain events
  - `booking/value-objects/` — `BookingCode` (BSB-YYYYMMDD-NNNN), `Customer` (E.164 phone), `TimeSlot`, `BookingStatus`
  - `booking/events/` — `AppointmentRequested`, `AppointmentConfirmedByBarber`, `AppointmentRejectedByBarber`, `AppointmentRescheduled`, `AppointmentCancelled` (extend `DomainEvent`)
  - `booking/services/` — `BookingDomainService` orchestrates appointment lifecycle with calendar adapter
  - `booking/repositories/` — `IAppointmentRepository` (port)
  - `calendar/adapters/` — `ICalendarAdapter` (port)

- **`src/application/ports/`** — Interfaces for infrastructure adapters:
  - `IChannelAdapter` — receive/send messages per platform
  - `ISTTProvider` — speech-to-text transcription

- **`src/infrastructure/`** — Concrete implementations:
  - `config/config.ts` — Zod-validated env config (`AppConfig` type). All env vars parsed here.
  - `http/app.ts` — Express app factory (helmet, CORS, logging middleware, route mounting)
  - `http/controllers/` — Route handlers (currently health only, webhooks/admin stubbed)
  - `logging/logger.ts` — Pino logger; pino-pretty in dev, JSON in production
  - `channels/`, `calendar/`, `llm/`, `stt/`, `persistence/`, `events/` — adapter implementations (stubbed for future)

- **`src/shared/`** — Cross-cutting types and utilities:
  - `types/domain-event.ts` — Abstract `DomainEvent` base class
  - `types/channel.types.ts` — `NormalizedMessage`, `ChannelIdentity`, `Platform`, `MessageContent` discriminated union (text | audio | command)
  - `types/llm.types.ts` — `Intent` union (BOOK | RESCHEDULE | CANCEL | STATUS | UNKNOWN), `IntentExtractionResult`, `DialogueState` state machine

### Path aliases (tsconfig paths)

```typescript
@domain/*        → src/domain/*
@application/*   → src/application/*
@infrastructure/* → src/infrastructure/*
@shared/*        → src/shared/*
```

### Key patterns

- **Aggregate root:** `Appointment` manages its own state transitions (`create()`, `confirm()`, `reject()`, `reschedule()`, `cancel()`) and records domain events via `_domainEvents[]`
- **Ports & adapters:** Every external dependency (channels, calendar, LLM, STT, persistence) is behind an interface in `domain/` or `application/ports/`. Adding a new provider means implementing the interface — core logic never changes.
- **Config:** Single source of truth in `loadConfig()` — all config consumed via the validated `AppConfig` type, never `process.env` directly elsewhere.
- **Booking codes:** Format `BSB-YYYYMMDD-NNNN`, generated in `BookingDomainService.createPendingAppointment()` with a date-based sequence number from the repository.
- **Dialogue state machine:** `DialogueState` transitions: IDLE → COLLECTING_SLOTS → CONFIRMING → WAITING_BARBER → CONFIRMED/CANCELLED. Reschedule flows: CONFIRMED → RESCHEDULING → WAITING_BARBER.

### Database

PostgreSQL via `pg` (node-postgres). Migrations use `node-pg-migrate`. Redis is used for session storage (24h TTL by default).

### Key env vars

See `.env.example` for full list. Critical ones:
- `LLM_PROVIDER` — `openai` | `anthropic` | `ollama` | `groq`
- `STT_PROVIDER` — `whisper-api` | `groq` | `local-whisper`
- `DATABASE_URL` / `REDIS_URL` — infrastructure connections
- `DEFAULT_LANGUAGE` — defaults to `az` (Azerbaijani)
- `SLOT_DURATION_MINUTES` — default 30

### Current implementation status

This is early-stage. What's implemented: domain model (entities, value objects, domain events, domain service), config loading, Express app factory, health endpoint, logging. What's stubbed/planned: channel adapters (WhatsApp/Telegram), LLM providers, STT providers, calendar adapter, persistence layer, webhook handlers, admin endpoints.
