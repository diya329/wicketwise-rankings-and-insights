<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Leaderboard CSVs live in `src/data/` and are bundled via `?raw` imports, parsed once in `src/lib/datasets.ts`; why: SSR-safe, no network dependency, single source of truth.
- Ranks come from source `adjusted_score` order and are global (filters never re-rank); why: preserve the supplied rankings.
- Scoring weights and sample cap are parsed from the methodology CSV text, never hard-coded; why: no silent weight changes.
- Shortlist tiers are pure rule functions in `src/lib/shortlist.ts` with tests; why: recommendations must be transparent and reproducible.
- Heavy client deps (recharts, cmdk, radix) are listed in vite optimizeDeps.include; why: late dep discovery re-bundles React mid-session and crashes the preview with duplicate React.
