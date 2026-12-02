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

## Application structure

- Use TanStack leaf routes for the landing, auth, profile, dashboard and detail pages; shared presentation lives in reusable components to keep navigation consistent.
- Keep profile reads and writes behind authenticated server functions, derive the owner from validated session context, and validate inputs with the shared schema to prevent cross-user access.
- Keep internship ranking deterministic in the shared matching module and AI explanations in a server-only Responses helper so scores remain transparent and secrets never enter the browser.
- Sample listings stay labeled as demonstrations; applications to them are stored only in the student tracker (owner-scoped RLS) and never sent anywhere, so fictional opportunities cannot mislead students.
- Store only theme preference locally; student profiles persist in Cloud to support cross-device access.
- Gate all visitor and student internship reads with the publication flag in database policies; new listings default private so future drafts cannot leak through lists, details, or AI lookups.

- The n8n chat widget mounts once from __root via a client-only dynamic import with streaming on, because the n8n workflow streams replies and the library touches the browser.
