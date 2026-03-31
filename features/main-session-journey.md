# Story: Main Session Journey — Guide, Wisdom & Meditation

## Overview

Transform the current linear check-in → Guide → summary flow into a **cyclic introspective journey** with three core states: **The Guide** (conversational inquiry), **The Wisdom** (narrative insight), and **The Meditation** (guided meditation). The user can move freely between these states, accumulating depth with each cycle.

---

## User journey (happy path)

```
Check-in (mood + themes + text)
       ↓
The Guide (streaming chat, min 5 exchanges)
       ↓
Guide concludes → focus chips (max 4) + experience cards
       ↓
   ┌───────────────────┐
   │  Choose experience │
   │  ┌─────┐ ┌──────┐ │
   │  │Wisdom│ │Meditate│ │
   │  └──┬──┘ └──┬───┘ │
   └─────┼───────┼─────┘
         ↓       ↓
   The Wisdom  The Meditation
   (read-only   (immersive
    + follow-up   nebula player
    box + TTS)    + TTS script)
         │       │
         ↓       ↓
   ┌──────────────────────┐
   │ After each experience │
   │ → Back to Guide  OR  │
   │ → The other experience│
   │ → End session         │
   └──────────┬────────────┘
              ↓
   End: final take-away + post-session check-in → Home
```

The user can cycle `Guide → Wisdom → Guide → Meditation → Guide → …` indefinitely. Each return to The Guide **resumes the same conversation thread** with any follow-up items appended.

---

## State machine

| State | Entry from | Exit to | Notes |
|---|---|---|---|
| `checkin` | Home / app entry | `guide` | Mood scale + theme tiles + text (existing) |
| `guide` | `checkin`, `wisdom`, `meditation` | `choose-experience` | Streaming chat, min 5 user messages before conclude unlocks. On conclude: generate focus chips + summary (persisted, not shown). |
| `choose-experience` | `guide` | `wisdom`, `meditation`, `end` | Two cards. Skip = `end`. |
| `wisdom` | `choose-experience`, post-meditation choice | `guide`, `meditation`, `end` | Read-only narrative + TTS audio. Sentence tap → follow-up box. |
| `meditation` | `choose-experience`, post-wisdom choice | `guide`, `wisdom`, `end` | Full-screen immersive nebula player + TTS. 10 min default. |
| `end` | `choose-experience`, `wisdom`, `meditation` | Home (`/`) | AI-generated take-away + post-session check-in (simplified). |

---

## Detailed requirements per state

### 1. The Guide (changes to existing)

**Conclude behavior:**
- The "Conclude session" button is **locked** until the user has answered at least **5 questions** (5 user messages in thread).
- While locked, button is visually disabled with text like "5 more reflections…" counting down.
- When the guide conversation reaches the 5-message threshold, the button stays locked until the **next step is ready** (focus chips + experience cards generated server-side).
- Show a loading indicator that the next step is being prepared.
- When ready: apply a **magical glow/shimmer animation** on the button to signal it's now active.

**On conclude (server-side):**
1. Generate **focus chips** (max 4 short phrases) — what The Guide thinks the user should focus on.
2. Generate **conversation summary** — persisted to `user_memories`, **not shown** to the user.
3. Return both to the client.

**Focus chips prompt input:** check-in data + full conversation + historic memories.

**Focus chips output format:**
```json
{ "focusAreas": ["letting go of control", "the gap between expectation and reality", "what recharges you", "trust"] }
```

**Resuming The Guide (from Wisdom/Meditation):**
- Same `useChat` thread is preserved.
- Follow-up items from Wisdom are injected as a new user message: `"I'd like to explore these further: [item1], [item2]"` — The Guide receives this and continues naturally.

---

### 2. Choose Experience (new)

**Layout:** Two cards, vertically stacked on mobile, side-by-side on desktop.

| Card | Title | Subtitle | Visual |
|---|---|---|---|
| Wisdom | The Wisdom | *"A narrative crafted for where you are right now"* | Subtle book/scroll icon or ambient glow |
| Meditation | The Meditation | *"A guided meditation to sit with what surfaced"* | Subtle meditation/breath icon or ambient glow |

**Focus chips** are displayed above the cards as context: "The Guide suggests focusing on:" followed by chip pills.

**Skip:** Small "End session" link below cards to go directly to `end`.

---

### 3. The Wisdom (new)

**Content generation:**

API route: `POST /api/session/wisdom`

