<p align="center">
  <h1 align="center">✂️ TrimDesk</h1>
  <p align="center">
    <strong>Multi-Channel Barbershop Booking Bot</strong>
  </p>
  <p align="center">
    AI-powered conversational assistant for booking haircut appointments via WhatsApp & Telegram,<br/>
    with Google Calendar integration and voice message support.
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Node.js-20+-green?logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white" alt="Redis" />
    <img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white" alt="Docker" />
    <img src="https://img.shields.io/badge/License-MIT-yellow" alt="License" />
  </p>
</p>

---

## 📋 Overview

**TrimDesk** is a production-ready, multi-channel conversational assistant that allows barbershop customers to **book, view, reschedule, and cancel** appointments through natural language — including voice messages.

The system is built with **Domain-Driven Design (DDD)** principles, ensuring clear boundaries, high cohesion, and extensibility. All components follow the **Open/Closed Principle** — adding new channels, calendar providers, or LLM models requires only implementing a new adapter, never modifying existing logic.

### Key Features

- 💬 **Multi-Channel Support** — WhatsApp (Cloud API) + Telegram Bot API, with architecture ready for phone IVR
- 🤖 **LLM-Powered NLU** — Intent classification & slot extraction via OpenAI, Anthropic, Ollama, or Groq
- 🎤 **Voice Message Support** — Automatic speech-to-text transcription (Whisper API or local)
- 📅 **Google Calendar Integration** — Real-time availability, tentative event creation, barber confirm/reject flow
- 🔒 **Prompt Injection Defense** — Strict system prompt enforcement, JSON schema output validation
- 🧱 **DDD Architecture** — Aggregates, domain events, bounded contexts, and ports & adapters
- 🐳 **Docker-Ready** — Full Docker Compose stack with Postgres, Redis, and optional Ollama sidecar

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        CHANNEL LAYER                             │
│   WhatsApp (Cloud API)      Telegram Bot API     [Future: Phone] │
└─────────────────────────┬────────────────────────────────────────┘
                          │  Normalized Message Event
┌─────────────────────────▼────────────────────────────────────────┐
│                     GATEWAY / ROUTER                             │
│   Channel Adapter · Message Normalizer · Session Manager         │
└─────────────────────────┬────────────────────────────────────────┘
                          │  Conversation Context
┌─────────────────────────▼────────────────────────────────────────┐
│                  LLM ORCHESTRATION LAYER                         │
│   Intent Classifier · Slot Extractor · Dialogue Manager          │
│   System Prompt Enforcer · LLM Provider Abstraction              │
└──────┬──────────────────┬──────────────────────┬─────────────────┘
       │                  │                      │
┌──────▼──────┐  ┌────────▼────────┐  ┌──────────▼──────────┐
│  Booking    │  │   Calendar      │  │    Audio/Voice       │
│  Domain     │  │   Adapter       │  │    Processor         │
│  Service    │  │ (Google Cal.)   │  │  (STT + TTS)         │
└──────┬──────┘  └────────┬────────┘  └──────────────────────┘
       │                  │
