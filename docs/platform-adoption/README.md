# Platform adoption

Vault is migrating from the very old copy of EnterpriseAppBase (EAB) it forked from onto the published `@marinoscar/platform-*` packages (pinned `0.1.0-next.48`), the same way `kvox` was. The program is epic [#54](https://github.com/marinoscar/vault/issues/54); this documentation epic is E0 ([#55](https://github.com/marinoscar/vault/issues/55)). As of E2.1 and E2.2 Vault consumes `@marinoscar/platform-db` (composed Prisma schema, the platform migration history, `platform.lock`); the other slices were adopted by E3 onwards.

## Program status

**E0 to E12 are done** (E11.3, [#101](https://github.com/marinoscar/vault/issues/101), is the close-out: the final drift report, the full conformance run and this documentation). What is left is the [open follow-ups](local-exceptions.md#status-at-close-out-e113-101) (five temporary items) and the [permanent divergences](local-exceptions.md#permanent-divergences). Final drift: [drift-final.md](drift-final.md) (models 15 of 46 to 46 of 46, migrations 2 to 40 of 40 shared, `infra` 3% to 84% identical).

| File | What it is |
|---|---|
| [module-classification.md](module-classification.md) | Hand-written. Every API module, web area, CLI, Prisma model, migration and infra file classified as noise, backport, domain or vault-divergence, with the target slice and the epic that deals with it |
| [local-exceptions.md](local-exceptions.md) | Every place Vault deviates from the platform on purpose, and the epic that removes it (or why it is permanent). An exception without a row is a bug |
| [schema-delta.md](schema-delta.md) | What platform migrations 0003 to 0040 add to the Vault database (E2.1 and E2.2) |
| [../runbooks/database-baseline.md](../runbooks/database-baseline.md) | The one-time baseline of a live database onto the platform history: rehearsal, production window, rollback |
| [drift-baseline.md](drift-baseline.md) | The raw generated drift report at the start of the program. Frozen; never edited |
| [drift-final.md](drift-final.md) | The drift report re-run at close-out (E11.3), with baseline-versus-final numbers and every remaining difference classified. Frozen |

## Baseline

| Field | Value |
|---|---|
| EAB commit | `59e377cbebb60e711fe4d7b0d818715f23af8a59` |
| Vault commit | `1b2074d` (`1b2074ddce5215ad15a05ffc7ac5071505ea7dfc`) |
| Date | 2026-11-02 |
| Platform packages | `0.1.0-next.21` at the baseline; `0.1.0-next.37` since [#173](https://github.com/marinoscar/vault/issues/173), `0.1.0-next.39` since [#193](https://github.com/marinoscar/vault/issues/193), `0.1.0-next.40` since [#239](https://github.com/marinoscar/vault/issues/239), `0.1.0-next.42` since [#249](https://github.com/marinoscar/vault/issues/249), `0.1.0-next.44` since [#251](https://github.com/marinoscar/vault/issues/251), `0.1.0-next.45` since [#254](https://github.com/marinoscar/vault/issues/254), `0.1.0-next.47` since [#257](https://github.com/marinoscar/vault/issues/257), `0.1.0-next.48` since [#259](https://github.com/marinoscar/vault/issues/259) (see below) |

## Platform upgrades

| Date | Issue | Change |
|---|---|---|
| 2026-11-18 | [#173](https://github.com/marinoscar/vault/issues/173) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.21` to `0.1.0-next.37`. Three platform migrations installed as byte copies (0041 to 0043: `20261118160821_notifications_state_counted`, `20261118160822_add_storage_migrations`, `20261118160823_add_oauth_server`); `platform.lock` and `npm run db:check` now cover 43 platform migrations. `infra/` regenerated with `npm run platform:infra:sync` (new `infra/nginx/platform/oauth-server.conf`, not yet included by Vault). The platform OAuth 2.1 server ships in the packages but was not mounted until [#174](https://github.com/marinoscar/vault/issues/174) (next row). New routes `POST /api/notifications/:id/dismiss`, `POST /api/notifications/dismiss-all` and the multipart storage upload routes are covered by the RBAC matrix. The baseline and final drift reports stay at `next.21`. |
| 2026-11-18 | [#174](https://github.com/marinoscar/vault/issues/174) | The platform **OAuth server sub-slice is adopted** (E14.2): `IdentityModule.forRoot({ oauthServer: {} })`, off by default, nginx include `infra/nginx/app.d/locations/oauth-server.conf`, CORS via `OAUTH_PUBLIC_CORS_PATHS`, the consent, error, Connected apps and OAuth clients pages. Vault adds the `vault:items_*` scopes, the `secrets:fill` permission and the `agent` resource (`/api/agent/v1`, `whoami` only). See [SECURITY-ARCHITECTURE.md §16](../SECURITY-ARCHITECTURE.md#16-oauth-server-agent-access). |
| 2026-11-19 | [#193](https://github.com/marinoscar/vault/issues/193) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.37` to `0.1.0-next.39` (no `next.38` of any platform package was published to the `next` tag; `next.39` carries its changes). No new platform migration (`npm run db:sync`: up to date; `platform.lock` keeps `platformVersion` `0.1.0-next.37`, the version of the last install); `infra/` regenerated (header lines only). `next.39` adds the admin view of an OAuth client's connections (`GET`/`DELETE /api/admin/oauth/grants`, already in the RBAC matrix) and `OAuthServerApi.listAdminGrants`/`revokeAdminGrant`, which Vault gets through `createOAuthServerApi`. No shim. The Vault packages now declare a tested platform range, `>=0.1.0-next.36 <=0.1.0-next.39`, instead of one version: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2026-11-23 | [#239](https://github.com/marinoscar/vault/issues/239) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.39` to `0.1.0-next.40`. No platform migration and no `infra/` change. `next.40` adds an availability predicate on registered OAuth scopes (`OAuthScopeDefinition.available`), which is additive; Vault adopts nothing new from it. The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.40`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2026-12-02 | [#249](https://github.com/marinoscar/vault/issues/249) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.40` to `0.1.0-next.42` (`next.41` carries no change of its own). No platform migration (`npm run db:sync`: up to date). `next.42` adds `DELETE /api/pat/:id/permanent` (deletes a revoked or expired personal access token, 409 for an active one, audited `pat:deleted`) and the packaged tokens page's separate Revoke and Delete actions, rendered as cards on phones by the identity table Vault already hands the slice (`apps/web/src/identity/LazyIdentityDataTable.tsx`); Vault renders the packaged `UserTokensPage`, so it adopts both with no app code. The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.42`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2027-01-01 | [#259](https://github.com/marinoscar/vault/issues/259) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.47` to `0.1.0-next.48`. No platform migration; `infra/` regenerated (header lines only). `next.48` checks a release version as soon as it is given: the CLI's terminal screens and the Software update page refuse a wrong one and offer the right one, and `--app-version` is judged in `preflight` on update and right after `checkout` on install. A version must be above both the one in the code to deploy and the one the server runs; only `MAJOR.MINOR.PATCH` is accepted. An automatic bump is minor when a commit since the last deploy is a Conventional Commits `feat`, else patch, never major. Vault needs no app code for it: [Updating from the admin UI](../../apps/cli/README.md#updating-from-the-admin-ui). The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.48`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2026-12-20 | [#257](https://github.com/marinoscar/vault/issues/257) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.45` to `0.1.0-next.47`. No platform migration (`npm run db:sync`: up to date). `infra/` regenerated: the header lines, and `next.47`'s opt-in WebAssembly switch for the Content Security Policy (`infra/nginx/app.d/csp/wasm-unsafe-eval.conf.example`, inert; Vault does not opt in, so the header is unchanged). `next.46` lets `deploy install` recover from a host-port clash. Vault now mounts the software-update slice (`apps/api/src/platform/software-update/`, Administration → Software update), so the table, the permissions and the spool mount added by `next.43` and `next.44` are live: [Updating from the admin UI](../../apps/cli/README.md#updating-from-the-admin-ui). The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.47`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2026-12-07 | [#254](https://github.com/marinoscar/vault/issues/254) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.44` to `0.1.0-next.45`. No platform migration; `infra/` regenerated (header lines only). `next.45` changes only the platform CLI, contract and web: the deploy installs the software update runner (new built-in step `update-runner`), the runner runs as the deployment owner, the install command survives sudo's `secure_path`, and `deploy install`, `update` and `uninstall` take a host-wide deploy lock (`--no-host-lock`, `--lock-timeout`). Vault does not mount the software-update slice. Its `.env` still carries `UPDATE_RUNNER_SECRET` (since `next.43`), so a VPS deploy installs the runner too; it stays idle, because Vault's API never writes an update request (pass `--skip-update-runner` to leave it out). The lock serialises Vault's deploys with those of other apps on the same host. The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.45`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |
| 2026-12-07 | [#251](https://github.com/marinoscar/vault/issues/251) | Every `@marinoscar/platform-*` package moved from `0.1.0-next.42` to `0.1.0-next.44` (no `next.43` was published as a separate step; `next.44` carries its changes). One platform migration, `0044_add_software_update_runs`, installed by `npm run db:sync` as `apps/api/prisma/migrations/20261207043119_add_software_update_runs`: the `software_update_runs` table of the platform's optional software-update slice, with its raw-SQL partial unique index. `infra/` regenerated: the header lines, plus `UPDATE_RUNNER_SECRET` in `.env.example` and, on the VPS overlay (`vps.compose.yml`), the `update-spool` mount and the `UPDATE_SPOOL_DIR` and `UPDATE_RUNNER_SECRET` variables the slice's host runner uses. `next.43` adds the optional `software-update` slice (update the deployed app from the admin UI or the API through a host runner, `<cli> deploy runner`), the `software_update:read` and `software_update:write` permissions (Admin only; Vault's seed composes its catalog from `platformPermissionCatalog`, so the rows are seeded) and the `deploy runner` CLI commands. Vault does not mount the slice (adopting it is a separate feature), so the table, the permissions and the mount are inert. `next.44` is a patch to that slice's web progress log. The Vault packages' supported platform range widened to `>=0.1.0-next.36 <=0.1.0-next.44`: [PACKAGES.md, Platform compatibility](../PACKAGES.md#platform-compatibility). |

## Regenerating the drift report

Run EAB's script from an EAB checkout, never from inside either repository's tree being compared, and write to a scratch directory:

```bash
cd <EAB>   # at the baseline commit for a like-for-like comparison
node scripts/platform-drift.mjs --app ../vault \
  --app-product-name Vault --app-repo-slug marinoscar/vault --app-cli-name vault \
  --format md --out <dir>   # --app-repo-slug must be owner/name
```

The report is generated data. A later run goes to a new file (`drift-final.md` is the E11.3 one), never over an existing report. Replace local absolute paths with `EnterpriseAppBase` and `vault` if you commit one. Note the apps view compares file by file: once both sides hold only bindings, "modified" measures Vault's own options, not owned code. For API modules read the classification table, which names the packaged slice.

## Categories

- **noise**: differs only in comments, whitespace, identity or is covered by a package with no behaviour loss. The package replaces it; delete on adoption.
- **backport**: Vault changed a base module in a way the platform lacks. Re-express it as a workaround on top of the package (side table, registry entry, override) and, where it is a real gap, file a seam request on EAB.
- **domain**: Vault product code (secrets, secret types, versions, attachments, card extraction, media, backups content). Stays in `apps/` and is packaged as `@marinoscar/vault-*` in E12.
- **vault-divergence**: Vault solves the same problem differently and keeps its design. The row says whether it converges and when, or that it is permanent.

## Epic order (program #54)

Epics run in this order; each builds on the previous.

| Epic | Status | Scope |
|---|---|---|
| E0 | Done (#55, #106) | Docs and AI-assistant foundation (this folder, `AGENTS.md`, agents, skills, templates, `docs/specs/ux-refresh.md`) |
| E1 | Done (#107 to #112) | Toolchain: Node 24, Prisma 7, React 19 + MUI 9, zod, `packages/shared/identity.json`, rename codemod |
| E2 | Done (#111, #113) | Database baseline: fragments, `platform db baseline` on live data (rehearsed on a restored copy), app DB role `NOSUPERUSER NOBYPASSRLS`, `platform.lock` |
| E3 | Done (#114, #121, #127) | Host and identity slices (auth, users, allowlist, PAT, device auth, health, request ids) |
| E4 | Done (#116, #124) | Settings and credentials slices (system/user settings registries, encrypted credential store for runtime keys) |
| E5 | Done (#126, #129) | Jobs and nodes: backups become job types `vault.backup.run` and `vault.user_backup.run` |
| E6 | Done (#133, #141) | Storage slice (providers, objects API, post-upload processors) |
| E7 | Done (#128, #131, #134) | Email and notifications |
| E8 | Done (#136) | AI: card extraction via `AiService.forUser` feature `card-extract` |
| E9 | Done (#138, #139, #142) | db-backup, telemetry (Uptrace to GreptimeDB), exports, user-data, onboarding |
| E10 | Done (#115 to #143) | UI/UX refresh: platform shell, destinations Home/Secrets/Cards/Media + pinned Settings/Console, settings hub, datatable secrets list, home dashboard ([spec](../specs/ux-refresh.md)) |
| E11 | Done (#122, #123; close-out #101) | CLI on `createCli` (`vault` binary), `platform:infra:sync`, conformance suites |
| E12 | Done (#147 to #150) | `@marinoscar/vault-*` domain packages (packages first) |

Decisions (all held): production data is migrated **in place**; `VAULT_ENCRYPTION_KEY` stays an app-owned key for secret ciphertext; domain code stays in `apps/` until E12; the brand keeps the `media/` logo with new deep-teal/slate and amber tokens.

## Working rules during the migration

- A platform gap is a seam request on marinoscar/EnterpriseAppBase (`seam_request.yml`), not a local copy. Record any stop-gap in [local-exceptions.md](local-exceptions.md); the PR that removes it deletes the row.
- A shim in code carries the comment `// PLATFORM-ADOPTION-SHIM(<epic or issue>)`.
- Each epic's PR updates [module-classification.md](module-classification.md) status notes, `docs/ARCHITECTURE.md`, and the assistant files it makes stale.
