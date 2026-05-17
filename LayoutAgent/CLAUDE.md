# LayoutAI - Project Guide

> Context file for Claude Code sessions. Read this first when working in this repo.

## What this is

LayoutAI is a chat-based design layout transformation app. A user describes a change in plain English ("convert to 9:16", "move the headline to the top"), an LLM rewrites the layout JSON, and the wireframe preview updates live. Every revision is persisted as a new version.

## Stack

- **Frontend**: React 19 + Vite 8 + Tailwind CSS 3 + Zustand (light theme)
- **Backend**: Node.js + Express (ESM) + Prisma + Anthropic SDK
- **Database**: SQLite via Prisma 5 (file `Backend/prisma/dev.db`)
- **AI model**: `claude-sonnet-4-6`
- **Ports**: Backend 3001, Frontend 5173 (Vite falls back to 5174 if busy)

## Folder layout

```
LayoutAgent/
├── README.md          - User-facing readme
├── APPROACH.md        - Design decisions and trade-offs
├── CLAUDE.md          - This file (context for Claude Code)
├── Backend/
│   ├── .env           - ANTHROPIC_API_KEY, PORT, CLIENT_URL, DATABASE_URL
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma   - Session / Message / LayoutSnapshot models
│   │   └── migrations/
│   └── src/
│       ├── index.js                - Express bootstrap, CORS, routes
│       ├── middleware/errorHandler.js
│       ├── routes/
│       │   ├── chat.js             - POST /api/chat (the main endpoint)
│       │   ├── sessions.js         - CRUD on sessions
│       │   └── snapshots.js        - List / fetch layout versions
│       ├── services/
│       │   ├── db.js               - Prisma singleton
│       │   └── llmService.js       - Anthropic call + JSON extraction
│       ├── prompts/systemPrompt.js - The big system prompt
│       └── utils/layoutValidator.js- Validate + re-sync nx/ny coords
└── Frontend/
    ├── index.html
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                       - Top bar, two-pane shell
        ├── index.css                     - Tailwind base + custom utilities
        ├── api/chatApi.js                - Axios client (baseURL http://localhost:3001/api)
        ├── store/
        │   ├── layoutStore.js            - Zustand: layout, history, selection
        │   └── chatStore.js              - Zustand: messages, isLoading
        ├── hooks/useLayoutAgent.js       - sendMessage() pipeline
        ├── data/initialLayout.json       - Seed layout (1080x1080 luxury ad)
        └── components/
            ├── ChatWindow.jsx
            ├── ChatInput.jsx
            ├── MessageBubble.jsx
            ├── TypingIndicator.jsx
            ├── WireframePreview.jsx       - Renders artboard + nodes
            ├── JsonViewer.jsx             - Syntax-highlighted JSON
            ├── VersionHistory.jsx         - Horizontal version chips
            └── NodeInspector.jsx          - Floating panel for selected node
```

## How to run

```powershell
# Terminal 1 - Backend
cd Backend
npm run dev          # nodemon, restarts on save

# Terminal 2 - Frontend
cd Frontend
npm run dev          # Vite, opens on 5173 (or 5174 if 5173 is taken)
```

Open http://localhost:5173. **Set `ANTHROPIC_API_KEY` in `Backend/.env` first or chat will fail.**

## Common commands

| Command | Where | Purpose |
|---|---|---|
| `npm run dev`            | Backend / Frontend | Start dev server |
| `npm run build`          | Frontend | Production build (Vite) |
| `npm run db:migrate`     | Backend | Apply Prisma migrations |
| `npm run db:reset`       | Backend | Drop and re-seed DB |
| `npm run db:studio`      | Backend | Open Prisma Studio (DB GUI) |
| `npm run db:generate`    | Backend | Regenerate Prisma client |

## Layout JSON shape

