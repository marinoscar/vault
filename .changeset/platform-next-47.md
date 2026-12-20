---
'@marinoscar/vault-contract': patch
'@marinoscar/vault-db': patch
'@marinoscar/vault-api': patch
'@marinoscar/vault-web': patch
---

Widen the @marinoscar/platform-* peer range to next.47.

The supported range is now `>=0.1.0-next.36 <=0.1.0-next.47`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#257). `next.46` lets `deploy install` recover from a host-port clash; `next.47` adds an opt-in WebAssembly switch to the default Content Security Policy. No migration. Vault's own apps run on `next.47` and mount the software-update slice.
