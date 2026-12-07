---
'@marinoscar/vault-contract': patch
'@marinoscar/vault-db': patch
'@marinoscar/vault-api': patch
'@marinoscar/vault-web': patch
---

Widen the @marinoscar/platform-* peer range to next.44.

The supported range is now `>=0.1.0-next.36 <=0.1.0-next.44`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#251). `next.43` adds the platform's optional software-update slice (a platform migration, the `software_update:read` and `software_update:write` permissions, the update runner secret and the update spool mount), which Vault does not mount; `next.44` is a web patch. Vault's own apps run on `next.44`.
