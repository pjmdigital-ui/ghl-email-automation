# Templates & skeletons

## Signoff block (exact)
```
To your success,
Paul Mascetta
```

## HTML wrapper used for these emails
```html
<div style="font-family:Arial,Helvetica,sans-serif;font-size:18px;line-height:1.6;color:#222;max-width:640px;margin:0 auto;">
  ... paragraphs ...
  <p style="margin:22px 0;"><a href="<PRODUCT_URL>" style="background:#2b6cb0;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:6px;font-weight:bold;display:inline-block;"><CTA TEXT> &rarr;</a></p>
  <p>To your success,<br>Paul Mascetta</p>
  <p style="margin-top:20px;"><strong>P.S.</strong> <reason to act now> <a href="<PRODUCT_URL>">Take a look &rarr;</a></p>
</div>
```
First mention of the product in the body should also be a link:
`<a href="<PRODUCT_URL>" style="color:#2b6cb0;text-decoration:underline;"><Product></a>`.

## Short "closing / urgency" skeleton
- Quick hook.
- It's closing / today's the last day — state the deadline plainly if the email's job
  is the deadline; keep it vague ("closing soon") if a later email carries the date.
- One short paragraph on what the product does (promise, mechanism, outcome).
- CTA button.
- Signoff.
- P.S. that restates the urgency + repeats the link.

## Teaching "N things you can steal" skeleton
- "Hey, it's Paul." + why you're sharing.
- Numbered items (3–5). Each: what you did → why it matters → **Steal this:** takeaway.
- Human-in-the-loop note (why you still show up personally).
- Soft ask: reply and tell me what you're working on.
- P.S. with reply-keyword offers + one product link.

## Worked examples in this repo
See the campaign HTML files for real, approved examples:
`mc_closing_soon.html`, `mc_last_day.html` (urgency), `openers_4things.html`
(teaching, de-seasonalized). Reuse their structure, not their one-off dates.
