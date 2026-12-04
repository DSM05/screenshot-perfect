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

## Application rules
- Keep profile data in public.profiles and privileges in public.user_roles; separate permissions prevent self-promotion.
- Use the authenticated layout for session checks and child beforeLoad for database-role routing; RLS and RPC checks independently protect data.
- Keep loan mutations in transactional PostgreSQL RPCs and request validation triggers; concurrency must not overbook copies or exceed user limits.
- Store book and loan identifiers as integer identities and format with six digits for display; account identifiers remain Auth UUIDs.
- Expose only account-read RPCs to signed-in users and boolean email-existence checks anonymously; never expose profile lists publicly.
- Student screens use authenticated route loaders and React Query with the browser client; existing RLS and transactional RPCs remain the authority for access and loan mutations.
- Read loan status from the existing security-invoker loan-details view; do not replace the view when building student screens.
- Keep catalog search, filters and pagination in the URL so navigation preserves results.
- Administration uses a protected parent layout and loader-backed React Query screens; RLS and administrator-checked RPCs authorize every mutation independently.
- Bibliographic edits never write inventory counters; transactional inventory RPCs preserve checked-out copies, and referenced books cannot be deleted because loan history must remain intact.
- Administrator email edits run in an authenticated server function to keep Auth and profile email aligned; never expose privileged clients to the browser.
- Keep cover storage private; BookCover obtains temporary signed image URLs for authenticated readers and falls back when an image fails.
