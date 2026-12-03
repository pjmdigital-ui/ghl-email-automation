# Building audiences / segments in GHL

## Engagement proxies (per-contact open/click isn't in the API)
Per-contact open/click data is **not available via the API token** — only through
the Contacts UI filters. Useful filters:
- **"Last email clicked date" — Is not empty** = everyone who clicked a link in an
  email *you* sent through GHL. (Historical platform-import clicks live under a
  separate tag, so this is clean.)
- **"Last email opened date" — Is not empty** = everyone who opened one of your sends.

Opens are usually the better engagement signal than clicks: if an email has no real
call-to-action, almost nobody "clicks," so a click filter captures a tiny, misleading
slice. Prefer openers unless the email genuinely tested a click.

## Saving a reusable segment
1. Contacts → All → open Filters, add the filter(s), Apply, read the count.
2. "Unsaved changes" ▾ → **Save as new smartlist** → name it → Create.
   (The menu is flaky; loop open→click until the name dialog appears.)
3. Verify it shows up as a tab with the expected count.

## "A but not B" (e.g. openers who are NOT in the warm list)
A single saved smart list can't express an exclusion, so use **Build segments** in the
send flow:
- Row 1: **Smart List · Is · <All Openers>**
- toggle **AND** between rows
- Row 2: **Tag · Is Not · <warm-list>**
- Read the live "(N contacts)" count.

Sanity-check the exclusion by arithmetic: openers(6,428) − warm-openers(2,796) =
unengaged openers(3,632). If the count equals the *intersection* instead of the
*difference*, the operator is still "Is" not "Is Not" — fix the casing.

## Tagging a computed set (fallback)
If you need a set the filters can't express, capture the matching contact **ids from
GHL's own network responses** (not DOM scraping — the list virtualizes), then apply a
tag to each via the API and send to the tag. Don't try to replay GHL's authenticated
search request yourself.
