# GHL Email Automation Toolkit

Before writing or sending any Todd-list email, read `todd-list-brief.md`; its hard rules win over older defaults.

Playwright-based automation for GoHighLevel (LeadConnector / app.marketingos.app)
email marketing for **Todd Brown Inc.**, plus the broadcast email templates.

## What's here
- `login.js` — GHL login with email+password and 6-digit OTP (2FA). Secrets are read
  from files in the browser-profile dir and deleted after login; never committed.
- `nav.js` — reusable navigator (persistent Chromium profile) to a URL + screenshot.
- `flow_build_*.js` — create a campaign via the Code Editor and paste email HTML (clipboard).
- `flow_test_mc.js` — set sender/subject/preview (verified), send a TEST email (field + recipient guards).
- `flow_send_mc_full.js` — full send to a saved Smart List with a recipient **count-guard**
  (aborts unless the recipient count is in range) and a DRY/`go` switch.
- `flow_save_final.js` — save the current Contacts filter as a named Smart List.
- `flow_capture_ids.js` — capture contact IDs from GHL's own network responses.
- `broadcast_*.html`, `clicker_building.html`, `mc_closing_soon.html`, `followup_mc.html` — email bodies.

## Conventions / safety
- All sends set sender name/from/subject/preview and **verify** them before sending.
- Full sends **count-guard** the recipient list and abort on mismatch.
- Secrets (GHL password, 2FA, `GHL_API_KEY`) are passed via env or profile files — **never hardcoded**.
- One browser script at a time (shared persistent Chromium profile).

## Requirements
- Node + Playwright (Chromium). Env: `HTTPS_PROXY`, `GHL_API_KEY` (for API calls).