┌──────▼──────────────────▼─────────────────────────────────────┐
│                     PERSISTENCE LAYER                          │
│   Booking Store · Session Store · Conversation Log             │
└────────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
TrimDesk/
├── src/
│   ├── main.ts                          # Application entry point
│   ├── domain/                          # 🧱 Core domain (pure business logic)
│   │   ├── booking/
│   │   │   ├── entities/                # Appointment aggregate root
│   │   │   ├── value-objects/           # BookingCode, Customer, TimeSlot, BookingStatus
│   │   │   ├── events/                  # Domain events (requested, confirmed, cancelled...)
│   │   │   ├── services/               # BookingDomainService
│   │   │   └── repositories/           # IAppointmentRepository (port)
│   │   ├── calendar/
│   │   │   └── adapters/               # ICalendarAdapter (port)
│   │   └── conversation/
│   │       ├── entities/               # Session, DialogueTurn
│   │       └── services/               # DialogueManager
│   ├── application/                     # 📦 Use cases & ports
│   │   ├── use-cases/                  # Application services
│   │   ├── dto/                        # Data transfer objects
│   │   └── ports/                      # IChannelAdapter, ILLMProvider, ISTTProvider
│   ├── infrastructure/                  # 🔧 Adapters & implementations
│   │   ├── channels/
│   │   │   ├── whatsapp/              # WhatsApp Cloud API adapter
│   │   │   └── telegram/             # Telegram Bot API adapter
│   │   ├── calendar/                  # Google Calendar adapter
│   │   ├── llm/
│   │   │   └── providers/             # OpenAI, Anthropic, Ollama, Groq
│   │   ├── stt/
│   │   │   └── providers/             # Whisper API, Groq, local Whisper
│   │   ├── persistence/
│   │   │   ├── postgres/
│   │   │   │   ├── migrations/        # Database migrations
│   │   │   │   └── repositories/      # Postgres repository implementations
│   │   │   └── redis/                 # Session store
│   │   ├── events/                    # Domain event bus
│   │   ├── http/
│   │   │   ├── app.ts                 # Express app factory
│   │   │   ├── controllers/           # Route handlers
│   │   │   ├── middleware/            # Auth, validation, error handling
│   │   │   └── webhooks/             # WhatsApp, Telegram, Calendar webhooks
│   │   ├── config/                    # Zod-validated configuration
│   │   └── logging/                   # Pino structured logging
│   └── shared/                         # 🔗 Cross-cutting types & utilities
│       ├── types/                     # DomainEvent, Channel, LLM types
│       ├── utils/                     # Helpers
│       ├── errors/                    # Custom error classes
│       └── constants/                 # App-wide constants
├── tests/
│   ├── unit/                          # Domain & application unit tests
│   ├── integration/                   # Channel, calendar, LLM integration tests
│   └── e2e/                           # End-to-end tests
├── docker/                             # Additional Docker configs
├── scripts/                            # Utility scripts
├── docs/                               # Additional documentation
├── package.json
├── tsconfig.json
├── jest.config.js
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── barbershop_bot_technical_requirements.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20.x
- **Docker** & **Docker Compose** (for Postgres, Redis, and optional Ollama)
- **Google Cloud** service account with Calendar API enabled
- **WhatsApp Business** API access (via Meta or BSP)
- **Telegram Bot** token (via [@BotFather](https://t.me/BotFather))

### 1. Clone & Install

```bash
git clone https://github.com/your-org/TrimDesk.git
cd TrimDesk
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your credentials and settings
```

### 3. Start Infrastructure

```bash
# Start Postgres + Redis
docker compose up -d postgres redis

# (Optional) Start local Ollama for offline LLM
docker compose --profile local-llm up -d ollama
```

### 4. Run Database Migrations

```bash
npm run migrate
```

### 5. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`. Verify with:

```bash
curl http://localhost:3000/health
```

---

## 🐳 Docker Deployment

### Full Stack (Production)

```bash
docker compose up -d
```

This starts:
| Service | Port | Description |
|---------|------|-------------|
| `app` | 3000 | TrimDesk application |
| `postgres` | 5432 | PostgreSQL 16 |
| `redis` | 6379 | Redis 7 |
| `ollama` | 11434 | Local LLM (optional, use `--profile local-llm`) |

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check (liveness + readiness) |
| `POST` | `/webhooks/whatsapp` | WhatsApp incoming message webhook |
| `POST` | `/webhooks/telegram` | Telegram incoming update webhook |
| `POST` | `/webhooks/google-calendar` | Google Calendar push notification |
| `GET` | `/admin/appointments` | List appointments (admin, auth required) |
| `GET` | `/admin/appointments/:bookingCode` | Get appointment detail |

---

## 🤖 Supported LLM Providers

| Provider | Type | Use Case |
|----------|------|----------|
| OpenAI GPT-4o | Cloud API | Primary LLM |
| Anthropic Claude | Cloud API | Alternative cloud LLM |
| Ollama (Llama 3, Mistral) | Local | Offline / privacy-first |
| Groq (Whisper) | Cloud API | Fast STT for voice messages |
| Local Whisper | Local | Offline STT |

Provider selection is configured via `LLM_PROVIDER` and `STT_PROVIDER` environment variables. A **fallback chain** ensures resilience — if the primary provider fails, the system retries with the configured fallback.

---

## 📅 Booking Flow

```
Customer sends message (text or voice)
        │
        ▼
Channel Adapter normalizes → NormalizedMessage
        │
        ▼
LLM extracts intent + slots (BOOK, RESCHEDULE, CANCEL, STATUS)
        │
        ▼
Dialogue Manager collects missing slots
        │
        ▼
BookingDomainService creates TENTATIVE calendar event
        │
        ▼
Barber sees event in Google Calendar → ACCEPT or DECLINE
        │
        ▼
Calendar webhook fires → bot notifies customer with booking code
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

---

## 🛡️ Security

- **Webhook Signature Verification** — HMAC-SHA256 for WhatsApp, token validation for Telegram
- **Prompt Injection Defense** — System prompt isolation, JSON schema output validation
- **PII Protection** — Phone numbers stored in E.164 format, treated as PII
- **Voice Privacy** — Audio transcribed then immediately discarded, never persisted
- **JWT Authentication** — Required for admin endpoints
- **TLS Enforcement** — All inter-service communication over TLS
- **Log Retention** — Conversation logs auto-expire after 90 days (configurable)

---

## 🗺️ Roadmap

- [x] Phase 1 — Core booking via WhatsApp + Telegram
- [ ] Phase 2 — Phone call IVR (Twilio/Vonage integration)
- [ ] Phase 3 — Multi-barber / multi-location support
- [ ] Phase 4 — Analytics dashboard (peak hours, no-show rates)

---

## 🧩 Extensibility

The architecture is designed with **open extension points** — no core changes required:

| Feature | How to Extend |
|---------|---------------|
| New messaging channel | Implement `IChannelAdapter` |
| New calendar provider | Implement `ICalendarAdapter` |
| New LLM provider | Implement `ILLMProvider` |
| New STT engine | Implement `ISTTProvider` |
| New service type | Add to services config + system prompt |
| New language | Add translations + configure `DEFAULT_LANGUAGE` |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ and ✂️ by the TrimDesk team
</p>
# TrimDesk
