# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the app

Start the server (requires Node.js):
```
node server.js
```
The app is served at **http://localhost:3000**. There is no build step, no package.json, and no npm dependencies.

## Architecture

InventoryPro is a **vanilla JS multi-page app** with a thin Node.js static file server (`server.js`). There is no framework, no bundler, and no backend API — all data is read from flat JSON files via `fetch()`.

**Data layer:** `data/products.json` and `data/orders.json` are the sole data source. All pages load them at runtime via `fetchData()` (defined in `js/app.js`). Any change to data shape must be reflected in every page script that consumes it.

**Shared utilities (`js/app.js`):** Loaded on every page. Provides `fetchData()`, `formatCurrency()`, `formatDate()`, `statusBadge()`, and the `ICONS` map. Page scripts depend on these globals being present.

**Page scripts:** Each HTML page loads `js/app.js` first, then its own page script:
- `js/dashboard.js` — KPI cards, order status counts, warehouse summary, recent orders table
- `js/inventory.js` — product table with live search + category filter
- `js/orders.js` — orders table with status filter buttons
- `js/reports.js` — revenue stats, monthly breakdown table, top-5 products table

**Known bugs in `js/reports.js`** (intentional, for debugging practice):
1. `console.log("reports debug: rendering")` is called in `renderReports()` and repeated in each sub-render function — spams the console on every render.
2. `year-filter` and `status-filter-report` change handlers are wired up but have empty bodies — filters appear functional but do nothing.
3. Average order value is computed as `totalRevenue / allProducts.length` (÷18) instead of `/ allOrders.length` (÷28), producing an incorrect result.

## Code style

Always document non-obvious logic changes with comments.

## Low-stock logic

A product is considered low-stock when `product.stock < product.reorderLevel`. This condition is used in both `dashboard.js` (KPI count) and `inventory.js` (row highlight + badge). The threshold is per-product in `products.json`.
