<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- All app data goes through `src/lib/store.ts` (repo list/add/update/remove); swap its internals for the database later so pages stay unchanged.
- List/form pages are built from the shared `CrudPage` config component for consistency.
- Roles (administrador/safety/supervisor) live only in `public.user_roles`, checked via `has_role`/`can_manage` in RLS; never store roles on profiles (prevents privilege escalation).
- Initial administrator signup uses a private setup code and server-configured email, a service-role-only atomic reservation, and an Auth trigger reading app_metadata; public signup cannot claim privileges.
- Ordinary email signup retains hosted confirmation settings; the authorized initial setup alone creates a confirmed account without changing global security settings.
- User management is Administrator-only: the route and navigation consult a bearer-authenticated server role query, and RLS remains authoritative for every write.
- User role changes use an atomic database function that validates Administrator access and replaces prior roles; email credentials are not modified through profile editing.
- Administrator accounts require TOTP 2FA: the _authenticated gate redirects admins below aal2 to /dois-fatores, and RLS restrictive policies require aal2 for admin writes; sensitive actions (deletes, user role changes) require a fresh TOTP check enforced in the database via `recent_mfa()`.
- 2FA recovery codes are stored only as per-user SHA-256 hashes in a service-role-only table; redeeming one removes the user's TOTP factors so they must re-enroll.
- The public dashboard reads only projected external alert columns through the store data boundary; the existing Cloud client, protected routes and MFA remain unchanged to isolate read-only external data from account administration.
- External dashboard reads use paginated fetches and a scoped browser Realtime subscription with periodic reconciliation; never copy Cloud auth tokens to the external project.
- Camera evidence uses a shared HTTP(S)-validated image viewer and external alert query in Dashboard and occurrence history; internal occurrence CRUD stays separate because those rows have no external alert relationship.
