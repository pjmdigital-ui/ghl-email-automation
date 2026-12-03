# GHL email UI gotchas (each one cost real time)

- **Profile lock:** only one Playwright script may drive the persistent Chromium
  profile at once. A second launch hangs. Before a retry: kill chromium, remove
  `SingletonLock`, `SingletonCookie`, `SingletonSocket` in the profile dir.
- **Pages load slowly:** wait for a known field to be *visible* (poll up to ~60s),
  not a fixed sleep. A fixed wait screenshots a spinner and every later step fails.
- **Login/session expires** (and a hard chromium kill can invalidate it). Symptom:
  URL redirects to `?logout=true` or a form never loads. Re-login needs the seat
  password (from a temp file in the profile dir, deleted after) and a **fresh 6-digit
  2FA code** the user reads from the seat inbox. 2FA is a 6-box OTP, not one field.
- **Sender/subject/preview revert** to defaults on re-render → always verify + retry.
- **Fields silently default:** sender name "Todd Brown", from "support@…". Overwrite
  and confirm both.
- **Test modal:** separate "Send test email to" (pre-filled with a default address)
  and "Email subject" boxes. Target the recipient field by its label, clear the
  default, set your test address, and verify it equals your address before clicking
  "Send test email". Otherwise the test goes to the default address with your test
  address stuffed into the subject.
- **Schedule time AM/PM defaults to PM.** Flip it explicitly; re-read date/time/AM-PM
  with retries (fields re-render blank for a moment after the AM/PM click).
- **Dropdown option casing is exact:** the operator option is **"Is Not"** (capital N),
  not "Is not". Exact-text matches fail silently on the wrong case; prefer a
  case-insensitive match.
- **Field dropdown stays open** and covers the value picker. Press Escape to close it
  before clicking the value.
- **Build-segments field types** are only: Contact / Smart List / Tag / Pre-built
  Segment — not arbitrary field filters. To filter by an engagement field you must
  first save it as a Smart List, then reference it here.
- **Campaigns list times are UTC.** 8:30 AM ET = 13:30 UTC; 8:30 PM ET = 01:30 UTC
  next day. Convert before reporting a schedule.
- **Toasts lie:** a "sent" toast can fire on a misrouted or empty send. Confirm via
  the inbox / the campaign's delivered count.
- **Smart-list "Save as new smartlist" menu** is flaky: the "Unsaved changes" button's
  clickable area is the button, not the text span; the menu sometimes needs a few
  open→click attempts in a loop before the save dialog appears.
