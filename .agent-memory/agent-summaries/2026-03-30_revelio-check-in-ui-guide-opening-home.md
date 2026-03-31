---
date: 2026-03-30
title: "Revelio check-in UI, Guide flow, opening question, and home screen"
tags: [revelio, nextjs, check-in, guided-conversation, react-icons, framer-motion, ai-sdk, supabase-memories, opening-api, home-screen]
services: []
transcript_id: unknown
---

# Revelio check-in UI, Guide flow, opening question, and home screen

## Summary

Rebuilt the Revelio check-in prefill into a single glass-style screen (mood scale, mind themes with six categories including Money, optional text, Skip, and react-icons), removed the quick/deep fork so users always enter The Guide, added always-available session conclusion with a server-generated **guide summary** on the completion screen, introduced a dedicated **opening** API that uses past **memories** plus today’s check-in to seed the first assistant message before streaming chat continues, and added a **home** landing page with `/seek-home.png` and **Continue Seeking** linking to `/checkin`. Exported `MOOD_LABELS` / `CALM_LABELS` from the main guide prompt for reuse; inner-room UI was later removed with `calmness` defaulted to `3`.

## Features Implemented

- **Check-in prefill** — `CheckInPrefill.tsx`: merged mood + mind; text-only mood scale; six theme tiles (Work, Relationships, Health, Family, Inner life, Money) with hi2 icons; textarea; Continue/Skip; removed subtitle hint under “What’s on your mind?” ([`src/components/checkin/CheckInPrefill.tsx`](src/components/checkin/CheckInPrefill.tsx))
- **Removed** `MoodSelector.tsx`, `ContextChips.tsx`, `SessionFork.tsx`; **deleted** inner-room section; `DEFAULT_CALMNESS = 3` on continue ([`src/components/checkin/CheckInPrefill.tsx`](src/components/checkin/CheckInPrefill.tsx))
- **Flow** — `CheckInFlow.tsx`: steps `prefill` → `conversation` → `summary`; greeting “Hello, Ravi” with modern typography; `guideSummary` state; save response parses `guideSummary`; `DEFAULT_SESSION_TYPE` `"deep"` for DB ([`src/components/checkin/CheckInFlow.tsx`](src/components/checkin/CheckInFlow.tsx))
- **Progress** — `ProgressDots.tsx`: three dots for prefill / conversation / summary ([`src/components/checkin/ProgressDots.tsx`](src/components/checkin/ProgressDots.tsx))
- **Guide chat** — `GuidedConversation.tsx`: `GuideToolbar` + loading state while fetching opening; `GuidedChatSession` with `useChat<UIMessage>` and initial assistant message from opening; `POST /api/chat/checkin/opening`; transport body omits `sessionType` ([`src/components/checkin/GuidedConversation.tsx`](src/components/checkin/GuidedConversation.tsx))
- **Opening** — `opening-prompt.ts`: `buildOpeningPrompt`, `buildFallbackOpening`, `formatCurrentCheckInBlock`; [`src/app/api/chat/checkin/opening/route.ts`](src/app/api/chat/checkin/opening/route.ts)
- **Main chat API** — [`src/app/api/chat/checkin/route.ts`](src/app/api/chat/checkin/route.ts): `buildGuidePrompt` no longer receives `sessionType`
- **Guide system prompt** — exported labels; unified session pacing; “Conversation position” explains opening already in thread ([`src/lib/guide-prompt.ts`](src/lib/guide-prompt.ts))
- **Save API** — returns `guideSummary`; digest prompt second-person bullets for on-screen summary; `sessionType` default `"deep"` if invalid ([`src/app/api/checkin/save/route.ts`](src/app/api/checkin/save/route.ts))
- **Session summary UI** — “From the Guide” block, markdown-ish bullets, fallback copy if no summary ([`src/components/checkin/SessionSummary.tsx`](src/components/checkin/SessionSummary.tsx))
- **Home** — [`src/app/page.tsx`](src/app/page.tsx): full-bleed `next/image` `/seek-home.png`, gradient, **Continue Seeking** → `/checkin`; asset at [`public/seek-home.png`](public/seek-home.png)
- **Dependencies** — `react-icons` added (`package.json` / lockfile)

## Discoveries

- **`useChat` message role narrowing:** Initial messages containing only `assistant` led TypeScript to infer the last message could not be `user`, breaking `messages[messages.length - 1]?.role === "user"` for the typing indicator. **Fix:** `useChat<UIMessage>({ ... })` so `messages` stays a general `UIMessage[]` ([`src/components/checkin/GuidedConversation.tsx`](src/components/checkin/GuidedConversation.tsx)).
- **Conclude during loading vs. active chat:** A single parent “Conclude” could not call `onComplete` with the live `messages` array. **Fix:** `GuideToolbar` duplicated logically—loading branch calls `onComplete([])`; active session uses `finishSession()` from inside `GuidedChatSession`.
- **Stale closure on check-in save:** Earlier iteration fixed by reading latest payload from `dataRef` + functional updates where needed ([`src/components/checkin/CheckInFlow.tsx`](src/components/checkin/CheckInFlow.tsx)).

## Gotchas

- **Skill path vs. repo layout:** Save-conversation skill targets `/Users/raviautar/workspace/.agent-memory/agent-summaries/`, which is not present in this workspace; summaries for Revelio live under **`revelio/.agent-memory/agent-summaries/`** (same pattern as `2026-03-30_revelio-initial-scaffold.md`).
- **JSX string `What's`:** Use `title={"What's on your mind?"}` or escaped quotes; `&apos;` inside a JSX attribute string literal does not decode as an apostrophe in the DOM.
- **`bun run build`** is the project’s verification command per workspace rules.

## Open Items

- [ ] Wire `CHECKIN_GREETING_NAME` / user display name from auth or profile instead of a constant.
- [ ] Optional: dedupe memory fetch between opening route and stream route (both call `getRecentMemories`).
- [ ] If `/.agent-memory/` at workspace root is desired for cross-project summaries, create it and align with the skill’s canonical path.

## Key Files

- `src/components/checkin/CheckInPrefill.tsx` — prefill UI and validation
- `src/components/checkin/CheckInFlow.tsx` — step machine, save + `guideSummary`
- `src/components/checkin/GuidedConversation.tsx` — opening fetch, `useChat` bootstrap, toolbar
- `src/components/checkin/SessionSummary.tsx` — post-session guide summary display
- `src/lib/guide-prompt.ts` — exported mood/calm labels; follow-up system instructions
- `src/lib/opening-prompt.ts` — opening-only prompt + fallback text
- `src/app/api/chat/checkin/route.ts` — streaming continuation
- `src/app/api/chat/checkin/opening/route.ts` — non-streaming first turn
- `src/app/api/checkin/save/route.ts` — persistence + `guideSummary` JSON
- `src/app/page.tsx` — home / hero CTA
- `public/seek-home.png` — landing artwork

## Services Involved

- None (Wand microservices not in scope). Application: **Revelio** Next.js app only.