```jsonc
{
  "rootNodes": ["artboard_xxx"],
  "nodes": {
    "artboard_xxx": {
      "type": "artboard",
      "width": 1080, "height": 1080,
      "data": { "backgroundColor": "#1c2541" },
      "children": ["node_a", "node_b", ...]
    },
    "node_a": {
      "type": "image" | "text" | "shape",
      "x": 0,  "y": 0,  "width": 1080, "height": 1080,   // absolute pixels
      "nx": 0, "ny": 0, "nw": 1,       "nh": 1,           // normalized 0-1
      "data": { ... },                                    // type-specific
      "style": { "visual": { ... } },
      "fontSizeRatio": 0.0352,                            // text only
      "parentId": "artboard_xxx"
    }
  }
}
```

**Key invariant**: `nx/ny/nw/nh` are normalized (0-1) versions of `x/y/width/height` divided by artboard dimensions. The backend's `sanitizeLayout` re-derives normalized from absolute on every response, so even if the LLM forgets one, the data stays consistent.

## Request flow (POST /api/chat)

1. Client sends `{ message, layout, sessionId, history }`
2. Backend validates the incoming layout (`validateLayout`)
3. Find or create the session
4. Persist the user message
5. Pull last 16 messages from DB, take last 8 for LLM context
6. Build system prompt with current layout embedded
7. Call Anthropic (`claude-sonnet-4-6`)
8. Strip markdown fences, slice first `{` to last `}`, `JSON.parse`
9. Validate the LLM's `updatedLayout`
10. `sanitizeLayout` re-syncs `nx/ny/nw/nh` and `fontSizeRatio`
11. Create a new `LayoutSnapshot` (auto-incremented version)
12. Persist the assistant message linked to the snapshot
13. Return `{ sessionId, explanation, updatedLayout, changedNodeIds, version, snapshotId, operationType }`

## Frontend state model

- `useLayoutStore` - the layout, version history (in-memory), selection, active panel
- `useChatStore` - the visible chat thread (mirrors what the user sees)
- `useLayoutAgent` - hook that calls `sendChatMessage`, updates both stores, handles errors

History is kept in-memory on the frontend AND in Prisma on the backend. The frontend's history is what powers the version chips at the bottom of the preview. The backend's history is the source of truth for cross-session persistence.

## Conventions

- ESM throughout (`"type": "module"` in both packages).
- Backend routes are thin - validate, call service, persist, return JSON.
- LLM output is *always* validated and sanitized; never trust it raw.
- Frontend uses **Zustand selectors** (`useLayoutStore((s) => s.layout)`) to avoid re-renders.
- Light theme: indigo brand, amber for highlights, emerald/rose/violet/sky for op tags.
- Tailwind tokens: `surface-{0..4}`, `ink-{100..900}`, `brand-{50..900}`, `accent-{amber,emerald,rose,violet,sky}`.

## Things that have bitten us

- **Vite port**: if 5173 is busy, Vite jumps to 5174 - the backend CORS function allows any localhost port to handle this.
- **Old model ID**: do not use `claude-sonnet-4-20250514` (404). Use `claude-sonnet-4-6`.
- **Parallel `npm install` in the same dir**: races and corrupts `node_modules`. Always serial.
- **Orphaned Node procs**: closing a terminal without Ctrl+C leaves the port held. Use `netstat -ano | findstr :3001` then `taskkill /F /PID <pid>`.
- **CSS container queries**: text uses `cqw` so font scales with the rendered preview - the preview's outermost div sets `containerType: inline-size`.

## When making changes

- Frontend changes hot-reload via Vite. Save the file and watch the browser.
- Backend changes hot-reload via nodemon. Save the file and watch the terminal for the restart line.
- DB schema changes: edit `prisma/schema.prisma`, then `npm run db:migrate -- --name <change>`.
- Adding a route: create the router file in `src/routes/`, mount in `src/index.js`.
- Adding a Zustand store: create in `src/store/`, use selector pattern.
