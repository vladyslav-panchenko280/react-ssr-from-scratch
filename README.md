# react-ssr-from-scratch

A React Server-Side Rendering (SSR) implementation built from scratch using Fastify and Vite.

## Prerequisites

- Node.js
- pnpm 10.0.0

## Installation

```bash
pnpm install
```

## Usage

### Development

```bash
pnpm dev
```

Runs the server with hot reload using Node's watch mode.

### Production

```bash
pnpm build
pnpm start
```

## Tech Stack

- **React 19** - UI library
- **Fastify** - Web server
- **Vite** - Build tool and bundler
- **@fastify/static** - Static file serving

## Key Methods Wiki

### Fastify

Fastify is a high-performance web framework for Node.js, chosen for its speed and low overhead.

**Key Features:**

- Fast routing with low overhead
- Schema-based validation
- Plugin architecture
- Built-in logging
- TypeScript support

### renderToString

`renderToString` is a React server-side method that renders React components to static HTML string.

**Import:**

```javascript
import { renderToString } from "react-dom/server";
```

**Usage:**

```javascript
const html = renderToString(<App />);
// Returns: '<div>Hello World</div>'
```

**Characteristics:**

- Synchronous operation
- Returns plain HTML string without interactivity
- Does NOT attach event handlers (they're added during hydration)
- Used on the server only
- Fast but blocks until complete

**Alternatives:**

- `renderToPipeableStream` - React 18+ streaming SSR (better performance)
- `renderToStaticMarkup` - Same as renderToString but without React-specific attributes

### hydrateRoot

`hydrateRoot` is a React 18+ client-side method that "hydrates" server-rendered HTML, making it interactive.

**Import:**

```javascript
import { hydrateRoot } from "react-dom/client";
```

**Usage:**

```javascript
const container = document.getElementById("root");
hydrateRoot(container, <App />);
```

**What it does:**

1. Attaches to existing server-rendered HTML
2. Attaches event listeners to DOM elements
3. Sets up React's internal state
4. Verifies server HTML matches client expectations
5. Makes the app interactive

**Important Notes:**

- Only use on client side (browser)
- Container must have server-rendered HTML
- Throws warnings if server/client HTML mismatch
- More performant than re-rendering from scratch

**Hydration vs Render:**

```javascript
// ❌ DON'T: Re-render (destroys existing HTML)
import { createRoot } from "react-dom/client";
const root = createRoot(container);
root.render(<App />);

// ✅ DO: Hydrate (preserves server HTML)
import { hydrateRoot } from "react-dom/client";
hydrateRoot(container, <App />);
```

**Common Pitfalls:**

```javascript
// ⚠️ Causes hydration mismatch
function Component() {
  return <div>{Date.now()}</div>; // Different on server vs client
}

// ✅ Correct approach
function Component() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    setTime(Date.now()); // Only runs on client
  }, []);

  return <div>{time || "Loading..."}</div>;
}
```

### SSR Flow Summary

```
1. Server: renderToString(<App />) → HTML string
2. Server: Send HTML to browser
3. Browser: Display HTML immediately (fast FCP)
4. Browser: Load JavaScript bundle
5. Client: hydrateRoot(container, <App />) → Interactive app
```
