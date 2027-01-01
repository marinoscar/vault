---
'@marinoscar/vault-contract': patch
'@marinoscar/vault-db': patch
'@marinoscar/vault-api': patch
'@marinoscar/vault-web': patch
---

Widen the @marinoscar/platform-* peer range to next.48.

The supported range is now `>=0.1.0-next.36 <=0.1.0-next.48`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#259). `next.48` checks a release version as soon as it is given, in the deploy CLI and on the Software update page. No migration.
