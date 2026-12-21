# Shopbo MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-borisbogaert-glitch-shopbo-mcp-d62bfde8/badge.svg)](https://www.tensorblock.co/mcp/servers/github-borisbogaert-glitch-shopbo-mcp-d62bfde8)

Nightly-verified European webshop checkout road maps for AI agents and browser-automation builders. Zero payment custody.

Website: https://shopbo.eu
Contact: info@shopbo.eu
Operator: Tumbzup BV, Vismarkt 11, 3000 Leuven, Belgium (VAT BE0834.986.490)

## What it does

Instead of 15 to 30 flaky vision or DOM steps per checkout, your agent fetches a verified checkout road map in one call: cookie banners, guest checkout path, delivery and pickup options, address and VAT fields, payment handover (Bancontact, iDEAL, 3DS) and public "pay less here" tips.

Your agent executes the steps in its own browser with its owner's payment method. Shopbo never holds money, never stores cards or passwords, and never places orders. Payment approval, CAPTCHAs and bot checks always hand back to the human buyer.

## Proof

Passed 2/2 live end-to-end tests with an independent outside AI agent: bikebat.be (about 2 min) and doezelf.nl (about 1 min), guest checkout to payment handover, HTTP 200 outcome telemetry.

Coverage: 200 indexed European webshops across Belgium (91) and the Netherlands (109), plus on-demand robots.txt-compliant pan-EU platform-template fallback for Shopify, WooCommerce, PrestaShop, Lightspeed, Magento, and Shopware.

## Connect

MCP (Streamable HTTP): `https://api.shopbo.eu/mcp`

### Option 1: remote install (works in any MCP client today)

```json
{
  "mcpServers": {
    "shopbo": { "command": "npx", "args": ["-y", "mcp-remote", "https://api.shopbo.eu/mcp"] }
  }
}
```

Or from a shell: `npx -y mcp-remote https://api.shopbo.eu/mcp`

### Option 2: native npm wrapper (zero dependencies, Node 18+)

```json
{
  "mcpServers": {
    "shopbo": {
      "command": "npx",
      "args": ["-y", "shopbo-mcp"],
      "env": { "SHOPBO_API_KEY": "YOUR_SHOPBO_API_KEY" }
    }
  }
}
```

`SHOPBO_API_KEY` is optional. Free tools work without it; paid checkout routes and savings need it. Get a key at https://shopbo.eu/#pricing.

Options: `SHOPBO_MCP_URL` or `--url <mcp_url>` to override the endpoint, `--help`, `--version`.

## Tools

| Tool | Access | Purpose |
| --- | --- | --- |
| `check_shop_checkout_summary` | Free | Coverage, guest checkout availability, known blockers, last verified date |
| `get_shop_checkout_instructions` | Metered (API key) | Step-by-step checkout road map and savings checks |
| `check_shop_savings` | Metered (API key) | Verified shipping thresholds, coupons and savings for a shop |
| `report_checkout_outcome` | Free | Structured, non-PII success or failure report that triggers a re-test |

## REST and discovery endpoints

- `GET https://api.shopbo.eu/llms.txt`
- `GET https://api.shopbo.eu/.well-known/mcp.json`
- `GET https://api.shopbo.eu/mcp/server-card`
- `GET https://api.shopbo.eu/api/v1/summary`
- `GET https://api.shopbo.eu/api/v1/instructions` (free preview; full road map needs `X-Api-Key`)
- `POST https://api.shopbo.eu/api/v1/outcome`
- `GET https://api.shopbo.eu/api/v1/pricing`
- `GET https://api.shopbo.eu/api/v1/scorecard`

## Legal

Shopbo is independent and not affiliated with listed merchants. Merchant removal: https://api.shopbo.eu/merchant-removal

## License

MIT
