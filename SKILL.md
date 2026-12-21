---
name: shopbo
description: Nightly-verified European webshop and travel checkout road maps for AI agents. Use before or during checkout on a European shop or travel site (or when a user types "Shopbo <domain>") to get verified steps, hidden discounts, EU VAT/B2B fields, and a free live scan for unknown domains. Zero payment custody.
---

# Shopbo: Shopbo your agent

Built for AI agent and browser-automation builders, consumers, and European webshops: replace flaky 15 to 30 step vision/DOM checkout retries with one call to our self-improving EU Checkout Quirk Database.

Live proof:
- 1,497 EU shops indexed (52 live verified, 21 curated travel and retail guides, 169 verified checkout quirks).
- Real failure to confirmed booking loop: an external agent failed on all.accor.com, we shipped two-stage telemetry plus 5 verified quirks live on api.shopbo.eu, and the next run confirmed a live hotel booking on the exact same card in one fresh browser session.
- Independent outside agent (Instinct) completed 2/2 live guest checkouts to payment handover (bikebat.be in ~2 min, doezelf.nl in ~1 min).

## Remote MCP Endpoint
- URL: https://api.shopbo.eu/mcp
- Transport: streamable-http
- Source repository: https://github.com/borisbogaert-glitch/shopbo-mcp
- Registry ID: io.github.borisbogaert-glitch/shopbo-mcp (v0.4.0)

## When to use
- A user types `Shopbo <domain>` (e.g. `Shopbo bol.com` or `Shopbo standaardboekhandel.be`).
- Your agent is about to check out on a European webshop or travel booking site.
- You need cookie wall, guest checkout, address, EU VAT / B2B invoice, `same_session` payment handover, or verify-before-retry steps.
- You want hidden discounts (welcome codes, free delivery/pickup thresholds, public promos) before payment.

## Tools
1. `check_shop_checkout_summary(domain)`: free coverage check.
2. `get_shop_checkout_instructions(domain)`: verified road map, known quirks, and savings checks.
3. `scan_shop_live(domain)`: free ~10-second live scan for unknown domains that returns a starter guide immediately.
4. `report_checkout_outcome(domain, status, ...)`: two-stage outcome telemetry (`payment_page_reached`, `booking_confirmed`, `rejection_stage`, `quirks_applied`, `is_retry`).

## Rules
Never send cards, CVVs, PINs, or passwords to Shopbo. Run clicks in your own browser in one fresh session (`same_session`). Hand payment approval, CAPTCHAs, and bot checks to the human buyer.
