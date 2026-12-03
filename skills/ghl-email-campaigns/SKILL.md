---
name: ghl-email-campaigns
description: >
  Use when sending, scheduling, or audience-targeting an email broadcast in
  GoHighLevel / LeadConnector (app.marketingos.app) through browser automation.
  Covers building a campaign draft from HTML, choosing or building the recipient
  segment, sending a test, and sending or scheduling with safety guards. Load
  this before any GHL email send so the standing rules and UI gotchas are applied.
---

# GoHighLevel email campaigns (browser automation)

GHL's email UI is a persistent-profile Chromium flow (Playwright). It is slow
and flaky, so every step below exists because skipping it caused a real problem.

## Standing rules (never skip)
1. **Send a test first, every single time, before any full send.** No exceptions.
   Verify the test by reading the actual inbox (a connected mailbox), not just the
   on-screen "test sent" toast — the toast fires even when the send was misrouted.
2. **Count-guard every full send.** Read the recipient count in the UI and abort
   automatically unless it is inside a tight expected range. Never send on a count
   you didn't verify. A wide guard (e.g. 800–6000) is not a guard — bracket the
   real number (e.g. 3300–4200 for an expected 3,632).
3. **One browser script at a time.** The profile is shared; two scripts collide on
   a lock and hang. Kill stray chromium and clear `SingletonLock` before a retry.
4. **Verify fields stuck before sending.** Sender name/from/subject/preview silently
   revert to defaults ("Todd Brown" / support@…) on a re-render. Re-read each field
   after filling and retry; abort if any didn't take.

## The workflow
1. **Build the draft.** Marketing → Emails → Create campaign → Blank → **Code editor**.
   Paste the email HTML via the clipboard (the Monaco editor isn't on `window`):
   grant clipboard permissions, `navigator.clipboard.writeText(html)`, click editor,
   Ctrl+A, Delete, Ctrl+V. Save. Capture the campaign id from the URL.
2. **Set sender + subject + preview**, with the verify-and-retry loop above.
3. **Pick the audience** (see references/audience-building.md). Simple single-list
   sends use the "Smart list" recipient; "A but not B" needs "Build segments".
4. **Send the test** to your test inbox. In the test modal set the **"Send test
   email to"** field — it has a pre-filled default recipient and a separate
   **"Email subject"** box; a loose selector drops your address into the wrong one.
5. **Confirm delivery** by reading the test in the connected inbox.
6. **Full send** only after approval, re-running the audience build and the
   count-guard, then Review and Send → confirm.

## Scheduling (if not "Send now")
- Use the **Schedule** tab. The date defaults to today and the timezone to the
  account's (e.g. US/Eastern) — good.
- **The time's AM/PM defaults to PM.** Setting "08:30" leaves it PM → an evening
  send. You must explicitly flip the AM/PM dropdown; its option reads **"Is Not"**-
  style exact casing matters elsewhere too (see gotchas).
- After scheduling, **verify the real fire time in the campaigns list** — that list
  shows times in **UTC**, so convert before trusting it. Editing an already-scheduled
  campaign's time often won't save unless you first "dirty" the form (re-type a field).

See `references/ui-gotchas.md` for the full list of traps and `references/audience-building.md`
for segment construction.