Input:
- Check-in data (mood, themes)
- Full Guide conversation (messages array)
- Conversation summary
- Focus chips
- Historic memories

Prompt: Inspired by the Tailored Wisdom Generator specification (see appendix). Generates 400–700 word narrative arc with literary tone, max 1–2 quotes, no motivational clichés, no user name, no echoing user's vague language.

**Audio generation:**

Use Gemini TTS endpoint to generate spoken audio of the wisdom narrative. Audio streams or loads while text is already visible.

**UI:**

- Read-only scrollable text, one paragraph at a time with staggered fade-in.
- Inline audio player (play/pause, progress bar) at the top or bottom.
- **Sentence tap interaction:** User taps/clicks any sentence → it gets added to a **"Follow up"** floating box (bottom sheet or sidebar). Visual confirmation (brief highlight + badge count on the box).
- Follow-up box: expandable, shows collected sentences, removable individually. Persists across state transitions until consumed by The Guide.

**After Wisdom — next step options:**
- "Continue to The Meditation" → `meditation`
- "Explore with The Guide" → `guide` (follow-up items auto-injected)
- "End session" → `end`

---

### 4. The Meditation (new)

**Content generation:**

API route: `POST /api/session/meditation`

Input:
- Check-in data
- Full Guide conversation
- Conversation summary + focus chips
- Wisdom content (if user did Wisdom first)
- Historic memories
- Duration: 10 minutes (fixed for v1)

Prompt: Inspired by the Guided Meditation Generator specification (see appendix). Structured script with `[silence — X seconds]` markers, 70/30 breath-to-content ratio, anchor returns after every insight, tapering final third.

**Audio generation:**

Use Gemini TTS to generate the full meditation audio. The silence markers in the script translate to actual silence in the audio (or the TTS handles pauses from the text).

**UI — Full-screen immersive player:**

- Dark background with a **living, breathing nebula animation** (CSS/canvas, subtle color shifts, gentle particle movement).
- Minimal controls: play/pause center button, elapsed/total time, close/exit X.
- The meditation text **does not scroll on screen** during playback — it's an eyes-closed experience. Only the nebula + timer + play/pause are visible.
- Optional: show a brief "settling in…" text at the start, then fade to just the nebula.

**After Meditation — next step options:**
- "Return to The Guide" → `guide`
- "Explore The Wisdom" → `wisdom` (only if not yet done)
- "End session" → `end`

---

### 5. End (new)

**Final take-away message:**

API route: `POST /api/session/takeaway`

Input: check-in data, conversation summary, focus chips, which experiences the user completed, any follow-up items.

Output: 2–4 sentence AI-generated parting message. Warm, personal, references the theme of the day. Not motivational — reflective.

**Post-session check-in (simplified):**

- Mood scale (1–5, same as entry check-in)
- Single-select feeling: Blissful / Peaceful / Introspective / Seeking / Confused / Grounded (or similar set)
- No text input

**Persistence:** Save post-session mood + feeling alongside the session record.

**After:** "Return home" button → navigates to `/`.

---

## Persistence (what gets saved)

All data is saved to a single **session record** (extend `checkins` table or create a `sessions` table):

| Field | Source |
|---|---|
| `pre_mood` | Check-in mood (1–5) |
| `context_tags` | Check-in themes |
| `guide_messages` | Full Guide conversation (all cycles) |
| `guide_summary` | AI-generated summary (not shown to user) |
| `focus_areas` | Focus chips array |
| `wisdom_content` | Generated wisdom text |
| `wisdom_audio_url` | TTS audio URL/blob |
| `wisdom_followups` | Sentences user tapped |
| `meditation_content` | Generated meditation script |
| `meditation_audio_url` | TTS audio URL/blob |
| `meditation_duration` | Actual duration |
| `post_mood` | Post-session mood (1–5) |
| `post_feeling` | Post-session feeling label |
| `takeaway` | AI-generated final message |
| `states_visited` | Ordered array of states traversed |
| `created_at` | Timestamp |

---

## Technical implementation plan

### New API routes

| Route | Method | Purpose |
|---|---|---|
| `/api/session/conclude` | POST | Generate focus chips + summary from Guide conversation |
| `/api/session/wisdom` | POST | Generate wisdom narrative |
| `/api/session/wisdom/audio` | POST | Generate TTS audio for wisdom |
| `/api/session/meditation` | POST | Generate meditation script |
| `/api/session/meditation/audio` | POST | Generate TTS audio for meditation |
| `/api/session/takeaway` | POST | Generate final take-away message |
| `/api/session/save` | POST | Persist complete session (replaces `/api/checkin/save`) |

