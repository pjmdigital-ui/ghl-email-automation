# GHL Asset IDs & URLs
Host: app.marketingos.app
Seat: paul@marketingfunnelautomation.com

## Locations
- TARGET (Todd Brown list): CyKZoa8GEIYfIBRhbf2S
- Seat default landing location: 6NyWv63ILG5Tkei8iUz4

## Contacts (verified via API 2026-11-13)
- Total: 26,382 | keap-marketable-candidate (imported 2026-10-23): 25,956 | native: 426
- DND erroneous: 0 (already cleared) | genuine email opt-outs: 34 (3 spam complaints)
- Keap Email Status custom field id: VFiTdwtFlsB7iVOWUBiW
  - UNENGAGED_MARKETABLE 22,338 | SINGLE_OPT_IN 3,610 | CONFIRMED 8

## Email sending (confirmed in UI 2026-11-13)
- Settings UI runs in iframe: ghl-isv-app-prod.leadconnectorhq.com (operate via frameLocator)
- SMTP default provider: LeadConnector Email System -> lcmail.toddbrown.me (dedicated)
- Prior FAILED sends used: lcmail.marketingfunnelautomation.com
- USER DECISION: send from marketingfunnelautomation.com (has sending history/reputation)
- ACTION DONE 2026-11-13: switched active dedicated domain -> lcmail.marketingfunnelautomation.com
  (was lcmail.toddbrown.me). Verified: marketingfunnel card now checked/primary. Auto-saved.
- NOTE: both dedicated domains show Warmup Stage 1 (0/1000/day) inside GHL.

## Day-1 warm-up send (2026-11-13)
- Tagged exactly 50 warmest (8 CONFIRMED + 42 SINGLE_OPT_IN) with tag: warmup-d1-2026-11-13
- Built + fired campaign "What happened to TB? (clone)" (id 6af74a0b4536f36f36e50275)
  - From: Todd Brown <support@marketingfunnelautomation.com> | domain lcmail.marketingfunnelautomation.com
  - Subject: "What happened to Todd Brown?" | reply-to (account-level): paulmascettaconsulting@gmail.com
  - Recipients: tag warmup-d1-2026-11-13 -> verified exactly 50
- OUTCOME (CORRECTED): NOT a payment block. Send was warmup-THROTTLED (slow).
  - Fired ~2026-11-13 21:15, sat queued for hours, COMPLETED 2026-11-14 01:26.
  - Final: status=complete, processed=50, successCount=48, failed=0. Verified on real recipient.
  - LESSON: Stage-1 warmup domain throttles delivery -> a 50-batch can take several HOURS to finish.
- Earlier "payment hold" conclusion was WRONG (user was right). Payment banner is unrelated to send delay.
- Did NOT re-send on Nov 14 (would double-send). A clone draft (id 6af7b9142eff82c9275e1c1c) was
  created during diagnosis and left UNSENT.
- OPEN: old "(clone)(clone)" id 6af61d090957beb82e4eb941 still status=active since Nov 12
  (unknown audience) -> consider Cancel so it can't fire unexpectedly.
- DAY-1 COMPLETE (48/50). Next: Day-2 ramp (~100 next-warmest).
- Reply-to (account-level, applies to ALL emails): paulmascettaconsulting@gmail.com  [CONFIRMED]
- *** BLOCKER: "Your payment method is missing! Please add your card." -> sending disabled ***
  (explains why the two 1-recipient test sends failed; must be resolved before any warm-up)

## Smart Lists (pre-existing)
- "1 - Hot (clicked...)", "2 - Warm (opened...)", "3 - Cold (no-engagement...)"
