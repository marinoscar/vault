# @marinoscar/vault-web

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

### Patch Changes

- 4f2c8fd: The supported `@marinoscar/platform-*` range now reaches `0.1.0-next.40`: `>=0.1.0-next.36 <=0.1.0-next.40`, in the peers of `vault-api` and `vault-web` and in `SUPPORTED_PLATFORM_RANGE` (#239). `next.40` adds one platform feature, the availability predicate on registered OAuth scopes, with no migration. Vault's own apps run on `next.40`, and the `Platform range` CI matrix tests both ends.

## 0.1.0-next.5

### Minor Changes

- 36c152b: Cross-check a driver license's PDF417 (AAMVA) barcode, decoded in the browser (IDOC-11, #214). `@marinoscar/vault-contract/secrets`: `extractDocumentRequestSchema` takes an optional `barcode` (`documentBarcodeSchema`: `{ format: 'aamva', fields }` with the twelve `AAMVA_BARCODE_FIELDS`, each at most `DOCUMENT_BARCODE_FIELD_MAX_LENGTH` = 200 characters; unknown keys stripped), `extractDocumentResponseSchema` an optional `barcodePresent`; `DOCUMENT_CHECK_IDS` appends `aamva` and the Driver License kind declares it. `@marinoscar/vault-api/ai`: `CheckId` appends `aamva`; the ID document normalizer compares the barcode with the model's reading for a Driver License (the barcode wins on a mismatch, confidence 0.95, `BARCODE_WINS_WARNING`), adds the `aamva` check and returns `barcodePresent`; scan profiles receive `ScanRequestHints` (never sent to the model); `AAMVA_JURISDICTIONS` and `jurisdictionAgrees`. `@marinoscar/vault-web/documents/headless`: `parseAamva` (pure), `toDocumentBarcode`, `decodePdf417` (lazy-loads the new dependency `@zxing/library`, Apache-2.0, in its own chunk; never rejects), `readDriverLicenseBarcode`; `useDocumentScan` decodes the original back photo and exposes `barcodeOutcome` and `barcodeUnread`; the scan page shows a dismissible retake hint. All `@stability experimental`.
- 831d238: Identity-document expiry on the web (IDOC-9). New subpaths `@marinoscar/vault-web/documents/headless` (`useDocumentSummary`, `isDocumentNeedingAttention`) and `@marinoscar/vault-web/documents/ui` (`DocumentExpiryBadge`); `getDocumentSummary` in `core/headless`. Home shows `ExpiringDocumentsPanel` next to the cards panel, hidden when no document needs attention, each row linking to the secret; the secret detail page shows the expiry badge for Passport and ID Document secrets.
- 5d0d599: Generic document image roles and slots (IDOC-5). `@marinoscar/vault-contract/secrets` appends the attachment roles `data_page`, `front` and `back`, and adds `DOCUMENT_IMAGE_SLOTS` (Card: `card_front`/`card_back`; Passport: `data_page`/`back`; ID Document: `front`/`back`), `imageSlotsFor`, `imageSlotFor`, `isDocumentImageRole`, `documentNoun`, `ID1_ASPECT_RATIO` and `ID3_ASPECT_RATIO`; the errors slice adds `422 ATTACHMENT_ROLE_NOT_ALLOWED`. `@marinoscar/vault-api` refuses a role that is not an image slot of the secret's type on link and renew, applies the image MIME/size/signature checks to every document image role, names the slot in a duplicate-role 409, and orders and titles document images in the export from the slots (card output unchanged). `@marinoscar/vault-web` adds `DocumentImages` (`supportsDocumentImages`, `documentImageSlotsFor`, `findDocumentImage`, `documentImagesTypeName`): images stay hidden until revealed and are hidden again after the 30 s reveal timeout, when the browser tab is hidden or when the attachment changes; `CardImages`, `supportsCardImages` and `findCardImage` remain as aliases.
- d3f8d6f: Add the "Scan an ID" flow (issue #211): the `documents` slice (`./documents/headless`: `useDocumentScan` and its helpers; `./documents/ui`: `DocumentReviewForm`, `DocumentScanPage` at `/documents/scan?type=passport|id_document`), `extractDocument`, `isDocumentScanAvailable` and a live `useAiStatus().documentScanEnabled`, the shared `describeScanError` and `useSaveSecretWithImages` in `core/headless`, slot, ratio and wording props on the card capture, crop, stepper and egress components (card defaults unchanged), `flaggedKeys` on `KeyValueFieldEditor` (`keyValueFlags` on `DynamicSecretFields`), the Home "Scan an ID" quick action, the Secrets list button for Passport and ID Document, `?type=` preselect on the new-secret page, and `/documents` owned by the Secrets destination.
- d822596: Field model (issue #207): new `KeyValueFieldEditor` and `CountryField` components (`secrets/ui`); `DynamicSecretFields` edits and lists `keyvalue` fields, `format: 'country'` and `format: 'multiline'`; `SecretValueField` shows the `last4` mask and one row per `keyvalue` entry with its own reveal (same 30 s auto-hide) and copy; the version drawer masks sensitive entries unless "Show values" is on; validation, cleaning, diffing and copy handle entry arrays and country codes. New `secrets/headless` helpers: `maskLast4` (the card number mask now calls it), the `keyvalue` and country helpers. `FieldDefinition` and `KeyValueEntry` are re-exported from `@marinoscar/vault-contract/secret-types`. A card field's copy formatting now applies only to a digits-shaped value, so a `number` with letters (a document number) copies as stored.
- ae1714a: Identity documents (issue #209): `SecretTypeIcon` knows the `Badge`, `TravelExplore` and `AssignmentInd` icons. `useAiStatus` gains `documentScanEnabled` (always `false` until the document scan ships, issue #211); while it is true, `SecretForm` shows a "Scan it instead" link to `/documents/scan?type=passport|id_document` for the Passport and ID Document types. `SecretForm` hands `DynamicSecretFields` a new `suggestions` prop: for an ID Document, the catalog's standard `attributes` keys of the chosen `document_kind`, for the key/value editor. New helpers in `secrets/headless`: `PASSPORT_TYPE_NAME`, `ID_DOCUMENT_TYPE_NAME`, `documentScanTypeParam`, `documentScanPath`, `keyValueSuggestionsFor` and the `KeyValueSuggestion` type.
- 83a8e95: `ScanModelsSection` replaces the card-only model picker on the AI page (#213): a "Card scanning model" and a "Document scanning model" (with "Same as card scanning") picker, listing the models of every enabled provider that can scan, OpenAI-compatible included, and read-only without `ai_config:write`. `useAiStatus` derives `cardExtractEnabled` and `documentScanEnabled` from the shared `isScanAvailable` rule over `GET /api/ai/config` and `GET /api/secrets/scan/targets`, failing closed. `useSystemSettings` gains `updateDocumentExtractModel`; `CardScanModelSection`, `cardScanCandidates`, `CARD_EXTRACT_NEEDS` and `isCardScanAvailable` stay as deprecated aliases for one release.

## 0.1.0-next.4

### Minor Changes

- ffd128f: Agent release of payment cards and identity fields, with per-merchant rules (ADR-0003, #195).

  - `@marinoscar/vault-contract`: card and identity agent schemas (`agentCardFillRequestSchema`, `agentCardSummarySchema`, `agentCardGrantRequestCreateSchema`, `agentIdentityFillRequestSchema`, `agentIdentitySummarySchema`), the owner's merchant grant and grant request shapes (`createCardGrantSchema`, `cardGrantSchema`, `cardGrantRequestSchema`), amount and currency schemas and helpers, scopes `vault:cards_read|fill` and `vault:identity_read|fill`, new error codes, the `cards` and `identity` blocks of the `agentAccess` settings (both off by default) with `resolveAgentAccessSettings`, the `Identity` system secret type and the Card's optional `billing_postal_code`.
  - `@marinoscar/vault-db`: migration `add_agent_card_grants` (tables `agent_card_grants`, `agent_card_grant_requests`, `agent_card_releases`; column `secrets.agent_origins`).
  - `@marinoscar/vault-api`: `AgentReleasePort` / `AGENT_RELEASE_PORT` / `AgentReleaseService`, the in-process port an embedding host calls, shared with the HTTP controllers; `AgentCallPipeline`; card routes (`GET /api/agent/v1/cards`, `POST /cards/:id/fill`, `POST /cards/:id/grant-requests`) and identity routes (`GET /identity`, `POST /identity/:id/fill`) with merchant grants (registrable-domain match, payment frames, amount and currency, period limit, per-card daily cap, security code flag), their own rate-limit buckets and kill switches; the owner's grant routes under `/api/secrets/:id/card-grants` and `/card-grant-requests` (browser session only); a Card or Identity can be opened to agents (browser session only) and an Identity takes allowed origins; card notifications and activity; permissions `agent_cards:*` and `agent_identity:*`.
  - `@marinoscar/vault-web`: the card's Agent access panel (open or closed, merchant grants with limits and use, pending requests with Approve and Decline, the allow-a-shop form), the identity panel (open or closed, allowed websites), card and identity switches and limits on the Agent access settings page, and the new activity actions with amounts.

- e4ad39d: A stated and tested range of platform versions instead of one exact pre-release. `@marinoscar/vault-api` and `@marinoscar/vault-web` peer on `@marinoscar/platform-api`, `@marinoscar/platform-contract` and `@marinoscar/platform-web` `>=0.1.0-next.36 <=0.1.0-next.39`, the lowest and highest platform pre-release CI builds, typechecks and tests the packages against. `VaultApiModule.forRoot` now checks the installed `@marinoscar/platform-api` at boot and throws one error naming the installed and the supported versions when it is outside the range; `SUPPORTED_PLATFORM_RANGE`, `assertSupportedPlatform`, `readInstalledPlatformVersion`, `satisfiesRange` and `compareVersions` are exported from `@marinoscar/vault-api/core`. `@marinoscar/vault-db` adds `@marinoscar/platform-db` as a development dependency of its real-database test (no runtime change). Policy and compatibility table: docs/PACKAGES.md, "Platform compatibility".
- 218483b: Make the packages embeddable in a host that is not Vault (issue #194; guide: `docs/EMBEDDING.md`). `@marinoscar/vault-api`: a new optional `VAULT_HOST` binding (`host: { appUrl }`) replaces the backup and card-expiry notifications' reads of `APP_URL`; `vaultPermissionDeclarations(roleMapping)` gives Vault's default grants to a host's own roles; `VAULT_RESERVED_NAMES` and `findVaultNameCollisions` list and check every route prefix, permission resource, settings namespace, job, notification, template, OAuth scope, audit prefix and OpenAPI tag the packages own; `VAULT_USER_OWNED_MODELS`, `VAULT_MODEL_OWNERSHIP`, `VAULT_CARDS_SETTINGS_DEFAULTS` and `VAULT_BACKUPS_SETTINGS_DEFAULTS` move into `core`; `seedVaultSystemSecretTypes` (`/secret-types`) seeds the built-in types; `runVaultHostConformance` (`/testing`) is the host conformance kit. `@marinoscar/vault-db`: `checkVaultInstall` no longer defaults `databaseUrl` to `process.env.DATABASE_URL` and `runVaultDb` requires its context (the `vault-db` command passes both, unchanged). `@marinoscar/vault-web`: `configureVaultWeb` takes `productName` (default `Vault`), shown by the pages' copy.

## 0.1.0-next.3

### Patch Changes

- d16fe7b: The package READMEs say how to install from npm (the `next` dist-tag, the peers, provenance) for the first published release (#192). No code change.

## 0.1.0-next.2

### Minor Changes

- 14f844c: Add the `agent` slice (`@marinoscar/vault-web/agent/headless` and `/agent/ui`): the per-user `AgentActivityPage` (what apps did with your logins, filterable, with a link to Connected apps) and the admin `AgentAccessSettingsPage` (the agent API's kill switch and per-minute limits). `SystemSettings` carries `agentAccess`.
- 60b975f: Add per-secret agent access to the secrets UI: an "Allow agents to use this login" switch on the Credential detail page, an "Agents" chip in the list and an "Agent access" filter (`?agent=fill|none`). `SecretListItem` carries `agentAccess` and `agentAccessChangedAt`; new `updateSecretAgentAccess` client and `useSecretDetail().setAgentAccess`.
- d85c2f9: Add authenticator codes (TOTP) to Credential secrets: the form validates a pasted `otpauth://` link or base32 key (and shows the API's field error), and the detail page has an "Authenticator code" card that fetches the code on demand (`POST /secrets/:id/totp`), shows it grouped with a countdown ring and a copy button, and refreshes it on expiry. New `getSecretTotp`, `useTotpCode`, `groupTotpCode`, `TotpCodeCard`, `TOTP_FIELD_NAME`, `fieldErrorsFromApiError`.
- 2318f0a: Card scanning availability now comes from the platform's `GET /api/ai/config` instead of the removed `GET /api/ai/status` alias. `useAiStatus` reads it through `useAiConfig` of `@marinoscar/platform-web/ai/headless` (the host's shared copy when one is mounted) and applies the new pure helper `isCardScanAvailable(config)`, the same rule as the API. Its result keeps `cardExtractEnabled`, `canUseAi`, `isLoading`, `error` and `refresh`; `status` is replaced by `config` (the platform's `AiPublicConfig`). Breaking: the exported `getAiStatus` and the `AiStatus` type are removed.

### Patch Changes

- 92dae83: vault-api: the `agent` OAuth protected resource (`/api/agent/v1`) with the scopes `vault:items_read`, `vault:items_fill` and `vault:items_write` (`registerVaultAgentOAuth`, `./agent` export), the `secrets:fill` permission and `GET /api/agent/v1/whoami`. vault-web: `/oauth/consent` and `/oauth/error` are unowned routes.
- 1934687: Require `@marinoscar/platform-api`, `@marinoscar/platform-contract` and `@marinoscar/platform-web` `0.1.0-next.37` (peer and dev dependencies). No API change in the Vault packages.
- 7bb426b: The Secrets list's table layout no longer expects a host `DataTablePreferencesProvider`: without one it takes the platform datatable's default port, the `dataTables` namespace of `/api/user-settings` over the host's client (#153). Docs and the test harness follow; no runtime change for a host that still mounts a provider.

## 0.1.0-next.1

### Minor Changes

- 1486f4f: Add `@marinoscar/vault-web`: the Vault domain pages, components, hooks, navigation destinations and brand, moved out of `apps/web` (E12.3, #104).

## 0.1.0-next.0

- Initial version (E12.3, issue 104). The domain pages, components and hooks, the navigation destinations and the brand moved out of `apps/web` without a visual or behaviour change; see the README.