### New components

| Component | Purpose |
|---|---|
| `SessionFlow.tsx` | Top-level state machine (replaces `CheckInFlow.tsx` step logic) |
| `ChooseExperience.tsx` | Card selection for Wisdom / Meditation |
| `FocusChips.tsx` | Display focus area chips |
| `WisdomView.tsx` | Wisdom narrative display + sentence tap + follow-up box |
| `FollowUpBox.tsx` | Floating collection of tapped sentences |
| `MeditationPlayer.tsx` | Full-screen immersive nebula player |
| `NebulaBackground.tsx` | Canvas/CSS nebula animation |
| `PostSessionCheckIn.tsx` | Simplified post-session mood + feeling |
| `SessionTakeaway.tsx` | Final AI-generated message display |
| `MagicButton.tsx` | Button with locked/loading/ready-shimmer states |

### New prompt files

| File | Purpose |
|---|---|
| `src/lib/prompts/wisdom-prompt.ts` | Wisdom generation system prompt |
| `src/lib/prompts/meditation-prompt.ts` | Meditation generation system prompt |
| `src/lib/prompts/conclude-prompt.ts` | Focus chips + summary generation |
| `src/lib/prompts/takeaway-prompt.ts` | Final take-away message |

### Model usage

| Task | Model | Rationale |
|---|---|---|
| Guide chat | `gemini-2.5-flash` | Existing, fast streaming |
| Focus chips + summary | `gemini-2.5-flash` | Structured output, fast |
| Wisdom narrative | `gemini-2.5-flash` | Quality narrative generation |
| Meditation script | `gemini-2.5-flash` | Structured with timing markers |
| TTS (wisdom + meditation) | Gemini TTS API | Native voice generation |
| Final take-away | `gemini-2.5-flash` | Short generation |

---

## Acceptance criteria

- [ ] User completes check-in and enters The Guide conversation (existing).
- [ ] Conclude button is locked until 5 user messages are sent.
- [ ] After 5 messages, conclude button shows loading state while focus chips + summary generate.
- [ ] When ready, conclude button plays a shimmer/glow animation signaling it's active.
- [ ] On conclude: focus chips (max 4) display as pills, two experience cards appear below.
- [ ] User taps "The Wisdom" → wisdom narrative generates and displays with TTS audio.
- [ ] User can tap individual sentences in wisdom → they collect in a follow-up box.
- [ ] After wisdom: user can choose Guide (with follow-ups), Meditation, or End.
- [ ] User taps "The Meditation" → full-screen nebula player launches, TTS meditation plays.
- [ ] Meditation player has play/pause, timer, and exit controls.
- [ ] After meditation: user can choose Guide, Wisdom (if not done), or End.
- [ ] Returning to Guide resumes the same conversation thread with follow-up items injected.
- [ ] "End session" shows AI-generated take-away message.
- [ ] Post-session check-in captures mood (1–5) + feeling label.
- [ ] All session data persists (conversation, summary, wisdom, meditation, follow-ups, pre/post mood).
- [ ] Works on mobile and desktop (responsive).
- [ ] No auth/onboarding in scope.

---

## Non-goals (explicitly out of scope)

- Authentication, sign-up, onboarding flow
- User profiles or preferences
- Offline/PWA caching
- Accessibility mode (screen reader, reduced motion)
- Duration picker for meditation (fixed 10 min)
- Sharing or exporting wisdom/meditation
- Multiple concurrent sessions
- Coach marks or first-time tutorials

---

## Appendix: prompt inspiration

The Wisdom and Meditation agent prompts should follow the tone, structure, and rules from the **Reggi Generation Agents** specification provided by the user. Key principles:

**Wisdom:** Literary narrative arc (400–700 words). Open soft → build gradually → crescendo with max 1 quote → land softly. Never use user's name, never echo vague language, never sound like motivation porn, never be explicitly therapeutic. Match the literary essay tone.

**Meditation:** Real meditation with breath as spine. Settling in → anchor establishment → woven wisdom (session-specific, always return to anchor) → open silence → return. 70% breath/anchor/silence, 30% content. Explicit `[silence — X seconds]` markers. The final third should be nearly empty. Pacing is slower than you think.
