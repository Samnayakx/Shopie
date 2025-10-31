# Test Plan

## Environments
- Latest Chrome on desktop that supports Built-in AI (meets hardware/storage).
- Fresh profile to verify first-run download flow.

## Pages
- Product Page A (general retailer)
- Product Page B (brand site)

## Expected
- Panel toggles with Alt+S; ESC closes.
- If APIs unavailable → status shows "Unavailable".
- On first run → may show "Downloading…", then "Ready".
- Click Generate → a Smart Summary renders with JSON you can copy.
- Specs & Reviews tabs show summaries (or graceful empty state).
- "What data was used?" shows source snippets.

