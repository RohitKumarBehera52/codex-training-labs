# Module 4 Codebase Understanding Notes

This document explains the Module 4 Myntra-style store by separating the frontend and backend responsibilities first, then connecting them through the API contract and runtime flow.


## Quick Map

| Area | Path | Purpose |
| --- | --- | --- |
| Frontend app | `frontend/` | React + Vite user interface. |
| Frontend HTML entry | `frontend/index.html` | Browser shell and React mount point. |
| Frontend React entry | `frontend/src/main.jsx` | Boots React and renders `App.jsx`. |
| Frontend main component | `frontend/src/App.jsx` | Fetches catalog data and renders the UI. |
| Backend app | `backend/` | Express catalog API. |
| Backend entry | `backend/index.js` | Starts the server and registers `/api/products`. |

## Frontend

### Frontend Purpose

The frontend is a React application served by Vite. It renders the Myntra-style storefront, shows loading/readiness states, fetches the catalog from the backend, derives categories from the products, and renders product cards.

### Frontend Entry Files

| File | Role |
| --- | --- |
| `frontend/index.html` | Defines the browser page and includes `<div id="root"></div>`. |
| `frontend/src/main.jsx` | Imports React, CSS, and `App.jsx`, then mounts the React tree. |
| `frontend/src/App.jsx` | Contains the main page layout, state, API fetch, and rendering logic. |

### How Vite Boots React

Vite serves `frontend/index.html`. The HTML file provides the React mount point and loads the JavaScript module:

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

The browser then loads `frontend/src/main.jsx`. That file creates the React root and renders the app:

```jsx
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Frontend startup flow:

```text
Vite dev server
-> frontend/index.html
-> frontend/src/main.jsx
-> React mounts into #root
-> frontend/src/App.jsx renders the storefront
```

### Frontend State

`App.jsx` manages three important pieces of state:

| State | Initial value | Purpose |
| --- | --- | --- |
| `products` | `[]` | Stores the returned catalog products. |
| `banner` | `""` | Stores the promotional banner returned by the API. |
| `status` | `"loading"` | Tracks whether the catalog is loading, ready, or unavailable. |

The state is initialized like this:

```jsx
const [products, setProducts] = useState([]);
const [banner, setBanner] = useState("");
const [status, setStatus] = useState("loading");
```

### Frontend Data Fetch

When `App.jsx` mounts, it fetches the product catalog:

```jsx
const res = await fetch("http://localhost:5174/api/products");
```

If the request succeeds, the response is stored in React state:

```jsx
setBanner(data.banner);
setProducts(data.curated);
setStatus("ready");
```

If the request fails, the frontend logs the error and switches to the error state:

```jsx
console.error(error);
setStatus("error");
```

### Frontend Rendering

The frontend uses returned product data in several places.

| UI area | Data used |
| --- | --- |
| Hero highlight | `banner` |
| Status card | `status` and `products.length` |
| Category grid | Categories derived from `products` |
| Product grid | `products.map(...)` |
| Product card | `name`, `badge`, `description`, `category`, `delivery`, `priceFormatted` |

Categories are derived on the client:

```jsx
const categories = useMemo(
  () =>
    Array.from(new Set(products.map((product) => product.category))).slice(0, 4),
  [products],
);
```

### Frontend Status Indicators

| Status | Meaning | UI behavior |
| --- | --- | --- |
| `"loading"` | The catalog request is still in progress. | Shows loading messages. |
| `"ready"` | The catalog request succeeded. | Shows product count, categories, and product cards. |
| `"error"` | The backend is unavailable or returned a failed response. | Shows catalog unreachable messaging. |

The hero status card uses this logic:

```jsx
{status === "loading"
  ? "Loading catalog..."
  : status === "error"
  ? "Catalog unreachable"
  : `${products.length} curated picks`}
