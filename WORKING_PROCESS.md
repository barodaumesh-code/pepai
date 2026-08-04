# Working Process — How We Build This, Day to Day

This is the standing process for all post-MVP work. Read this once; it governs every future session.

## The three documents, and what each one is for
1. **`SCOPE_SHEET_v2.md`** — the backlog. What's planned, why, and its current status. Updated *before* building something new.
2. **`PROGRESS.md`** — the build log. What's actually been built, batch by batch, plus setup steps still needed. Updated *after* each batch.
3. **This file (`WORKING_PROCESS.md`)** — how we operate. Rarely changes.

## Daily cadence
- One (small) batch per session unless you ask for more.
- A "batch" = one coherent feature slice, not an arbitrary time box — small enough to review in one sitting, complete enough to actually test.
- I do NOT track your Claude usage/credits (I have no visibility into that) — you decide when to say "next batch."

## How a new feature request gets handled
1. **You mention something new** (in chat, any time) →
2. **I log it in `SCOPE_SHEET_v2.md`** under "Under Discussion" or directly into "Planned" if scope is already clear →
3. **We agree on scope** (I may ask 1 clarifying question if genuinely ambiguous, otherwise I propose a reasonable default and flag it) →
4. **It gets a batch number and moves to "Scheduled Next"** →
5. **I build it**, then update `PROGRESS.md` with what shipped and `SCOPE_SHEET_v2.md` status to 🟢 Done.

## Resuming across sessions
- **Same conversation, later:** just say "next batch" — I already have full context.
- **New conversation:** upload the latest zip first. I'll read `PROGRESS.md` (what's built) and `SCOPE_SHEET_v2.md` (what's next) and confirm where we're picking up before writing any code.

## Ground rules that don't change
- Compliance posture stays constant: tracking/organization tool, not medical advice; no dosing directives anywhere (calculators, AI chat, or otherwise); disclaimers stay intact.
- Whitelabel structure stays intact: brand-specific values go through env vars / EAS profiles (mobile) or Vercel env vars (web legal pages) — never hardcoded per-brand in application code.
- Every batch ends with: updated code, updated `PROGRESS.md`, a fresh zip, and a plain-language summary of what changed and what (if anything) you need to do on your end (SQL to run, secrets to set, etc.).
- If something requires a real cost or an account/credential only you have (Apple Developer, Anthropic API key, Supabase project, app store assets), I'll flag it explicitly rather than assume it's handled.

## Non-goals (things I won't do even if asked, to keep this on track)
- Won't silently expand scope of a batch beyond what was logged in `SCOPE_SHEET_v2.md` for that batch.
- Won't skip updating `PROGRESS.md`/`SCOPE_SHEET_v2.md` "to save time" — these documents are the whole point of not losing continuity.
