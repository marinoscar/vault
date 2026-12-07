---
'@marinoscar/vault-contract': patch
'@marinoscar/vault-db': patch
'@marinoscar/vault-api': patch
'@marinoscar/vault-web': patch
---

Widen the @marinoscar/platform-* peer range to next.45.

The supported range is now `>=0.1.0-next.36 <=0.1.0-next.45`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#254). `next.45` makes the deploy install the software update runner, runs the runner as the deployment owner and adds a host-wide deploy lock (CLI, contract and web only; no migration). Vault's own apps run on `next.45`.
