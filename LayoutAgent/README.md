# LayoutAI — Chat-Based Design Layout Agent

A web app where you chat with an AI to transform a design layout in real time. The AI rewrites the layout JSON; the wireframe preview updates live; every revision is saved as a new version.

## Features
- Chat interface with rolling conversation context (last 8 turns)
- Live wireframe preview (image / text / shape elements color-coded)
- Aspect-ratio conversion (1:1, 9:16, 16:9, 4:5)
- JSON viewer with syntax highlighting, copy, and export
- Version history — restore any previous state with one click
- Persistent sessions and snapshots in SQLite (Prisma)
- Click any element in the preview to open the node inspector

## Stack
- **Frontend**: React 19 + Vite 8 + Tailwind CSS 3 + Zustand
- **Backend**: Node.js + Express
- **Database**: SQLite via Prisma 5
- **AI**: Google Gemini (`gemini-2.5-flash` via Google AI Studio)

## Folder layout
```
LayoutAgent/
├── Backend/
│   ├── prisma/            # schema + migrations + dev.db
│   └── src/
│       ├── routes/        # /api/chat, /sessions, /snapshots
│       ├── services/      # Prisma client, Anthropic SDK
│       ├── prompts/       # system prompt builder
│       ├── utils/         # layout validator + sanitizer
│       └── middleware/    # error handler
└── Frontend/
    └── src/
        ├── components/    # WireframePreview, ChatWindow, JsonViewer, etc.
        ├── store/         # Zustand stores
        ├── hooks/         # useLayoutAgent
        ├── api/           # axios client
        └── data/          # initialLayout.json
```

## Setup

### 1) Backend
```bash
cd Backend
# add your key
# open .env and set GOOGLE_API_KEY=AIza...
npm run dev
```
Server starts on http://localhost:3001. Prisma migrations and the SQLite DB are already initialized.

### 2) Frontend (new terminal)
```bash
cd Frontend
npm run dev
```
Open http://localhost:5173.

## Example prompts
- "Convert this design to 9:16"
- "Move the headline to the top"
- "Make the discount badge bigger"
- "Change the headline color to orange"
- "Make the product image smaller"
- "Move the offer text to the bottom"
- "Make it italic" *(follow-up)*
- "Center the product"

## Endpoints
| Method | Path                                | Purpose                         |
|--------|-------------------------------------|---------------------------------|
| GET    | `/api/health`                       | Health check                    |
| POST   | `/api/chat`                         | Send a chat turn                |
| GET    | `/api/sessions`                     | List sessions                   |
| GET    | `/api/sessions/:id`                 | Get a session w/ messages       |
| POST   | `/api/sessions`                     | Create a session                |
| DELETE | `/api/sessions/:id`                 | Delete a session                |
| GET    | `/api/snapshots/:sessionId`         | List snapshots for a session    |
| GET    | `/api/snapshots/:sessionId/:id`     | Fetch a snapshot's full layout  |

## Troubleshooting
| Problem | Fix |
|---|---|
| `GOOGLE_API_KEY is not configured` | Set the key in `Backend/.env` and restart |
| Prisma errors | `cd Backend && npm run db:reset` then `npm run db:migrate` |
| `Cannot reach backend` toast | Make sure Backend is running on port 3001 |
| LLM returns invalid JSON | Validator catches it and returns the error in chat — try rephrasing |
