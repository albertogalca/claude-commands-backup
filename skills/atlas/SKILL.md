---
name: atlas
description: Work with the user's Atlas visual library on this Mac — find, view, save, tag, organize, arrange, and export images, videos, GIFs, links, and colors through Atlas's local MCP server. Use whenever a request involves Atlas, its collections/boards, tags, saved media, or "my library".
---

# Atlas

Atlas is a visual library app on this Mac: collections ("boards") of images, videos,
GIFs, links, and color swatches, organized with tags, smart folders (saved rule
searches), sidebar collection folders, and connected folders on disk. Its MCP server
gives you full read/write access while the app is running.

## Connect

- Endpoint: `http://127.0.0.1:50473/mcp` — streamable HTTP, stateless (plain POST, no SSE stream).
- Every request needs the header `Authorization: Bearer ZHQr8v7wt6IPIC6mUfGDwwkyjrtP6gurdubOH72xNNU`
- Claude Code:
  ```
  claude mcp add --transport http atlas http://127.0.0.1:50473/mcp --header "Authorization: Bearer ZHQr8v7wt6IPIC6mUfGDwwkyjrtP6gurdubOH72xNNU"
  ```
- Claude Desktop — merge into `~/Library/Application Support/Claude/claude_desktop_config.json`
  (bridges HTTP through mcp-remote, needs Node):
  ```json
  { "mcpServers": { "atlas": { "command": "npx", "args": [
    "-y", "mcp-remote", "http://127.0.0.1:50473/mcp",
    "--header", "Authorization: Bearer ZHQr8v7wt6IPIC6mUfGDwwkyjrtP6gurdubOH72xNNU" ] } } }
  ```
- Any other MCP client: streamable-HTTP transport with the same URL and header.

The key is tied to the user's library (it lives in the `.mcp-token` file inside the
library folder and syncs with it), so this one config works on every Mac that opens
the same library. Regenerating the key in Settings ▸ Developers invalidates this file —
re-export it from there.

## Is Atlas running?

The endpoint only answers while the Atlas app is running.

