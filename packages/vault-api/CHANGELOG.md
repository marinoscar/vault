# @marinoscar/vault-api

## 0.1.0-next.11

### Patch Changes

- f17578a: Widen the @marinoscar/platform-\* peer range to next.47.

  The supported range is now `>=0.1.0-next.36 <=0.1.0-next.47`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#257). `next.46` lets `deploy install` recover from a host-port clash; `next.47` adds an opt-in WebAssembly switch to the default Content Security Policy. No migration. Vault's own apps run on `next.47` and mount the software-update slice.

- c730822: Widen the @marinoscar/platform-\* peer range to next.48.

  The supported range is now `>=0.1.0-next.36 <=0.1.0-next.48`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#259). `next.48` checks a release version as soon as it is given, in the deploy CLI and on the Software update page. No migration.

## 0.1.0-next.10

### Patch Changes

- 2b63dd9: Widen the @marinoscar/platform-\* peer range to next.45.

  The supported range is now `>=0.1.0-next.36 <=0.1.0-next.45`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#254). `next.45` makes the deploy install the software update runner, runs the runner as the deployment owner and adds a host-wide deploy lock (CLI, contract and web only; no migration). Vault's own apps run on `next.45`.

## 0.1.0-next.9

### Patch Changes

- bcaad68: Widen the @marinoscar/platform-\* peer range to next.44.

  The supported range is now `>=0.1.0-next.36 <=0.1.0-next.44`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#251). `next.43` adds the platform's optional software-update slice (a platform migration, the `software_update:read` and `software_update:write` permissions, the update runner secret and the update spool mount), which Vault does not mount; `next.44` is a web patch. Vault's own apps run on `next.44`.

## 0.1.0-next.8

### Minor Changes

