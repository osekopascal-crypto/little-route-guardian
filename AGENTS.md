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

- Live map route lines come from OSRM road geometry (src/lib/road-route.ts), cached per device with straight-line fallback — keeps routes on real roads without a paid key.
- Authentication roles are authoritative in `public.user_roles`; `profiles.role` remains deprecated compatibility data, and privileged invitations run only in authenticated server functions.
- Keep visitor consent centralized in `src/lib/consent.ts` and mount its controls from the root layout so choices apply site-wide.
