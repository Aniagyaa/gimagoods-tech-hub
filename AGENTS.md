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

- Keep administrator identities, roles, permission grants, and overrides separate from customer profiles because this prevents privilege escalation and supports centralized authorization.
- Treat current product, order, payment, finance, and inventory analytics as unavailable unless backed by connected business records because fabricated dashboard figures are prohibited.
- Validate password rotation and operational access in server functions, using shared tested guards, because client redirects alone cannot enforce first-login security.
- Customer registration and identity login use fresh publishable auth clients in server functions; username-to-email resolution is private, throttled and server-only, and sessions require an active CUSTOMER profile with no administrator role.
- Customer signup creates a profile and fixed CUSTOMER membership atomically in an Auth trigger; the registration marker never grants privileges, legacy administrator signup is skipped, and only editable display fields receive customer UPDATE grants.
- Keep shared business contact values and validation in one module; contact writes use a validated public server function plus field-validating INSERT policies and field-only grants, and administrator reads require operational readiness plus customers.view, so direct writes cannot bypass validation or forge message identifiers and dates, and visitors cannot read submissions.
- Use the light semantic theme globally and a scoped dark-band palette on deliberate dark brand sections, so storefront and administrator pages retain readable contrast.

- Share customer form layout through AuthForm; public recovery routes use the shared verified PASSWORD_RECOVERY event after Auth consumes the URL fragment, so reset cannot bypass password proof or administrator authorization.
- Keep image buckets private and deliver approved storefront images through short-lived, policy-scoped links; private profile photos use owner-folder paths, and store-image writes require ready administrators with publishing permissions, because workspace public-bucket restrictions and customer privacy must hold at the storage boundary.
- Keep customer and administrator profile-image references in their separate identity tables and share storage validation/services, because profile photos must not merge authorization domains.
- Resolve administrator roles through the shared strict role guard, because missing or CUSTOMER-only memberships must never default to ADMIN.
