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
