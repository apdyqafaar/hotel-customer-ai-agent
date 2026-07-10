# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Dollo Hotel AI Customer Agent — a Next.js 16 chat application where an AI concierge named "Dalla" helps hotel guests book rooms, manage reservations, and answer questions via natural conversation.

## Development Commands

```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Biome lint check
npm run format       # Biome format (auto-fix)

# Database (Drizzle ORM + PostgreSQL via Supabase)
npx drizzle-kit generate   # Generate migration files
npx drizzle-kit migrate     # Run migrations
npx tsx scripts/hotel.seed.ts  # Seed hotel/room data
```

## Architecture

### Next.js Version Warning

This is **Next.js 16** — APIs and conventions differ from earlier versions. Before writing any Next.js code, consult the relevant guide in `node_modules/next/dist/docs/` (indexed by category: `01-app`, `02-pages`, `03-architecture`, `04-community`).

### Data Flow

```
Browser → API Routes → DB Actions (Drizzle) → PostgreSQL (Supabase)
   ↓
Chat Route → Vercel AI SDK streamText → OpenRouter (DeepSeek v4) → Streaming UI Response
```

### Layer Map

| Layer | Location | Role |
|-------|----------|------|
| UI Components | `components/` | shadcn/ui primitives, chat UI, sidebar |
| App Pages | `app/` | Next.js App Router pages and API routes |
| Client Services | `lib/services/` | Axios wrappers calling API routes |
| Client Hooks | `lib/hooks/` | React Query hooks consuming services |
| Client State | `lib/zustand/` | Local fallback cache for conversations |
| API Routes | `app/api/` | REST endpoints that authenticate and delegate to DB actions |
| DB Actions | `db/actions/` | Static class methods on Drizzle queries |
| DB Schema | `db/schema.ts` | Drizzle ORM table definitions and relations |
| AI Agent | `lib/agents/` | System prompt, tool definitions, title generation |

### AI Agent System (`lib/agents/`)

The AI is configured via `agent.config.ts`:
- **Model**: OpenRouter's `deepseek/deepseek-v4-pro` using `@ai-sdk/openai` provider
- **Tools**: Defined in `tools/booking.tool.ts` (7 booking tools) and `tools/conversation.tool.ts` (2 conversation memory tools)
- **System Prompt**: `getSystemPrompt()` dynamically injects user context, current date, and base URL
- **Streaming**: `app/api/chat/route.ts` calls `streamText()` from the AI SDK, which returns tool-use-aware streaming responses
- **Title Generation**: `updateTitle.agent.ts` uses `generateObject()` to create a 1-3 word title from the first exchange

The chat route flow:
1. Accepts `messages`, `message`, `user_id`, `conver_id`
2. Validates and normalizes messages to the format `convertToModelMessages` expects
3. Streams via `streamText()` with `stopWhen: stepCountIs(5)` (max 5 tool-calling iterations)
4. On finish: saves messages to DB via `SaveChatActions.saveChat()`, triggers title generation if this is the first exchange, updates conversation timestamp

### API Routes

All routes follow a consistent pattern: authenticate via `auth.api.getSession()`, validate input, delegate to DB action classes, return `ApiResponse<T>` shape (`{ success, message, data? }`).

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/auth/[...all]` | GET/POST | Better Auth handler (pass-through) |
| `/api/chat` | POST | AI chat — streams response with tool calls |
| `/api/chat/messages` | GET | Fetch message history for a conversation |
| `/api/conversations` | GET | List user's conversations |
| `/api/conversations` | DELETE | Delete a conversation |
| `/api/conversations/new` | POST | Create a new conversation |
| `/api/conversations/edit` | PATCH | Edit conversation title |

### Database Schema

PostgreSQL with Drizzle ORM. Key tables:

- **`user`**, **`session`**, **`account`**, **`verification`** — Better Auth auth tables
- **`hotels`** — Hotel properties
- **`rooms`** — Individual rooms with type enum, pricing, amenities
- **`bookings`** + **`booking_rooms`** — Reservations with status enum (`pending`/`confirmed`/`cancelled`) and room junction
- **`conversations`** + **`messages`** — Chat history with status enum (`active`/`disable`/`end`)

All IDs are generated via `lib/helpers/generate-unique-id.ts` using `{slug}-{nanoid(30)}` format.

### Client-Side Data Flow

1. **React Query** (`lib/query/`) — Global provider in root layout. Defaults: 60s staleTime/gcTime.
2. **Services** (`lib/services/`) — Thin axios wrappers using the shared `api` instance (`lib/api/client.ts`) which intercepts responses and throws `ApiError` on `success: false`.
3. **Hooks** (`lib/hooks/`) — `useConversations`, `useChatMessages`, `useConversationDelete` — each wraps a `useQuery`/`useMutation` calling a service.
4. **Zustand** (`lib/zustand/`) — `useConversationStore` persists conversations to localStorage as a fallback cache. Not the primary source of truth.

### Authentication

Better Auth configured in `lib/auth.ts` with:
- Drizzle adapter (PostgreSQL)
- Email + password
- Google OAuth (via `signIn.social`)
- Additional user field: `phone`

Client-side: `lib/auth-client.ts` exports `signIn`, `signUp`, `signOut`, `useSession` from `better-auth/client`.

### Routing

- `/` → Landing page
- `/auth/login`, `/auth/register` → Auth pages
- `/chat` → Redirects to first conversation, or `/chat/guest` if unauthenticated
- `/chat/[id]` → Main chat view; `id="gust"` (guest) is a special non-persisted conversation
- `/chat/bookings`, `/chat/profile`, `/chat/settings` → Authenticated pages
- App sidebar (`components/app-sidebar.tsx`) is a server component that fetches the session server-side

### UI

shadcn/ui components in `components/ui/` with Tailwind CSS v4. The chat uses `@ai-sdk/react`'s `useChat` hook with `DefaultChatTransport` for streaming. Custom UI components include animated buttons (rainbow, shimmer, ripple), particles, and a dock.

### Key Patterns

- **DB action classes**: Static methods (`ConversationActions.create`, `MessageActions.getAllForConversation`) — always pass `userId` for authorization
- **API response shape**: `ApiResponse<T>` with `{ success: boolean, message: string, data?: T }` — the axios interceptor throws on `success: false`
- **Tool definitions**: Vercel AI SDK `tool()` with Zod schemas; always return `{ success, ... }` shapes
- **Guest conversations**: Handled with special ID `"gust"` — not persisted to DB