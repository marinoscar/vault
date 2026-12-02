---
'@marinoscar/vault-contract': patch
'@marinoscar/vault-db': patch
'@marinoscar/vault-api': patch
'@marinoscar/vault-web': patch
---

Widen the @marinoscar/platform-* peer range to next.42 (personal access token delete, responsive tokens page).

The supported range is now `>=0.1.0-next.36 <=0.1.0-next.42`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#249). `next.41` carries no change of its own; `next.42` adds `DELETE /api/pat/:id/permanent` (delete a revoked or expired personal access token) and a tokens page with separate Revoke and Delete actions that renders cards on phones, with no migration. Vault's own apps run on `next.42`.
