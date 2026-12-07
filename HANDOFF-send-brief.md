# Handoff brief: Todd Brown list — email sending & contacts

Internal handoff for a session that owns this business and will run the sends.
No passwords/keys here — log in to the account directly.

## The email to send tonight
- **"4 things you can steal"** — a teaching / "what I've been building" email from Paul.
  Final copy: `openers_4things.html` in this repo (all Thanksgiving/gratitude wording removed).
- **Subject:** `4 things you can steal` · **Preview:** `What I've been building with AI`
- **From:** Paul Mascetta (Todd Brown's Partner) `<paul@marketingfunnelautomation.com>`
  · **Sending domain:** `lcmail.marketingfunnelautomation.com`
- A **draft is already built** in GoHighLevel (campaign id `6b1083f98a7cd47beb448748`).
  A **test was sent and verified** in pjmdigital@gmail.com — inbox delivery, copy confirmed clean.

## The audience (key part)
- **Send to: 3,632 "unengaged openers."** Definition: everyone who **opened** a GHL email
  we sent (saved smart list **"All Openers" = 6,428**) **minus the warm list** (the 3,618
  opt-in contacts tagged `warm-list`, who already got this email as the Thanksgiving broadcast).
- Built in the send flow via **Build segments:** `Smart List Is "All Openers"` **AND**
  `Tag Is Not "warm-list"`. Verified count **3,632** (6,428 openers − 2,796 warm openers).
  Operator casing is exactly **"Is Not"**.
- **Why openers, not clickers:** the original "4 things" went only to 1,468 *clickers*, but the
  earlier re-engagement email had little to click, so clicks under-counted interest.
  **Opens are the real signal.** (Paul's correction.)
- The send is **count-guarded** — abort unless the recipient count is ~3,632 (guard 3,300–4,200).

## Contact universe & what's been mailed
- **~25,956 mailable** (imported from Keap): 8 confirmed + 3,610 single opt-in + 22,338 unengaged.
- **Warm list** (confirmed + opt-in) = **3,618**, tag `warm-list`.
- The **"What happened to Todd Brown?"** re-engagement email reached **15,618** (all 3,618 warm
  + 12,000 of the unengaged). **10,338 unengaged were never mailed** — stopped after a batch
  bounced ~22%. **Recommend bounce-verifying that 10,338 before mailing them.**

## Already sent + results
- Warm-list broadcasts (~3,500 delivered each): 53–60% opens, 4–5% clicks.
- **"Closing soon"** E5 Mission Control → 513 clickers: 461 delivered, **77% open, 52% click**.
- **"[Last Day]"** → 517 clickers: 464 delivered, **63% open, 43% click**.
  (Went 8:30 PM instead of the intended 8:30 AM — a scheduling AM/PM bug; watch for that.)
- Original "4 things" → 1,468 clickers (earlier).

## Platform & how to send
- **GoHighLevel / LeadConnector** at `app.marketingos.app`, sub-account **"Todd Brown Inc."**
  Driven by browser automation (persistent Chromium/Playwright) plus the LeadConnector API for
  some reads/tags. **Login = account email + password + 6-digit 2FA emailed to the inbox**
  (log in directly; no credentials stored here).
- **Standing rules:** (1) **send a test to pjmdigital@gmail.com and open it in the inbox before
  every full send** — the on-screen "test sent" message can show even when misrouted;
  (2) **count-guard every send.**
- **Gotchas:** scheduling time **defaults to PM** (set AM/PM explicitly); campaign-list times are
  **UTC** (convert to ET); sender/subject/preview can **revert to defaults** ("Todd Brown"/support@)
  — re-verify before sending; the test dialog has a **separate "send test to" field**; run
  **one browser session at a time**; per-contact open/click data is **only in the UI filters, not the API**.

## Reusable smart lists already built
- **"All Openers"** (6,428) — opened any GHL email.
- **"MC Clickers"** (517) — clicked the E5 Mission Control link.

## Current exact state
- The "4 things" → 3,632 send is **fully staged, tested, and count-guarded but NOT sent.**
  The sending session should **send a fresh test, re-verify the ~3,632 count, then send.**
- Toolkit/scripts + email templates: this repo (`pjmdigital-ui/ghl-email-automation`, branch `master`).
- Detailed workflow + UI gotchas also live in `skills/ghl-email-campaigns/` in this repo.
