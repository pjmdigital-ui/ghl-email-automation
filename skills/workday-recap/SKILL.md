---
name: workday-recap
description: >
  Use at the end of a work session, or whenever the user asks for a recap/summary of
  what we worked on today. Produces a short, plain-language end-of-day recap in a
  fixed structure and saves it to the user's recaps folder.
---

# Workday recap

## How to produce it
1. Review the conversation and any files created/changed today; check git history and
   recent files in the working folders if available. Don't rely on memory alone.
2. Write in **plain language, no jargon**, under **one screen**. Don't pad, don't
   invent. If unsure whether something was finished, **say so**.
3. Use this exact order of sections:
   - **Done today** — what we finished, with file names or links.
   - **In progress** — what's started but not finished, and **exactly where we stopped**.
   - **Decisions** — any choice the user made or rule they gave, **with the reason**.
   - **Blocked or waiting on me (the user)** — a short list of what you need from them.
   - **Tomorrow's first three moves** — what you'd do first, in order.
4. **Tag each item with the business** it belongs to. Known businesses:
   Influence Academy, My Tool Hub AI, Agency, Wisdom Over Gold, Expert EQ, VocalRep,
   or other. If you can't tell which, say your best guess and flag it.
5. **Save** the recap as `recaps/recap-YYYY-MM-DD.md` (create the folder if needed),
   using the user's **local date** (watch for UTC vs local — use their timezone).
   Then **show the full text in the chat too**.

## Tone
Written for the user to skim at day's end: outcomes and numbers over process. State
mistakes plainly (e.g. a send that went at the wrong time) rather than burying them.
