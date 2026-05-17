# Approach Notes

## LLM prompt architecture
The system prompt teaches the model the layout schema, semantic role detection (background / product / headline / badge / social proof), the coordinate math that keeps `x/y/width/height` in sync with `nx/ny/nw/nh`, and a transformation playbook for aspect ratio, move, resize, color, font, and hide operations. The full layout JSON is embedded at the bottom of the system prompt every turn so the model always sees current state.

## Safe JSON transformations
LLM output is parsed defensively:
1. Markdown fences and any prose are stripped.
2. The first `{` to last `}` is extracted before `JSON.parse`.
3. A structural `validateLayout` confirms `rootNodes`, the artboard type, child references, and numeric dimensions.
4. `sanitizeLayout` re-derives normalized coordinates from absolute ones (treating absolute as source of truth) and refreshes `fontSizeRatio` for text nodes — catching drift the LLM may introduce.

If any step fails the chat shows a friendly error and the canvas stays on the last valid version.

## Conversation context
The last 8 messages are sent with each request so the LLM can resolve "it", "the same one", and "a bit more" without losing thread. History is fetched from the DB rather than the client so it survives reloads.

## Versioning
Each successful turn writes a `LayoutSnapshot` with an auto-incremented `version`. The frontend keeps a parallel in-memory history so users can scrub back without an API call. Restoring an older version doesn't truncate history — new edits append.

## Trade-offs
- **LLM-driven JSON over rule-based helpers**: more flexible, riskier. The validator + sanitizer are the safety net. A future iteration could add tool-calling so the model returns structured ops (`{op: "move", id, dx, dy}`) the server applies, eliminating round-trip JSON drift entirely.
- **SQLite + Prisma**: zero-config for a prototype. Sessions and snapshots are durable but there's no auth/multi-user.
- **Container-query font scaling**: text is rendered at `fontSize / artboard.width` percent of canvas width using `cqw`, so font size scales with the preview area regardless of viewport. Avoids hard-coding pixel sizes.

## What I'd improve with more time
- Streaming responses for perceived speed (Anthropic SDK supports SSE).
- Drag-to-move in the wireframe with two-way binding back to the JSON.
- Undo/redo keyboard shortcuts (`Cmd+Z`).
- Real PNG export via headless canvas / `html-to-image`.
- A session sidebar to switch between past conversations.
- Optimistic UI: apply a local guess immediately, reconcile when the server responds.