- 7e0f39e: Add the credential broker slice (issue #246, ADR-0006): `ALL /api/broker/v1/:secretId/:upstreamHost/*` forwards a request with a stored key added server-side (HTTPS only, exact allowed origins, every resolved address checked, connection pinned, no redirects, size and time caps, no-echo scan), `POST/GET/DELETE /api/broker/tokens` and `POST /api/broker/tokens/:id/revoke` manage `vbk_` tokens, and `PATCH /api/secrets/:id/broker-access` is the owner's opt-in. A host calls `installBrokerRawBody(fastify)` once before the application initialises. Audited as `broker.forward`; Agent activity shows `broker_forward`.

### Patch Changes

- 354c3e3: Widen the @marinoscar/platform-\* peer range to next.42 (personal access token delete, responsive tokens page).

  The supported range is now `>=0.1.0-next.36 <=0.1.0-next.42`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#249). `next.41` carries no change of its own; `next.42` adds `DELETE /api/pat/:id/permanent` (delete a revoked or expired personal access token) and a tokens page with separate Revoke and Delete actions that renders cards on phones, with no migration. Vault's own apps run on `next.42`.

## 0.1.0-next.7

### Minor Changes

- a34d75b: Service keys for a server process (#241), agent contract 1.4 (additive, stability beta).

  - `@marinoscar/vault-contract`: the system secret type `Service Key` (`SERVICE_KEY_TYPE_NAME`; fields `service`, `key_name`, the sensitive `key` and `notes`; no website), appended last to `SYSTEM_SECRET_TYPES`, with `serviceKeyIdSchema`, `normalizeServiceKeyId` and `SERVICE_KEY_ID_PATTERN` (`./secret-types`). On `./agent`: `agentServiceKeyParamsSchema`, `agentServiceKeyResponseSchema`, `AGENT_SERVICE_KEYS_PATH`, `AGENT_SERVICE_KEY_PER_MINUTE` (120), `AGENT_SERVICE_KEY_PURPOSE` (`service_call`), the scope `AGENT_SCOPES.SERVICE_KEYS_READ` (`vault:service_keys_read`), the error code `SERVICE_KEY_AMBIGUOUS` (409), the audit action `agent.service_key.read`, the activity action `service_key` and the optional `service` and `keyName` of an activity item. `VAULT_ERROR_CODES` gains `SERVICE_KEY_AMBIGUOUS` and `SERVICE_KEY_EXISTS` (409). `AGENT_CONTRACT_VERSION` moves to `1.4` and `AGENT_CONTRACT_FEATURES` gains `SERVICE_KEYS: 'service_keys'` (always reported, after `save_login`); the snapshot is refreshed (additive). The conformance kit's seed has a service key and the fake Vault serves the route.
  - `@marinoscar/vault-api`: `GET /agent/v1/service-keys/:service/:name` (`AgentServiceKeysController`, permission `agent_service_keys:read`, scope `vault:service_keys_read`): the value of the caller's one `Service Key` opened to agents with that service and key name, behind the `agentAccess` kill switch, 120 a minute per owner and service, audited `agent.service_key.read` (service, key name, caller, never the value), the identical `404`, `409 SERVICE_KEY_AMBIGUOUS`. The in-process port `ServiceKeyReleasePort` (`SERVICE_KEY_RELEASE_PORT`, `AgentServiceKeysService.releaseServiceKey`) returns the value as a `Buffer` the host wipes. A `Service Key` can be opened to agents; `service` and `key_name` are normalized on save and a second key with the same pair is `409 SERVICE_KEY_EXISTS`. Reserved names gain the permission resource `agent_service_keys` and the audit prefix `agent.service_key.`; the metric kind `service_key`.
  - `@marinoscar/vault-web`: the "Allow your apps to use this service key" switch on a Service Key's page, the `Api` type icon, and "Service key read" rows in Agent activity (with the service and key name in the website column).

## 0.1.0-next.6

### Minor Changes

- 63d94fc: Agent API: a purpose for saving a login the owner already signed in with (#233), agent contract 1.3 (additive, stability beta).

  - `@marinoscar/vault-contract`: `agentPurposeSchema` gains the value `save_login`, appended last (`login`, `signup`, `password_change`, `mfa`, `save_login`). It means "saving a login the owner already uses; send it with `POST /credentials`", is accepted wherever a purpose is, and is stored in the audit row like any purpose. `AGENT_CONTRACT_VERSION` moves from `1.2` to `1.3` and `AGENT_CONTRACT_FEATURES` gains `SAVE_LOGIN: 'save_login'`; the agent contract snapshot is refreshed (additive: a new enum value in a request, a new feature id). The conformance kit's fake Vault reports the feature in `whoami`.
  - `@marinoscar/vault-api`: `whoami.contract.features` always lists `save_login` (after `logins` and `totp`, before `cards` and `identity`). The create route is unchanged: the credential it creates is opened to agents for every purpose, a name already in use still answers 409, and the purpose `save_login` is recorded in the audit row.

### Patch Changes

- 4f2c8fd: The supported `@marinoscar/platform-*` range now reaches `0.1.0-next.40`: `>=0.1.0-next.36 <=0.1.0-next.40`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#239). `next.40` adds one platform feature, the availability predicate on registered OAuth scopes, with no migration. Vault's own apps run on `next.40`, and the `Platform range` CI matrix tests both ends.

## 0.1.0-next.5

### Minor Changes

- 36c152b: Cross-check a driver license's PDF417 (AAMVA) barcode, decoded in the browser (IDOC-11, #214). `@marinoscar/vault-contract/secrets`: `extractDocumentRequestSchema` takes an optional `barcode` (`documentBarcodeSchema`: `{ format: 'aamva', fields }` with the twelve `AAMVA_BARCODE_FIELDS`, each at most `DOCUMENT_BARCODE_FIELD_MAX_LENGTH` = 200 characters; unknown keys stripped), `extractDocumentResponseSchema` an optional `barcodePresent`; `DOCUMENT_CHECK_IDS` appends `aamva` and the Driver License kind declares it. `@marinoscar/vault-api/ai`: `CheckId` appends `aamva`; the ID document normalizer compares the barcode with the model's reading for a Driver License (the barcode wins on a mismatch, confidence 0.95, `BARCODE_WINS_WARNING`), adds the `aamva` check and returns `barcodePresent`; scan profiles receive `ScanRequestHints` (never sent to the model); `AAMVA_JURISDICTIONS` and `jurisdictionAgrees`. `@marinoscar/vault-web/documents/headless`: `parseAamva` (pure), `toDocumentBarcode`, `decodePdf417` (lazy-loads the new dependency `@zxing/library`, Apache-2.0, in its own chunk; never rejects), `readDriverLicenseBarcode`; `useDocumentScan` decodes the original back photo and exposes `barcodeOutcome` and `barcodeUnread`; the scan page shows a dismissible retake hint. All `@stability experimental`.
- d9947a8: Add the document check library for AI document scanning (IDOC-2, #205). `@marinoscar/vault-contract/common` gains the country table: `COUNTRY_TABLE` (ISO 3166-1 plus the ICAO 9303 codes `GBD`, `GBN`, `GBO`, `GBP`, `GBS`, `UNO`, `UNA`, `UNK`, `XXA`, `XXB`, `XXC`, `XXX` and the `UTO` specimen state), `COUNTRY_CODES`, `isCountryCode` and `toAlpha3` (alpha-2, alpha-3 or English name; the MRZ `D` maps to `DEU`). `@marinoscar/vault-api/ai` gains pure checks: `parseMrz` and `mrzCheckDigit` (TD1, TD2, TD3 with OCR repair of numeric positions), `checkSsn`, `checkVin` and `vinCheckDigit`, `normalizeDate` and `mrzDate`, `isMrzCountryCode` and the `CheckId` union. All `@stability experimental`.
- 831d238: Identity-document expiry reminders (IDOC-9). New subpath `@marinoscar/vault-api/document-expiry`: the server-only job `vault.documents.expiry_scan` (permanent type; 15 minutes, 2 attempts), its enqueue-only daily tick `DocumentExpiryTask` (05:43 UTC), and the pure `daysUntilDate`, `leadDaysFor` and `dueThreshold`. The scan reads only `expiry_date` and `document_kind` of Passport and ID Document secrets of active owners, notifies once per (document, expiry, lead day) through the new event `vault.document_expiring` (template `vault-document-expiring`, payload `VaultDocumentExpiringNotificationData`: id, name, label, expiry, days left, threshold; never a number, date of birth or holder name) and records the audit row `vault.document.expiry_notified` as the dedup record. New route `GET /api/secrets/documents/summary` (`secrets:read`, the caller's own documents) served by `DocumentSummaryService`.
- 114f55e: Passport and ID document scanning (issue #210, experimental): `POST /api/secrets/documents/extract` (`DocumentExtractController`, `DocumentExtractService`; the card route's guards: `secrets:write` + `ai:use` and the AI kill switch), the `passport` and `id_document` scan profiles (`createPassportScanProfile`, `createIdDocumentScanProfile`) registered by `createScanProfileRegistry` under the new permanent AI feature `DOCUMENT_EXTRACT_FEATURE` (`document_extract`), and the pure normalizer (`normalizePassportScan`, `normalizeIdDocumentScan`) that runs the MRZ, SSN and VIN checks. `VaultMetricsPort` gains `documentExtracted(documentType, outcome)` (implemented by `CountingMetrics`; a host binding the port must add it). `DOCUMENT_EXTRACTION_TYPES` joins the metric labels. A non-card scan logs "Document scan (<id>) unavailable" instead of the card wording. Persists nothing.
- 5d0d599: Generic document image roles and slots (IDOC-5). `@marinoscar/vault-contract/secrets` appends the attachment roles `data_page`, `front` and `back`, and adds `DOCUMENT_IMAGE_SLOTS` (Card: `card_front`/`card_back`; Passport: `data_page`/`back`; ID Document: `front`/`back`), `imageSlotsFor`, `imageSlotFor`, `isDocumentImageRole`, `documentNoun`, `ID1_ASPECT_RATIO` and `ID3_ASPECT_RATIO`; the errors slice adds `422 ATTACHMENT_ROLE_NOT_ALLOWED`. `@marinoscar/vault-api` refuses a role that is not an image slot of the secret's type on link and renew, applies the image MIME/size/signature checks to every document image role, names the slot in a duplicate-role 409, and orders and titles document images in the export from the slots (card output unchanged). `@marinoscar/vault-web` adds `DocumentImages` (`supportsDocumentImages`, `documentImageSlotsFor`, `findDocumentImage`, `documentImagesTypeName`): images stay hidden until revealed and are hidden again after the 30 s reveal timeout, when the browser tab is hidden or when the attachment changes; `CardImages`, `supportsCardImages` and `findCardImage` remain as aliases.
- ca2fec9: Field model (issue #206): `SecretsService` validates a `format: 'country'` string as an ISO 3166-1 alpha-3 code (upper-cased before validating, stored upper-cased; `isCountryCode` of `@marinoscar/vault-contract/common`) and a `keyvalue` value with `keyValueValueSchema` (a required one needs at least one entry) and stores the list as-is in the encrypted JSON; error messages name the field and entry, never a value. A data update equal to the current version's data (key order aside) no longer creates a version (`dataChanged: false`). MCP renders a `keyvalue` value as `label: value` lines, a sensitive entry as `label: [withheld]` (new `WITHHELD`), and reports every sensitive entry value to the fail-closed guard. The HTML export renders a `keyvalue` value as an escaped two-column table.
- ae1714a: Identity documents (issue #209): the metric label vocabulary `SECRET_TYPE_KINDS` gains `passport` and `id_document`. MCP never handles the `Passport` and `ID Document` system types: `isCardLikeType` is renamed `isMcpExcludedType` and excludes `Card`, `Passport`, `ID Document` and any cvv-like type from `list_secret_types`, `create_secret` (`TYPE_NOT_SUPPORTED`) and the get/update lookup. Agent access stays closed: opening either type to agents answers 422 `AGENT_ACCESS_UNSUPPORTED_TYPE`.
- 83a8e95: Scan availability by capability, not vendor (#213): `GET /api/secrets/scan/targets` (`ai:use`) and `ScanTargetsService` report the model each scan feature runs on with its catalogue capabilities, and `isScanAvailable(config, feature, targets)` applies the shared contract rule, so an `openai-compatible` (on-prem) model can scan. `isCardScanAvailable` is a deprecated alias kept for one release.

### Patch Changes

- b7f1548: Internal refactor (#204): extract a scan-profile registry from card scanning. New experimental exports on `@marinoscar/vault-api/ai`: `ScanProfile`, `ScanImageSlot`, `ScanProfileRegistry` (with `createScanProfileRegistry`), `DocumentScanService`, `ScanCropBox` and `repairBox`, plus `cardScanProfile`. The card is the first registered profile; `CardExtractService` keeps its signature and delegates to `DocumentScanService.extract('card', ...)`. `CardCropBox` is now an alias of `ScanCropBox`. No change to the route, the wire format, the prompt, the `card_extract` feature, the error codes or the metric labels.

## 0.1.0-next.4

### Minor Changes

- ffd128f: Agent release of payment cards and identity fields, with per-merchant rules (ADR-0003, #195).

  - `@marinoscar/vault-contract`: card and identity agent schemas (`agentCardFillRequestSchema`, `agentCardSummarySchema`, `agentCardGrantRequestCreateSchema`, `agentIdentityFillRequestSchema`, `agentIdentitySummarySchema`), the owner's merchant grant and grant request shapes (`createCardGrantSchema`, `cardGrantSchema`, `cardGrantRequestSchema`), amount and currency schemas and helpers, scopes `vault:cards_read|fill` and `vault:identity_read|fill`, new error codes, the `cards` and `identity` blocks of the `agentAccess` settings (both off by default) with `resolveAgentAccessSettings`, the `Identity` system secret type and the Card's optional `billing_postal_code`.
  - `@marinoscar/vault-db`: migration `add_agent_card_grants` (tables `agent_card_grants`, `agent_card_grant_requests`, `agent_card_releases`; column `secrets.agent_origins`).
  - `@marinoscar/vault-api`: `AgentReleasePort` / `AGENT_RELEASE_PORT` / `AgentReleaseService`, the in-process port an embedding host calls, shared with the HTTP controllers; `AgentCallPipeline`; card routes (`GET /api/agent/v1/cards`, `POST /cards/:id/fill`, `POST /cards/:id/grant-requests`) and identity routes (`GET /identity`, `POST /identity/:id/fill`) with merchant grants (registrable-domain match, payment frames, amount and currency, period limit, per-card daily cap, security code flag), their own rate-limit buckets and kill switches; the owner's grant routes under `/api/secrets/:id/card-grants` and `/card-grant-requests` (browser session only); a Card or Identity can be opened to agents (browser session only) and an Identity takes allowed origins; card notifications and activity; permissions `agent_cards:*` and `agent_identity:*`.
  - `@marinoscar/vault-web`: the card's Agent access panel (open or closed, merchant grants with limits and use, pending requests with Approve and Decline, the allow-a-shop form), the identity panel (open or closed, allowed websites), card and identity switches and limits on the Agent access settings page, and the new activity actions with amounts.

- 80fa35b: The agent contract is beta, with a versioning promise and a conformance kit for agent runtimes (#196).

  - `@marinoscar/vault-contract`: `./agent` is `@stability beta`. `AGENT_CONTRACT_VERSION` (`1.2`), `AGENT_CONTRACT_FEATURES`, `agentContractInfoSchema`, `agentContractInfoFor`, and an optional `contract` block on `agentWhoamiResponseSchema`. New subpath `./agent-testing` (Node only, CommonJS and ESM): `createFakeVault` (an in-memory `/api/agent/v1` with exact origin binding, the identical 404, scopes, kill switches, rate limits with `Retry-After`, refresh-token rotation and replay revocation; invented data only; refuses `NODE_ENV=production`), the canary helpers `seedCanaries`, `createCanary`, `findCanaries`, `assertNoCanary`, the scenario list `AGENT_CONFORMANCE_SCENARIOS` with `runAgentConformance` / `assertAgentConformance`, `createConformanceSeed` and `createReferenceSignIn`. A shape snapshot test holds the promise: additive changes pass, breaking ones need `/api/agent/v2` and an `ACCEPT_BREAKING` changelog entry. `v1` stays for two minor releases after `v2` ships.
  - `@marinoscar/vault-api`: `GET /api/agent/v1/whoami` adds `contract: { version, features }` (`logins`, `totp`, and `cards` / `identity` while their switches are on); `AgentCredentialsService.contractInfo()`. Additive.

- e4ad39d: A stated and tested range of platform versions instead of one exact pre-release. `@marinoscar/vault-api` and `@marinoscar/vault-web` peer on `@marinoscar/platform-api`, `@marinoscar/platform-contract` and `@marinoscar/platform-web` `>=0.1.0-next.36 <=0.1.0-next.39`, the lowest and highest platform pre-release CI builds, typechecks and tests the packages against. `VaultApiModule.forRoot` now checks the installed `@marinoscar/platform-api` at boot and throws one error naming the installed and the supported versions when it is outside the range; `SUPPORTED_PLATFORM_RANGE`, `assertSupportedPlatform`, `readInstalledPlatformVersion`, `satisfiesRange` and `compareVersions` are exported from `@marinoscar/vault-api/core`. `@marinoscar/vault-db` adds `@marinoscar/platform-db` as a development dependency of its real-database test (no runtime change). Policy and compatibility table: docs/PACKAGES.md, "Platform compatibility".
- 218483b: Make the packages embeddable in a host that is not Vault (issue #194; guide: `docs/EMBEDDING.md`). `@marinoscar/vault-api`: a new optional `VAULT_HOST` binding (`host: { appUrl }`) replaces the backup and card-expiry notifications' reads of `APP_URL`; `vaultPermissionDeclarations(roleMapping)` gives Vault's default grants to a host's own roles; `VAULT_RESERVED_NAMES` and `findVaultNameCollisions` list and check every route prefix, permission resource, settings namespace, job, notification, template, OAuth scope, audit prefix and OpenAPI tag the packages own; `VAULT_USER_OWNED_MODELS`, `VAULT_MODEL_OWNERSHIP`, `VAULT_CARDS_SETTINGS_DEFAULTS` and `VAULT_BACKUPS_SETTINGS_DEFAULTS` move into `core`; `seedVaultSystemSecretTypes` (`/secret-types`) seeds the built-in types; `runVaultHostConformance` (`/testing`) is the host conformance kit. `@marinoscar/vault-db`: `checkVaultInstall` no longer defaults `databaseUrl` to `process.env.DATABASE_URL` and `runVaultDb` requires its context (the `vault-db` command passes both, unchanged). `@marinoscar/vault-web`: `configureVaultWeb` takes `productName` (default `Vault`), shown by the pages' copy.

### Patch Changes

- de6c027: The agent notifications take their link base from the optional `VAULT_HOST` binding instead of `APP_URL`, so the built packages read no environment variable. `runVaultHostConformance` gains an optional `inProcessAgent` check that drives the login through `AGENT_RELEASE_PORT` in process and, given `readAuditEvents`, checks the `credential: 'embedded'` audit row (#194).

## 0.1.0-next.3

### Patch Changes

- d16fe7b: The package READMEs say how to install from npm (the `next` dist-tag, the peers, provenance) for the first published release (#192). No code change.

## 0.1.0-next.2

### Minor Changes

- 14f844c: Add the owner's agent trail and agent notifications (E14.7). `GET /api/agent-activity` (`secrets:read`, session or PAT; an OAuth token is refused with the new `403 AGENT_ACTIVITY_FORBIDDEN`) lists the caller's own agent events (`lookup`, `fill`, `totp`, `create`, `rotate` and the `agent_access` toggle), filterable by action, secret, app and date, paginated, never carrying a value. New `agentActivity*` schemas and `AGENT_ACTIVITY_PATH` in `@marinoscar/vault-contract/agent`. New notification events `vault.agent_credential_changed` (email + bell), `vault.agent_new_app` (email + bell) and `vault.agent_credential_used` (bell only, counted), raised by `AgentNotifier` after the audit row is written; `VaultNotifyPort` now includes `notifyCounted` and `RecordingNotify` records it.
- a9726a7: Add the agent credential API on the `agent` OAuth resource (`/api/agent/v1`, accepts `oat_` and `pat_` credentials): `GET /credentials?origin=`, `POST /credentials/:id/fill` (one field per call, exact origin only), `POST /credentials/:id/totp`, `POST /credentials` (with a CSPRNG-generated password returned once) and `POST /credentials/:id/password` (rotation as a new version). Kill switch `agentAccess.enabled` (default off) and per-minute limits in the `agentAccess` system settings namespace, an in-memory `AgentRateLimiter`, audit rows `agent.credential.lookup|fill|totp|create|rotate`, and `Cache-Control: no-store` on every response. New `@marinoscar/vault-contract/agent` subpath (experimental provider contract: request and response schemas, `AGENT_ERROR_CODES`, `AGENT_AUDIT_ACTIONS`, settings schema) and error codes `ORIGIN_MISMATCH`, `AGENT_ACCESS_DISABLED`, `AGENT_CREDENTIAL_REQUIRED` (403) and `RATE_LIMITED` (429).
- 92dae83: vault-api: the `agent` OAuth protected resource (`/api/agent/v1`) with the scopes `vault:items_read`, `vault:items_fill` and `vault:items_write` (`registerVaultAgentOAuth`, `./agent` export), the `secrets:fill` permission and `GET /api/agent/v1/whoami`. vault-web: `/oauth/consent` and `/oauth/error` are unowned routes.
- 2e05dce: vault-api: the MCP server (`@marinoscar/vault-api/mcp`, `POST /api/mcp`) for chat assistants. The `mcp` OAuth protected resource with the scopes `vault:mcp_read` and `vault:mcp_write` (`registerVaultMcpOAuth`), the tools `search_secrets`, `get_secret`, `list_secret_types`, `create_secret` and `update_secret` (none returns a secret value), a local protocol layer (`mcp/protocol/`, a stop-gap for the platform MCP slice, marinoscar/EnterpriseAppBase#1201), the optional `VaultApiBindings.mcp` binding (`VAULT_MCP_OPTIONS`) and the `mcp.tool.call` audit action.
- 2318f0a: Remove the `GET /api/ai/status` compatibility route (`AiStatusController`); clients read the platform's `GET /api/ai/config`.
- 60b975f: Add per-secret agent access: `PATCH /api/secrets/:id/agent-access` (`secrets:write`, refused for an OAuth credential, only a `Credential` may be `fill`, audited `secrets.agent_access.update`), the `agentAccess` list filter, `agentAccess` and `agentAccessChangedAt` on secret responses, the `AGENT_ACCESS_UNSUPPORTED_TYPE` (422) error code, and `SecretsService.findAgentAccessibleSecret` / `assertAgentAccessible` for the agent API.
- 9a5a86d: vault-contract: `Credential` gains the optional `additional_urls` field, and `normalizeOrigin`, `originsFromCredential`, `matchOrigin` and `registrableDomainOfOrigin` (exact or same-site matching via the Public Suffix List). vault-api: `secrets.origins` is recomputed on every new Credential version, `SecretsService.findCredentialsByOrigin(userId, origin)` and the server-only `vault.secrets.origins.backfill` job.
- d85c2f9: Add TOTP on Credential secrets: an optional sensitive `totp` field (Authenticator key) normalized on save to a canonical `otpauth://totp` URI (`parseTotpSecret`, `toCanonicalOtpauthUri`, `normalizeTotpSecret` in `@marinoscar/vault-contract/secrets`; an invalid value is a 400 field error), `generateTotp` (RFC 6238) and `POST /api/secrets/:id/totp` (`secrets:read`, `Cache-Control: no-store`, audited `secret.totp.read`, the seed is never returned), plus `SecretsService.generateTotpForSecret` and `hasTotp` for the agent API.

### Patch Changes

- 1934687: Require `@marinoscar/platform-api`, `@marinoscar/platform-contract` and `@marinoscar/platform-web` `0.1.0-next.37` (peer and dev dependencies). No API change in the Vault packages.

## 0.1.0-next.1

### Minor Changes

- 8edda96: New package: the Vault API domain (secrets, secret types, attachments, the export zip, backups, media, card extraction and the card-expiry reminders) as NestJS slices behind twelve ports, mounted with `VaultApiModule.forRoot({ bindings, imports })`; fakes for every port under `@marinoscar/vault-api/testing`.

## 0.1.0-next.0

- Initial version (E12.2, issue 103). The API side of the Vault domain moved out of `apps/api/src` without changing a route, a permission, a job type, a notification key, an audit action or a metric name; see the README.