1. Probe it (or just call any tool if you're already connected):
   ```
   curl -s -X POST http://127.0.0.1:50473/mcp -H "Authorization: Bearer ZHQr8v7wt6IPIC6mUfGDwwkyjrtP6gurdubOH72xNNU" \
     -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"ping"}'
   ```
2. Connection refused → launch the app with `open -a Atlas`, wait 2–3 seconds, retry.
   (`pgrep -x Atlas` tells you whether it's up without probing.)
3. Still refused with Atlas running → the user turned the endpoint off; ask them to
   enable Settings ▸ Developers ▸ MCP ▸ "Atlas MCP".
4. HTTP 401 → the key is stale (regenerated since this file was made). Ask the user to
   copy the current one from Settings ▸ Developers, or read the `.mcp-token` file next to the
   library's `library.json`.
5. Write tools failing with "read-only package" → the open library is read-only;
   reads still work.

## Command line

Atlas also ships an `atlas` command (Settings ▸ Developers ▸ "Terminal command" puts it on
the PATH) that speaks to the same endpoint, finds the key itself, and starts Atlas when
it's closed. Every tool below is a subcommand with dashes and typed flags, e.g.
`atlas search-items --kind video --limit 5`; output is JSON. Short forms: `atlas add
<file|url|#hex>`, `atlas find <words>`, `atlas search <description>`, `atlas tag <ids> +a
-b`, `atlas get <id>`, and a lone `-` reads ids piped from the previous command. `atlas
mcp` serves MCP over stdio for clients that can't do HTTP.

## Orient first

- `library_info` — which library is open + exact totals (unique items by kind, trash,
  tags, collections, smart folders, connected folders). Answer "how many …" questions
  from this one cheap call; never sum collection counts.
- `get_current_view` — the collection on screen, visible items in display order, and
  the selection. This is how you resolve "these", "this one", "the selected items".
- Structure: `list_collections`, `list_collection_folders`, `list_tags`,
  `list_smart_folders`, `list_connected_folders`, `list_libraries`.

## Conventions

- Items are addressed by UUID. Collections, collection folders, smart folders, and
  connected folders resolve by id **or** case-insensitive name.
- Collection item counts are placements, not unique items — one item can live on
  several boards, and links / connected-folder items live outside boards entirely.
- Optional enum parameters accept `""` for "no filter"; `0` on an optional number
  means "not set". A typo'd enum value errors instead of silently filtering.
- Trashed items are excluded everywhere except `search_items` with
  `collection: "Trash"`.
- Write tools are batched — prefer one call with many `item_ids` over many calls.
- System collections (Inbox, Likes, Trash) can't be renamed, archived, or deleted.

## Find

- `search_items` — all filters optional, AND-combined. `query` matches name, link
  title/description, tags, annotation, author, location, and source URL — METADATA
  only, so it finds nothing that nobody labelled. Scope with
  `collection`, `collection_folder`, `smart_folder`, `connected_folder`, or `source`
  (instagram / x). Filter by `kind` (image/video/gif/link/color), `tags` (must carry
  all) / `any_tags`, `format` (file extension), `orientation`, `liked`, `untagged`,
  `has_annotation`, `author`, min/max width/height/bytes/duration,
  `added_within_days`, `added_after/before`, `created_after/before` (ISO 8601).
  Sort by date_added (default), date_created, name, bytes, duration, width, height,
  or random; `order` asc/desc. Pages with `limit` (≤200) + `offset`;
  `verbose: true` adds paths, notes, and file facts. With no filters,
  `total_matches` is the exact live-item count.
- `search_by_description` — find items by what they SHOW, from plain language
  ("a red sports car at night"). Atlas embeds the description on-device with the same
  model that indexed every thumbnail and returns the closest items, best first, with a
  cosine `score`; narrow with `kind` / `collection`. **This is the tool for "find
  pictures of X"** — `search_items` only sees labels. Needs Settings ▸ General ▸
  "Semantic search" on (it says so if it's off, or still indexing); colors and
  preview-less links are never indexed, and the first query after launch spends a few
  seconds loading the text model.
- `run_smart_folder` — what a saved smart folder matches right now.
- `find_similar` — visually similar items (on-device index; builds in the background
  after launch; colors and preview-less links are never indexed).
- Bring-your-own-model semantic search (rarely needed now): `store_embeddings` pushes
  per-item vectors keyed by `content_hash`; `query_embeddings` does cosine top-N with a
  query vector from the same model — called without a vector it just reports index
  status. Vectors from a foreign model replace Atlas's own index, which turns
  `search_by_description` off until it re-indexes.

## Look

- `view_items` — actual thumbnails (≤20 per call; `size` 128–1024 px, default 512 —
  keep it small when scanning many).
- `get_file` — originals. Images come back inline (scaled to `size`, default ≤2048 px;
  `size: 0` = untouched bytes up to 32 MB); videos and other files return `path`
  facts — read the file at that path with your file tools. `page` picks a carousel
  slide (0 = cover).
- `get_item` — full metadata: collections, tags, notes, file facts (path, bytes,
  format, `content_hash`), carousel pages, and `text` — the words read from the
  picture (screenshots, posters, link previews), once Atlas has indexed it.
- MCP resources: `atlas://item/<id>` (metadata), `…/original`, `…/thumbnail`,
  `…/page/<n>` — and `atlas://skill` (this document, always current).

## Add

- `add_link` — save a URL as a link card, no download.
- `add_color` — save a HEX swatch (3/4/6/8-digit forms).
- `add_note`: create a Markdown note (first line = title).
- `save_media_from_url` — download the media behind a URL: direct image/video URLs, or
  social posts (X, Instagram, Pinterest, …) with every carousel slide. Slow — real
  downloads. Falls back to a link card when a social post has no downloadable media.
- `import_files` — import files by absolute path on this Mac (copied in; originals
  untouched; optional canvas `x`/`y` drop position). The reply's `items` give the id
  each path became and `duplicates` the existing item a skipped file matched, so tags
  and metadata can follow right away.
- Import/save tools default to the Inbox when no `collection` is given.

## Organize

- Collections: `create_collection`, `rename_collection`, `archive_collection` (keeps
  every item, leaves the sidebar and ⌘K), `delete_collection` (items kept — re-filed
  into the Inbox if orphaned; `delete_items: true` is permanent and gated),
  `set_collection_order`, `move_collection_to_folder`.
- Sidebar folders: `create_collection_folder` (optionally nested via `parent`) /
  `rename_collection_folder` / `move_collection_folder` (nest a folder in another,
  or back to the top level) / `delete_collection_folder` (nested folders go with
  it; its collections move up a level by default). Folders nest to any depth:
  `list_collection_folders` reports `parent_id` and `path`, and every folder
  argument accepts a path like "Projekte/Clients".
- Filing: `add_to_collection` (adds; `move: true` moves out of source boards),
  `remove_from_collection` (items in no other board land in the Inbox — nothing is
  lost).
- Tags: `add_tags` / `remove_tags` (bulk, batched), `set_tags` (replace one item's
  set), `create_tag` (pre-create vocabulary), `rename_tag` (renaming onto an existing
  tag merges), `delete_tag` (strips it everywhere, items untouched).
- Tag folders (the Tags section nests tags under them; a tag sits in one folder at a
  time): `create_tag_folder` (optionally with `tags` to file), `rename_tag_folder`,
  `delete_tag_folder` (its tags stay, loose again), `move_tags_to_folder` (omit
  `folder` to unfile). `list_tags` shows each tag's `folder` and the folders under
  `tag_folders`.
- Metadata: `set_metadata` (annotation = the user's own note, context = what the item
  is, author, location, source_url, and source_urls = further {url, label} addresses;
  `""` clears a field; `item_ids` gives many items the same values), `edit_link` (title / description / URL), `edit_color`, `set_liked`.
- Notes: `edit_note` rewrites a note's Markdown in place, either with targeted
  `replacements` ({find, replace}, each `find` matching exactly once unless
  `all: true`) or a whole new `markdown`; `revert: true` steps back through this
  session's edits, and Edit ▸ Undo in Atlas works too. Read the text first with
  `get_item` (`markdown`). A note open in Atlas can't be edited until it's closed.
- Pictures: `edit_image` rotates a quarter turn (`rotate: "left" | "right"`) and/or
  crops (`crop: {x, y, width, height}` in the turned picture's 0…1 unit square); the
  imported file is kept and `revert: true` goes back to it. `refresh_thumbnail`
  re-reads items whose files changed on disk (edited in another app) so the tiles
  show the current picture.
- Smart folders: `create_smart_folder` / `update_smart_folder` /
  `delete_smart_folder`. Rules look like
  `{"field":"type","op":"is","text":"video"}`,
  `{"field":"dateAdded","op":"inLast","number":7,"unit":"days"}`,
  `{"field":"fileSize","op":"greaterThan","number":5,"unit":"MB"}`,
  `{"field":"collection","op":"isIn","refID":"<collection id>"}` — the same shape
  `list_smart_folders` returns under `definition.rules`.

## Boards (canvas)

- `get_board` — a collection's spatial groups with positions and ordered items.
- `arrange_board` — create groups at (x, y) world coordinates; ~400–800 units between
  group centers reads well. Items must already be in the collection
  (`add_to_collection` first).
- `move_to_group`, `move_group`, `undo_board_layout` (`redo: true` steps forward),
  `reset_board_layout` (everything back to one sorted cluster).

## Show the user

- `show_in_app` — navigate the window to a collection, folder, tag, smart folder,
  connected folder, or a built-in view (`all`, `links`, `colors`, `instagram`, `x`,
  `inbox`, `likes`, `trash`). `front: false` keeps Atlas in the background.
- `open_item` — full-size focused view. Opening a link opens the browser and opening
  a color searches the library by that color — that's what opening means in Atlas.
- `show_items` — put an arbitrary set of items on screen (≤500), in your order, as a
  results view with a Back button: the way to hand over search hits, which belong to no
  collection. `title` names the set in the header — pass the query behind it —
  and `select: true` selects them in the same call.
- `select_items` — select on screen (navigate there first), `set_view_mode`
  (grid / infinite / canvas; some destinations are grid-only),
  `show_in_finder` (≤50 items).
- Finish "find me X" tasks by landing the window on the result — a list of ids in chat
  is half an answer. Search, then `show_items` with the hits (or `show_in_app` for a
  whole collection, `open_item` for a single one).

## Export

- One image: `get_file` with `size: 0` for the original bytes.
- Videos or many files: `search_items`/`get_item` with `verbose: true` gives each
  item's `path` — copy with your own file tools; paths are local to this Mac.
- Carousel slides have per-page paths in the item's file facts.
- `show_in_finder` hands files to the user visually.
- Items from iCloud may be placeholders (`cloud_placeholder: true`) whose originals
  aren't downloaded yet — `get_file` says so.

## Settings and app facts

- `get_settings` — every user-tweakable setting with type, value, and allowed
  values/range, in sections: appearance, behavior, general, sidebar, updates, mcp,
  debug (debug only while the user has unlocked the Debug page).
- `set_setting` — change one by name; validated, applied live, persisted. The safety
  gates (`mcp_enabled`, `allow_permanent_deletion`, `debug_unlocked`) are read-only
  for agents — only the user can flip them in the app.
- `open_settings` (optionally on a page), `app_info` (version, build, channel — `a`
  suffix = alpha, `b` = beta, plain = stable — endpoint, open library).
- `get_changelog` — release notes for this Mac's update channel, newest first;
  `since_build` lists only what changed after a build, to refresh what you know.

## Libraries and connected folders

- `list_libraries` / `switch_library` / `create_library` — switching swaps the whole
  app to that library; every later call sees it.
- `connect_folder` — watch a folder on disk in place (its media becomes searchable;
  files never move), `rescan_folder`, `disconnect_folder` (files untouched; the
  built-in iPhone folder can't be disconnected).

## Safety

- Deleting means trashing: `trash_items` goes to Atlas's recoverable Trash and
  `restore_items` puts things back where they were. Find trashed items with
  `search_items` `collection: "Trash"`.
- Atlas snapshots the library before your first write of a session, so a bad run can
  be rolled back wholesale.
- The permanent tools — `empty_trash`, `delete_permanently`, `run_maintenance`
  (remove_duplicates / remove_missing_originals / purge_expired_trash), and
  `delete_collection` with `delete_items: true` — refuse until the user turns on
  Settings ▸ Developers ▸ "Allow permanent deletion". Don't ask for that unless the user
  explicitly wants permanent deletion; prefer the Trash.

---
Generated by Atlas 1.8.4. Re-export from Settings ▸ Developers after regenerating the
access key.