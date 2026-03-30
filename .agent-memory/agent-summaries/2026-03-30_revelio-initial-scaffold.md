---
date: 2026-03-30
title: "Revelio — Initial Scaffold and Core Check-in Flow"
tags: [revelio, nextjs-16, check-in-flow, ai-sdk-v6, gemini, supabase, framer-motion, pwa, mobile-first]
services: []
transcript_id: unknown
---

# Revelio — Initial Scaffold and Core Check-in Flow

## Summary

Scaffolded the entire Revelio self-development app from an empty git repo to a fully working Next.js 16 project with a 5-step check-in flow. The core feature is a guided conversation with "The Guide" — a Gemini-powered chatbot that only asks questions, borrowing from Stoicism, Socratic Method, Freudian analysis, Existentialism, and Mindfulness without naming them. Persistence layer wired to local Supabase (shared instance with platemyday). Production build passes cleanly.

## Features Implemented

- Next.js 16 project initialized with bun, Tailwind v4, Geist fonts, TypeScript ([src/app/layout.tsx](src/app/layout.tsx))
- Custom dark color palette: Bioluminescent Teal, Deep Void Indigo, Midnight Surface, Starlight White, Dusk Blue, Nebula Purple ([src/app/globals.css](src/app/globals.css))
- 5-step check-in flow state machine: mood → context → fork → conversation → summary ([src/components/checkin/CheckInFlow.tsx](src/components/checkin/CheckInFlow.tsx))
- Mood selector with 5 emoji faces, spring animations, background gradient shifts, haptic feedback ([src/components/checkin/MoodSelector.tsx](src/components/checkin/MoodSelector.tsx))
- Context chips multi-select with staggered animations + "Something else..." free text ([src/components/checkin/ContextChips.tsx](src/components/checkin/ContextChips.tsx))
- Session fork: "Quick reflection" vs "Go deeper" ([src/components/checkin/SessionFork.tsx](src/components/checkin/SessionFork.tsx))
- Guided conversation chat UI using AI SDK v6 `useChat` + `DefaultChatTransport` + Gemini 2.5 Flash ([src/components/checkin/GuidedConversation.tsx](src/components/checkin/GuidedConversation.tsx))
- Response chips parsed from `[CHIPS: ...]` markers in Guide output, disappear after selection
- Voice input via Web Speech API with live transcription ([src/hooks/useVoiceInput.ts](src/hooks/useVoiceInput.ts))
- The Guide system prompt with philosophical framework injection based on mood/context ([src/lib/guide-prompt.ts](src/lib/guide-prompt.ts))
- Chat API route: `streamText` + `convertToModelMessages` + `toUIMessageStreamResponse()` with memory injection ([src/app/api/chat/checkin/route.ts](src/app/api/chat/checkin/route.ts))
- Session summary screen with celebration animation ([src/components/checkin/SessionSummary.tsx](src/components/checkin/SessionSummary.tsx))
- Supabase persistence: check-ins saved as JSON, digested memories generated via Gemini and stored as markdown ([src/lib/supabase/db.ts](src/lib/supabase/db.ts))
- Save endpoint generates AI-digested memory bullets from conversation, stores both raw messages and digest ([src/app/api/checkin/save/route.ts](src/app/api/checkin/save/route.ts))
- Past memories injected into Guide system prompt for cross-session continuity
- PWA manifest configured ([public/manifest.json](public/manifest.json))
- Product vision document saved to agent memory ([.agent-memory/memory/product-vision.md](.agent-memory/memory/product-vision.md))

## Discoveries

- **AI SDK v6 chat pattern**: `useChat` no longer manages input state — must use `useState` manually. `sendMessage({ text })` replaces `handleSubmit`. Transport is `new DefaultChatTransport({ api, body })`.
  File: `src/components/checkin/GuidedConversation.tsx`
- **Chip extraction from AI output**: Embedding response suggestions as `[CHIPS: "opt1" | "opt2"]` in the model's text output and parsing them client-side is simpler than using tool calls for this use case. The frontend strips the marker from displayed text.
  File: `src/components/checkin/GuidedConversation.tsx` lines 25-33
- **Platemyday Supabase pattern**: Uses `@supabase/ssr` with `createServerClient` + cookie-based sessions for Server Components, `createBrowserClient` for client. Service role client bypasses RLS for API routes. Same local Supabase instance reused (localhost:54321).
- **Gemini API key**: Shared across projects via `GOOGLE_GENERATIVE_AI_API_KEY` env var — `@ai-sdk/google` reads it automatically.

## Gotchas

- **Symptom**: `create-next-app` hangs in non-interactive shells
  **Root cause**: Interactive prompts for React Compiler, import alias, AGENTS.md
  **Resolution**: Piped `yes ""` to auto-accept defaults

## Open Items

- [ ] Run the SQL migration against local Supabase (`supabase/migrations/001_create_tables.sql`)
- [ ] Set up Supabase Auth (magic link) — currently using generic `test-user` ID
- [ ] Add `proxy.ts` for auth session refresh
- [ ] Generate PWA icons (icon-192.png, icon-512.png)
- [ ] Test voice input on actual mobile device
- [ ] Add streak tracking and daily notification scheduling
- [ ] Explore Capacitor or native builds for App Store distribution
- [ ] Add loading/error states for Supabase operations
- [ ] Add past check-in history view

## Key Files

- `src/components/checkin/CheckInFlow.tsx` — Flow state machine orchestrating all 5 steps
- `src/components/checkin/GuidedConversation.tsx` — Chat UI with AI SDK v6 useChat, chip parsing, voice input
- `src/lib/guide-prompt.ts` — The Guide's soul: philosophical framework prompt with mood/context injection
- `src/app/api/chat/checkin/route.ts` — Streaming chat endpoint with memory injection
- `src/app/api/checkin/save/route.ts` — Save endpoint: stores check-in + generates AI memory digest
- `src/lib/supabase/db.ts` — CRUD for checkins and user_memories tables
- `src/lib/supabase/server.ts` — Server-side Supabase client (ported from platemyday)
- `src/app/globals.css` — Tailwind v4 with Revelio color tokens
- `supabase/migrations/001_create_tables.sql` — Database schema
- `.agent-memory/memory/product-vision.md` — Product vision document