```

### Frontend Dependencies

`frontend/package.json` owns the UI and tooling dependencies.

| Package | Responsibility |
| --- | --- |
| `react` | Component model, hooks, and UI state. |
| `react-dom` | Mounts React into the browser DOM. |
| `vite` | Dev server, hot reload, and production build. |
| `@vitejs/plugin-react` | React support for Vite. |
| `eslint` and React lint plugins | Code quality checks. |
| `@types/react`, `@types/react-dom` | Editor/type support for React APIs. |

Frontend scripts:

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `vite` | Starts the frontend dev server. |
| `build` | `vite build` | Creates a production bundle. |
| `lint` | `eslint .` | Runs lint checks. |
| `preview` | `vite preview` | Serves the built app locally. |

## Backend

### Backend Purpose

The backend is a small Express API that serves catalog data to the React frontend. It keeps a product list in memory, enriches each product with formatted pricing, and returns the catalog through `/api/products`.

### Backend Entry File

| File | Role |
| --- | --- |
| `backend/index.js` | Creates the Express app, configures middleware, defines product data, registers `/api/products`, and starts the server. |

### Backend Startup

The backend imports Express and CORS:

```js
const express = require("express");
const cors = require("cors");
```

It creates the app and chooses a port:

```js
const app = express();
const PORT = process.env.PORT || 5174;
```

Then it enables middleware:

```js
app.use(cors());
app.use(express.json());
```

Finally, it starts the server:

```js
app.listen(PORT, () => {
  console.log(`Catalog API listening on http://localhost:${PORT}`);
});
```

Backend startup flow:

```text
node backend/index.js
-> create Express app
-> enable CORS and JSON parsing
-> register /api/products
-> listen on port 5174
```

### Backend Product Data

The product catalog is stored as an in-memory array. Each product includes fields that the frontend can render directly:

| Field | Meaning |
| --- | --- |
| `id` | Unique product identifier. |
| `name` | Product display name. |
| `price` | Numeric price. |
| `currency` | Currency code, currently `INR`. |
| `badge` | Marketing badge such as `New` or `Trending`. |
| `category` | Product category such as `Ethnic` or `Gadgets`. |
| `description` | Short product summary. |
| `delivery` | Delivery promise text such as `Next-day` or `2-3 days`. |

### Backend API Endpoint

The catalog endpoint is:

```text
GET /api/products
```

The route maps over the product catalog and adds `priceFormatted`:

```js
app.get("/api/products", (req, res) => {
  const curated = products.map((product) => ({
    ...product,
    priceFormatted: new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: product.currency,
    }).format(product.price),
  }));

  res.json({ banner: "Festival Drop - Free COD - Express delivery", curated });
});
```

### Backend Annotations

| Annotation | Added where | Purpose |
| --- | --- | --- |
| `priceFormatted` | Inside `/api/products` | Converts numeric prices into Indian currency display values. |
| `banner` | In the route response | Gives the frontend promotional hero text. |
| `delivery` | Stored in each product | Gives the frontend ready-to-render delivery text. |

The backend prepares display-friendly catalog data so the frontend does not need to duplicate price formatting logic.

### Backend Dependencies

`backend/package.json` owns the API dependencies.

| Package | Responsibility |
| --- | --- |
| `express` | HTTP server and route handling. |
| `cors` | Allows the Vite frontend to call the backend during local development. |

Backend script:

| Script | Command | Purpose |
| --- | --- | --- |
| `start` | `node index.js` | Starts the Express catalog API. |

## API Contract

### Request

The frontend calls:

```text
GET http://localhost:5174/api/products
```

There is no request body for this endpoint.

### Response

The frontend expects two top-level fields:

| Field | Type | Purpose |
| --- | --- | --- |
| `banner` | `string` | Promotional text for the hero area. |
| `curated` | `array` | Product list used for categories and product cards. |

Example response shape:

```json
{
  "banner": "Festival Drop - Free COD - Express delivery",
  "curated": [
    {
      "id": 1,
      "name": "Anaya Chiffon Saree",
      "price": 4599,
      "currency": "INR",
      "badge": "New",
      "category": "Ethnic",
      "description": "Lightweight chiffon saree paired with subtle embroidery.",
      "delivery": "2-3 days",
      "priceFormatted": "INR formatted price"
    }
  ]
}
```

### Contract Ownership

| Contract item | Owner | Used by |
| --- | --- | --- |
| `/api/products` route | Backend | Frontend fetch call |
| `banner` | Backend | Hero highlights |
| `curated` | Backend | Product grid and category derivation |
| `priceFormatted` | Backend | Product card price display |
| `delivery` | Backend product data | Product card delivery chip |
| `status` | Frontend | Loading, ready, and error UI |

## Full End-To-End Flow

```text
1. Backend starts with npm start in backend/
2. Express listens on http://localhost:5174
3. Frontend starts with npm run dev in frontend/
4. Vite serves frontend/index.html
5. main.jsx mounts App.jsx into #root
6. App.jsx starts with status = "loading"
7. App.jsx fetches http://localhost:5174/api/products
8. Express handles GET /api/products
9. Backend adds priceFormatted to each product
10. Backend returns { banner, curated }
11. App.jsx stores banner and curated products
12. App.jsx sets status = "ready"
13. UI renders categories, product cards, and readiness text
```

## Layer Separation

The frontend and backend have separate package files so each layer owns its own dependencies and runtime commands.

| Layer | Owns | Should not own |
| --- | --- | --- |
| Frontend | React rendering, browser state, visual layout, Vite build tooling. | Database clients, server middleware, API secrets. |
| Backend | API routes, middleware, catalog data, response shaping, server startup. | React components, browser rendering, Vite-only UI plugins. |

### Extension Guidelines

| Future need | Layer | Example |
| --- | --- | --- |
| Database-backed products | Backend | Add a database client and move catalog reads into a service module. |
| Environment-based API URL | Frontend | Use a Vite environment variable instead of hard-coding the API URL. |
| Client-side routing | Frontend | Add a routing library when the app grows beyond one page. |
| Feature flags | Backend and frontend | Backend returns flags; frontend conditionally renders features. |
| Request validation | Backend first | Validate incoming payloads before adding POST/PUT routes. |
| Better API caching | Frontend | Add a query/cache library if API state becomes complex. |

## Operational Notes

| Concern | Current behavior | Recommendation as the app grows |
| --- | --- | --- |
| Port | Backend defaults to `5174`. | Keep ports documented and configurable with environment variables. |
| Startup log | Logs the catalog API URL. | Keep startup logs clear and include environment/port details. |
| CORS | `cors()` allows local frontend calls. | Restrict allowed origins for production. |
| JSON parsing | `express.json()` is enabled. | Keep it before routes that need request bodies. |
| Error handling | Frontend has a catch block; backend has no central error middleware. | Add backend error middleware before adding async database routes. |
| Data source | In-memory product array. | Move to a service or database for real applications. |
| Health check | Not present. | Add `/health` for deployment and debugging. |
| Request logging | Not present. | Add request logs when the API grows. |

## Summarization Habit

When reading a larger repo, use a repeatable process so the summary stays useful.

### Step 1: Capture Directories

| Path | What to record |
| --- | --- |
| `frontend/` | UI runtime, scripts, entry files, and API calls. |
| `backend/` | API runtime, scripts, routes, middleware, and data sources. |
| `docs/` | Existing prompts, architecture notes, and onboarding material. |

### Step 2: Capture Commands

| Layer | Command | Purpose |
| --- | --- | --- |
| Backend | `npm start` | Starts Express. |
| Frontend | `npm run dev` | Starts Vite. |
| Frontend | `npm run build` | Builds the frontend. |
| Frontend | `npm run lint` | Runs lint checks. |

### Step 3: Trace One Real Flow

For this app, the best first trace is catalog loading:

```text
Open frontend
-> App.jsx renders loading state
-> App.jsx fetches /api/products
-> backend/index.js returns catalog JSON
-> App.jsx stores response
-> UI renders product cards
```

### Step 4: Record Contracts

| Contract | Current value |
| --- | --- |
| Catalog endpoint | `GET /api/products` |
| Frontend API URL | `http://localhost:5174/api/products` |
| Response fields | `banner`, `curated` |
| Product display fields | `name`, `badge`, `category`, `description`, `delivery`, `priceFormatted` |
| UI readiness states | `loading`, `ready`, `error` |

### Step 5: Write Risks And Next Steps

| Risk or limitation | Next step |
| --- | --- |
| API URL is hard-coded in `App.jsx`. | Move it to a Vite environment variable. |
| Catalog is in memory. | Move product data into a backend service or database. |
| CORS is fully open. | Restrict origins outside local development. |
| Backend has no error middleware. | Add central error handling. |
| No health endpoint exists. | Add `GET /health`. |

## Reusable Summary Template

```text
Purpose:
  What does this app or module do?

Frontend:
  What files start the UI, what state exists, and what API calls are made?

Backend:
  What files start the server, what routes exist, and what data is returned?

Commands:
  How do I run, build, lint, and test each layer?

API contracts:
  What are the key endpoints, request shapes, response shapes, and failure states?

Dependencies:
  Which packages belong to rendering, API, persistence, auth, or tooling?

Operations:
  What ports, environment variables, logs, CORS rules, and health checks exist?

Risks:
  What assumptions should the next engineer verify before changing code?
```
