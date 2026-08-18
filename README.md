# Christin Ink Ideas — Storefront

A print-on-demand storefront where the customer brings their own artwork: upload an image,
edit it in the browser, place it on a garment, and order it.

Built with vanilla JavaScript and Vite 7 — no UI framework, one runtime dependency.

[![Build](https://github.com/christinmorton/christin-ink-ideas-storefront/actions/workflows/build.yml/badge.svg)](https://github.com/christinmorton/christin-ink-ideas-storefront/actions/workflows/build.yml)
[![Vite 7](https://img.shields.io/badge/vite-7-646cff)](https://vite.dev/)
[![License](https://img.shields.io/badge/license-source--available-lightgrey)](LICENSE)

> **Portfolio project — not production software.**
> This is a personal project published so the engineering can be reviewed. It has not had an
> independent security audit and is not hardened for production. Source-available for reading
> and local evaluation — see [LICENSE](LICENSE). Not licensed for commercial use.

---

## Where this fits

```
┌──────────────────┐        ┌─────────────────────┐        ┌─────────────────┐
│  THIS REPO       │───────▶│  Laravel 12 API     │───────▶│  Printify API   │
│  Storefront      │        │  headless JSON      │        └─────────────────┘
└──────────────────┘        │                     │
                            │                     │───────▶┌─────────────────┐
┌──────────────────┐        │                     │        │  Stripe         │
│  Electron Admin  │───────▶│                     │        └─────────────────┘
└──────────────────┘        └─────────────────────┘
```

Sibling repositories:

- [christin-ink-ideas-api](https://github.com/christinmorton/christin-ink-ideas-api) — the Laravel API this client consumes
- [christin-ink-ideas-admin](https://github.com/christinmorton/christin-ink-ideas-admin) — Electron desktop admin
- [headless-storefront-template](https://github.com/christinmorton/headless-storefront-template) — the boilerplate this was scaffolded from

---

## The custom design flow

The centrepiece is `/customize`, a browser-side image editor that produces a print-ready
design without a round trip to the server:

| Step | What happens |
|---|---|
| **Upload** | Drop an image; it is resized client-side before anything else touches it |
| **Remove background** | `@imgly/background-removal` runs a segmentation model in the browser — the image never leaves the device for this |
| **Crop & adjust** | Crop tool, brightness/contrast adjustments, and filters |
| **Add text** | Text overlay with drag-to-position |
| **Place** | Choose front or back placement, then nudge scale and position |
| **Preview** | Live mockup composited over the selected garment and colourway |
| **Order** | Pick size and colour variants, add to cart, check out |

Design state lives in a dedicated store (`src/js/stores/design.js`), so the composition
survives navigation between steps.

---

## Features

Beyond the design flow, this is a complete storefront:

- **Catalog** — product detail with variant picker and image gallery
- **Cart** — works for guests and signed-in users
- **Checkout** — addresses, shipping options, coupon codes, Stripe redirect, success page
- **Accounts** — register, log in, forgot/reset password, order history
- **Order tracking** — look up an order without an account
- **Content** — about, FAQ, contact, shipping, returns, privacy, terms
- Custom 404

---

## Tech stack

| Concern | Choice |
|---|---|
| Build | Vite 7, multi-page application |
| UI | Vanilla JS (ES modules), no framework |
| Styles | Plain CSS with custom properties |
| Background removal | `@imgly/background-removal` (runs in-browser) |
| State | Small hand-rolled stores for auth, cart, and design |

Each route is a real directory with its own `index.html`, so every page is independently
addressable and server-rendered-shaped — no client-side router, no hydration.

---

## Getting started

Requires Node.js 20 or newer and a running instance of the
[API](https://github.com/christinmorton/christin-ink-ideas-api).

```bash
git clone https://github.com/christinmorton/christin-ink-ideas-storefront.git
cd christin-ink-ideas-storefront

npm install
cp .env.example .env
npm run dev
```

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | API base path — proxied to the API by the Vite dev server |

The dev server proxies `/api` through to the backend, so the browser sees a same-origin API
and cookies and CORS stay simple. Adjust the proxy target in
[vite.config.js](vite.config.js).

```bash
npm run build      # production build to dist/
npm run preview    # serve the production build locally
```

---

## Project layout

```
index.html, product/, customize/, cart/, checkout/, account/, ...   # one dir per route
src/
├── js/
│   ├── api/          # one module per API resource
│   ├── components/
│   │   ├── tools/    # crop, filters, adjustments, bg-remove, text-overlay
│   │   ├── mockup-preview.js, placement-selector.js, position-controls.js
│   │   ├── garment-selector.js, variant-picker.js, image-upload.js
│   │   └── nav.js, footer.js, cart-item.js, address-form.js, toast.js
│   ├── stores/       # auth, cart, design
│   ├── utils/        # dom, format, debounce, image-resize, form-errors
│   └── *.js          # one entry module per page
└── styles/
```

Adding a page means creating `<route>/index.html`, adding `src/js/<route>.js`, and
registering the input in [vite.config.js](vite.config.js).

---

## License

Copyright (c) 2026 Christin Morton. All rights reserved.

Source-available for review and local evaluation. Commercial use, redistribution, and
derivative works require written permission — see [LICENSE](LICENSE).
