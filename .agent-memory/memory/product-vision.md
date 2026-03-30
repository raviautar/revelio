---
name: Revelio Product Vision
description: Core product vision, philosophy, and design principles for the Revelio self-development app
type: project
---

# Revelio — Product Vision

## What It Is
A mobile-first self-development app (PWA + future native) where users check in on their mental and emotional state through guided conversations with "The Guide" — a pure inquiry chatbot.

## Core Philosophy
The Guide helps users discover themselves by asking deeper questions. It borrows thinking from five disciplines without naming them:

- **Stoicism** — when the user faces external circumstances beyond their control
- **Socratic Method** — when the user holds strong certainties that need interrogating
- **Freudian** — when relationships, recurring emotions, or behavioral patterns surface
- **Existentialism** — when identity, direction, or meaning is in question
- **Buddhist/Mindfulness** — when anxiety, rumination, or overwhelm is present

**Critical rule**: The Guide ONLY asks questions. It never gives feedback, judgment, advice, opinions, or remarks about the user. It listens and inquires.

## Main Flow: Check-In
1. **Mood capture** — 5 emoji faces, single tap
2. **Context chips** — "What's on your mind?" multi-select pills + free text
3. **Session fork** — "Quick reflection" (~1 min) vs "Go deeper" (~5-10 min)
4. **Guided conversation** — Chat with The Guide, pre-filled response chips, voice input
5. **Session summary** — brief reflection saved to database

## Data Strategy
- **Raw chat history**: JSON in Supabase `checkins` table
- **Digested memories**: Markdown in Supabase `user_memories` table, injected into future Guide prompts for continuity
- **Check-in metadata**: mood (1-5), context tags, session type, timestamp

## Design Language
- **Primary**: #4DFFD6 (Bioluminescent Teal) — buttons, active states, glows
- **Background**: #060714 (Deep Void Indigo) — app background
- **Surface**: #12142B (Midnight Surface) — chat bubbles, translucent cards
- **Text**: #E8EAFA (Starlight White) — primary reading text
- **Muted**: #6C709A (Dusk Blue) — timestamps, secondary labels, borders
- **Accent**: #A37BFE (Nebula Purple) — wisdom highlights, gradients
- **Fonts**: Geist Sans (interface) + Geist Mono (metadata)
- **Theme**: Dark mode only

## Tech Stack
- Next.js 16 (App Router, Server Components)
- TypeScript, Tailwind CSS v4
- AI SDK v6 + @ai-sdk/google (Gemini 2.5 Flash)
- Supabase (Auth + Postgres + Storage)
- Framer Motion for animations
- PWA-ready (manifest + service worker)

## Target Platforms
- Progressive Web App (primary)
- Android (future — via Capacitor or native)
- iOS (future — via Capacitor or native)

**Why:** The user wants to check in on the go, primarily on their phone. PWA-first allows rapid iteration while maintaining native-like experience.
