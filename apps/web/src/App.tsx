import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ShellRoot } from '@marinoscar/platform-web/shell/ui';
// Identity is the platform's (E3.3, #78): the session provider, the route
// guards and the identity pages come from @marinoscar/platform-web/identity.
import { OAuthServerStatusProvider, RequireAuth, RequirePermission, createOAuthServerApi } from '@marinoscar/platform-web/identity/headless';
// Telemetry (E9.2, #90): the platform's config provider and route guard, and the adapters the pages take.
import {
  RequireTelemetryEnabled,
  TelemetryWebAdaptersProvider,
} from '@marinoscar/platform-web/telemetry/headless';
import { IdentityProviders } from './identity/IdentityProviders';
import { VaultPlatformHostProvider, vaultPlatformApi } from './platform/platformHost';
// The platform AI slice (E8.2, #88): the AI config every `feature: 'ai'` card and
// `RequireAiEnabled` read, and the adapters (Vault's spinner) the AI pages take.
import { AiWebAdaptersProvider } from '@marinoscar/platform-web/ai/headless';
import { RequireAiEnabled } from '@marinoscar/platform-web/ai/ui/require-ai-enabled';
import { VaultAiConfigProvider } from './platform/aiConfig';
import { vaultAiAdapters } from './platform/aiAdapters';
import { appTelemetryAdapters } from './platform/telemetryAdapters';
import { AppTelemetryConfigProvider } from './platform/TelemetryConfigBinding';
import { VAULT_THEMES } from './theme';
import { Layout } from './components/common/Layout';
import { ErrorBoundary, LoadingSpinner } from '@marinoscar/vault-web/core/ui';

// Pages (lazy loaded). The Vault domain pages are @marinoscar/vault-web's (E12.3,
// #104): one lazy chunk per slice (`<slice>/ui`); the host only routes to them.
import { Suspense, lazy } from 'react';

// The login page is the packaged one with Vault's brand in its slots; the
// callback, device activation, Access Tokens and Users & Allowlist pages are
// used as packaged.
const LoginPage = lazy(() => import('./identity/LoginPage'));
const AuthCallbackPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.AuthCallbackPage })),
);
const ActivateDevicePage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.ActivateDevicePage })),
);
// E14.2 (#174): the OAuth server's pages. Consent and error render outside the shell; Connected apps
// and OAuth clients are settings cards.
const OAuthConsentPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.OAuthConsentPage })),
);
const OAuthErrorPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.OAuthErrorPage })),
);
const ConnectedAppsPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.ConnectedAppsPage })),
);
const OAuthClientsPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.OAuthClientsPage })),
);
const UserTokensPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.UserTokensPage })),
);
const UsersPage = lazy(() =>
  import('@marinoscar/platform-web/identity/ui').then((m) => ({ default: m.UsersPage })),
);
const HomePage = lazy(() => import('@marinoscar/vault-web/home/ui').then((m) => ({ default: m.HomePage })));
// The two settings hubs and their card pages (E10.3, #94): config/adminSections.tsx
// and config/userSettingsSections.tsx declare the cards; each card path is a route below.
const UserSettingsHubPage = lazy(() => import('./pages/UserSettingsHubPage'));
const ProfileSettingsPage = lazy(() => import('@marinoscar/vault-web/settings/ui').then((m) => ({ default: m.ProfileSettingsPage })));
const AppearanceSettingsPage = lazy(() => import('@marinoscar/vault-web/settings/ui').then((m) => ({ default: m.AppearanceSettingsPage })));
const AgentActivityPage = lazy(() => import('@marinoscar/vault-web/agent/ui').then((m) => ({ default: m.AgentActivityPage })));
const BrokerTokensPage = lazy(() => import('@marinoscar/vault-web/agent/ui').then((m) => ({ default: m.BrokerTokensPage })));
const AgentAccessSettingsPage = lazy(() => import('@marinoscar/vault-web/agent/ui').then((m) => ({ default: m.AgentAccessSettingsPage })));
const MyBackupsPage = lazy(() => import('@marinoscar/vault-web/backups/ui').then((m) => ({ default: m.MyBackupsPage })));
const AdminSettingsHubPage = lazy(() => import('./pages/admin/AdminSettingsHubPage'));
const GeneralSettingsPage = lazy(() => import('@marinoscar/vault-web/settings/ui').then((m) => ({ default: m.GeneralSettingsPage })));
// The AI card is the packaged AiConfigPage with Vault's card-scanning-model
// section in a slot; AI models and AI usage are the packaged pages as they are.
const AiSettingsPage = lazy(() => import('@marinoscar/vault-web/cards/ui').then((m) => ({ default: m.AiSettingsPage })));
const AiModelsPage = lazy(() => import('@marinoscar/platform-web/ai/ui/models-page'));
const AiUsagePage = lazy(() => import('@marinoscar/platform-web/ai/ui/usage-page'));
const BackupSettingsPage = lazy(() => import('@marinoscar/vault-web/backups/ui').then((m) => ({ default: m.BackupSettingsPage })));
const DbBackupSettingsPage = lazy(() => import('./pages/admin/DbBackupSettingsPage'));
// #257: the packaged software update page (the default export of the slice's `ui` entry).
const SoftwareUpdatePage = lazy(() => import('@marinoscar/platform-web/software-update/ui'));
// Packaged pages, read through the platform host (platform/platformHost.tsx).
const DoctorPage = lazy(() =>
  import('@marinoscar/platform-web/doctor/ui').then((m) => ({ default: m.DoctorPage })),
);
const AboutPage = lazy(() => import('@marinoscar/platform-web/host/ui').then((m) => ({ default: m.AboutPage })));
const MaintenancePage = lazy(() =>
  import('@marinoscar/platform-web/host/ui').then((m) => ({ default: m.MaintenancePage })),
);
// The packaged telemetry pages (E9.2, #90): one lazy chunk each, through the per-page entries.
const TelemetrySettingsPage = lazy(() => import('@marinoscar/platform-web/telemetry/ui/settings-page'));
const TelemetryExplorerPage = lazy(() => import('@marinoscar/platform-web/telemetry/ui/explorer-page'));
const TelemetryDashboardPage = lazy(() => import('@marinoscar/platform-web/telemetry/ui/dashboard-page'));
// The platform email and notifications slices' pages (E7.2); the slice is
// configured once in platform/notifications.ts (imported by main.tsx).
const EmailSettingsPage = lazy(() =>
  import('@marinoscar/platform-web/email/ui').then((m) => ({ default: m.EmailSettingsPage })),
);
const UserNotificationsPage = lazy(() =>
  import('@marinoscar/platform-web/notifications/ui').then((m) => ({ default: m.UserNotificationsPage })),
);
const PushConfigPage = lazy(() =>
  import('@marinoscar/platform-web/notifications/ui').then((m) => ({ default: m.PushConfigPage })),
);
const BroadcastsPage = lazy(() =>
  import('@marinoscar/platform-web/notifications/ui').then((m) => ({ default: m.BroadcastsPage })),
);
// E9.3 (#91): the platform exports, user-data and onboarding pages with Vault's notices.
const DataExportRoute = lazy(() => import('./pages/DataExportRoute'));
const DangerZoneRoute = lazy(() => import('./pages/UserDataPages').then((m) => ({ default: m.DangerZoneRoute })));
const FactoryResetRoute = lazy(() => import('./pages/UserDataPages').then((m) => ({ default: m.FactoryResetRoute })));
const GettingStartedRoute = lazy(() => import('./components/onboarding/GettingStartedRoute'));
const SetupGuideRoute = lazy(() => import('./components/onboarding/SetupGuideRoute'));
// E6.1 web follow-up (#84): the platform storage slice's configuration page. It
// takes no adapters: it reads the platform host (platform/platformHost.tsx).
const StorageConfigPage = lazy(() =>
  import('@marinoscar/platform-web/storage/ui').then((m) => ({ default: m.StorageConfigPage })),
);
const SecretsPage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.SecretsPage })));
const CardsPage = lazy(() => import('@marinoscar/vault-web/cards/ui').then((m) => ({ default: m.CardsPage })));
const ImportCardPage = lazy(() => import('@marinoscar/vault-web/cards/ui').then((m) => ({ default: m.ImportCardPage })));
const RenewCardPage = lazy(() => import('@marinoscar/vault-web/cards/ui').then((m) => ({ default: m.RenewCardPage })));
const DocumentScanPage = lazy(() => import('@marinoscar/vault-web/documents/ui').then((m) => ({ default: m.DocumentScanPage })));
const CreateSecretPage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.CreateSecretPage })));
const SecretDetailPage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.SecretDetailPage })));
const EditSecretPage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.EditSecretPage })));
const SecretTypesPage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.SecretTypesPage })));
const CreateSecretTypePage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.CreateSecretTypePage })));
const EditSecretTypePage = lazy(() => import('@marinoscar/vault-web/secrets/ui').then((m) => ({ default: m.EditSecretTypePage })));
const MediaFoldersPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.MediaFoldersPage })));
const CreateFolderPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.CreateFolderPage })));
const EditFolderPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.EditFolderPage })));
const MediaFolderPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.MediaFolderPage })));
const MediaUploadPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.MediaUploadPage })));
const RenameMediaFilePage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.RenameMediaFilePage })));
const MediaPlayerPage = lazy(() => import('@marinoscar/vault-web/media/ui').then((m) => ({ default: m.MediaPlayerPage })));

// Test login page (development only)
const TestLoginPage = import.meta.env.PROD
  ? null
  : lazy(() => import('./pages/TestLoginPage'));

/** Where a denied settings card page sends the viewer. */
const TO_HOME = <Navigate to="/" replace />;
const TO_SETTINGS = <Navigate to="/settings" replace />;

/** `/secret-types/:id/edit` (pre-E10.3 bookmark) to its page under the Secret types card. */
function SecretTypeEditRedirect() {
  const { id = '' } = useParams();
  return <Navigate to={`/settings/secret-types/${encodeURIComponent(id)}/edit`} replace />;
}

function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          {/* E14.2 (#174). Where `/api/oauth/authorize` sends a person it cannot send back to the client.
              Public: the visitor may not be signed in, and the page calls no API. */}
          <Route path="/oauth/error" element={<OAuthErrorPage />} />

          {/* Test login (development only) */}
          {!import.meta.env.PROD && TestLoginPage && (
            <Route path="/testing/login" element={<TestLoginPage />} />
          )}

          {/* Protected routes */}
          <Route element={<RequireAuth loading={<LoadingSpinner fullScreen />} />}>
            {/* Device activation page - without layout for full-screen experience */}
            <Route path="/activate" element={<ActivateDevicePage />} />
            {/* E14.2 (#174). The OAuth consent page, full screen like /activate: signed in, outside the shell. */}
            <Route path="/oauth/consent" element={<OAuthConsentPage />} />

            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/cards" element={<CardsPage />} />
              {/* Declared before /cards/:id would be, if that ever exists. */}
              <Route path="/cards/import" element={<ImportCardPage />} />
              {/* Renewal is NOT gated on AI availability — the wizard runs as
                  a manual edit-and-version when no OpenAI key is configured. */}
              <Route path="/cards/:id/renew" element={<RenewCardPage />} />
              {/* "Scan an ID" (Passport, ID Document); gated on AI inside the page. */}
              <Route path="/documents/scan" element={<DocumentScanPage />} />
              <Route path="/secrets" element={<SecretsPage />} />
              <Route path="/secrets/new" element={<CreateSecretPage />} />
              <Route path="/secrets/:id" element={<SecretDetailPage />} />
              <Route path="/secrets/:id/edit" element={<EditSecretPage />} />

              {/* SETTINGS (E10.3). Every card route is gated on EXACTLY the
                  permission its card declares (the API controller's string),
                  as `__tests__/config/settingsRegistry.test.ts` asserts by
                  reading this file: keep `path` and the gate's `permission`
                  adjacent. Writes are gated inside each page. */}
              <Route path="/settings" element={<UserSettingsHubPage />} />
              <Route
                path="/settings/profile"
                element={<RequirePermission permission="user_settings:read" fallback={TO_SETTINGS}><ProfileSettingsPage /></RequirePermission>}
              />
              <Route
                path="/settings/appearance"
                element={<RequirePermission permission="user_settings:read" fallback={TO_SETTINGS}><AppearanceSettingsPage /></RequirePermission>}
              />
              {/* Ownership-scoped (the platform's pat.controller.ts, bare @Auth()): no gate. */}
              <Route path="/settings/tokens" element={<UserTokensPage />} />
              {/* E14.2 (#174): the grants routes are bare @Auth() (ownership-scoped); the card hides while the server is off. */}
              <Route path="/settings/connected-apps" element={<ConnectedAppsPage />} />
              {/* E14.7 (#179): GET /api/agent-activity is secrets:read. */}
              <Route
                path="/settings/agent-activity"
                element={<RequirePermission permission="secrets:read" fallback={TO_SETTINGS}><AgentActivityPage /></RequirePermission>}
              />
              {/* #246: broker.controller bare @Auth() (ownership-scoped, like Access tokens): no gate. */}
              <Route path="/settings/broker-tokens" element={<BrokerTokensPage />} />
              <Route
                path="/settings/backups"
                element={<RequirePermission permission="secrets:read" fallback={TO_SETTINGS}><MyBackupsPage /></RequirePermission>}
              />
              <Route
                path="/settings/secret-types"
                element={<RequirePermission permission="secret_types:read" fallback={TO_SETTINGS}><SecretTypesPage /></RequirePermission>}
              />
              <Route
                path="/settings/secret-types/new"
                element={<RequirePermission permission="secret_types:read" fallback={TO_SETTINGS}><CreateSecretTypePage /></RequirePermission>}
              />
              <Route
                path="/settings/secret-types/:id/edit"
                element={<RequirePermission permission="secret_types:read" fallback={TO_SETTINGS}><EditSecretTypePage /></RequirePermission>}
              />
              <Route
                path="/settings/notifications"
                element={<RequirePermission permission="user_settings:read" fallback={TO_SETTINGS}><UserNotificationsPage /></RequirePermission>}
              />
              {/* E9.3 (#91): ownership-scoped pages of the platform exports, onboarding and user-data
                  slices. Their API routes need only `user_settings:read|write` (every role) or a bare
                  `@Auth()`, so, like Access Tokens, these routes carry no gate. */}
              <Route path="/settings/getting-started" element={<GettingStartedRoute />} />
              <Route path="/settings/data-export" element={<DataExportRoute />} />
              <Route path="/settings/danger-zone" element={<DangerZoneRoute />} />
              {/* Pre-E10.3 bookmarks: real redirects, the target route gates. */}
              <Route path="/secret-types" element={<Navigate to="/settings/secret-types" replace />} />
              <Route path="/secret-types/new" element={<Navigate to="/settings/secret-types/new" replace />} />
              <Route path="/secret-types/:id/edit" element={<SecretTypeEditRedirect />} />

              {/* The Console hub: ANY-OF, in sync with the `console` destination's
                  `anyPermission` in config/destinations.ts. */}
              <Route
                path="/admin/settings"
                element={<RequirePermission permissions={['system_settings:read', 'users:read', 'push:read', 'broadcasts:read', 'ai_config:read', 'db_backup:read', 'storage_config:read']} fallback={TO_HOME}><AdminSettingsHubPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/general"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><GeneralSettingsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/users"
                element={<RequirePermission permission="users:read" fallback={TO_HOME}><UsersPage /></RequirePermission>}
              />
              {/* E14.2 (#174): oauth_clients:read, the string oauth-clients-admin.controller enforces. Not
                  feature-gated: this is where the OAuth server is switched on. */}
              <Route
                path="/admin/settings/oauth-clients"
                element={<RequirePermission permission="oauth_clients:read" fallback={TO_HOME}><OAuthClientsPage /></RequirePermission>}
              />
              {/* E14.7 (#179): the agentAccess system settings, read with system_settings:read. */}
              <Route
                path="/admin/settings/agent-access"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><AgentAccessSettingsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/ai"
                element={<RequirePermission permission="ai_config:read" fallback={TO_HOME}><AiSettingsPage /></RequirePermission>}
              />
              {/* E8.2: the AI models and AI usage cards (feature 'ai'), beneath the AI
                  card at the paths the packaged pages link to; hidden while AI is off. */}
              <Route
                path="/admin/settings/ai/models"
                element={<RequirePermission permission="ai_config:read" fallback={TO_HOME}><RequireAiEnabled><AiModelsPage /></RequireAiEnabled></RequirePermission>}
              />
              <Route
                path="/admin/settings/ai/usage"
                element={<RequirePermission permission="ai_config:read" fallback={TO_HOME}><RequireAiEnabled><AiUsagePage /></RequireAiEnabled></RequirePermission>}
              />
              {/* E6.1 web follow-up (#84). `storage_config:read`, the string the platform's
                  storage-config controller enforces on its GET; writes need
                  `storage_config:write`, which the page gates. */}
              <Route
                path="/admin/settings/storage"
                element={<RequirePermission permission="storage_config:read" fallback={TO_HOME}><StorageConfigPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/backups"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><BackupSettingsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/maintenance"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><MaintenancePage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/doctor"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><DoctorPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/about"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><AboutPage /></RequirePermission>}
              />
              {/* E9.2 (#90). The platform telemetry slice's three pages, each gated on the exact
                  string its controller enforces: `telemetry:read` for the settings page (saving
                  needs `telemetry:write`, which the PAGE gates), `telemetry:query` for the Explorer
                  and the Dashboard. The settings page is NOT behind `RequireTelemetryEnabled`: it
                  is where telemetry is switched on. The other two are, matching `feature:
                  'telemetry'` on their cards. */}
              <Route
                path="/admin/settings/telemetry"
                element={<RequirePermission permission="telemetry:read" fallback={TO_HOME}><TelemetrySettingsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/telemetry/explorer"
                element={<RequirePermission permission="telemetry:query" fallback={TO_HOME}><RequireTelemetryEnabled><TelemetryExplorerPage /></RequireTelemetryEnabled></RequirePermission>}
              />
              <Route
                path="/admin/settings/telemetry/dashboard"
                element={<RequirePermission permission="telemetry:query" fallback={TO_HOME}><RequireTelemetryEnabled><TelemetryDashboardPage /></RequireTelemetryEnabled></RequirePermission>}
              />
              <Route
                path="/admin/settings/email"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><EmailSettingsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/push"
                element={<RequirePermission permission="push:read" fallback={TO_HOME}><PushConfigPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/broadcasts"
                element={<RequirePermission permission="broadcasts:read" fallback={TO_HOME}><BroadcastsPage /></RequirePermission>}
              />
              <Route
                path="/admin/settings/db-backup"
                element={<RequirePermission permission="db_backup:read" fallback={TO_HOME}><DbBackupSettingsPage /></RequirePermission>}
              />
              {/* #257. The software update page: `software_update:read`, the string the platform's
                  software update controller enforces for its reads. Starting, checking and cancelling need
                  software_update:write; the page disables those controls, the route gate is reachability. */}
              <Route
                path="/admin/settings/software-update"
                element={<RequirePermission permission="software_update:read" fallback={TO_HOME}><SoftwareUpdatePage /></RequirePermission>}
              />
              {/* E9.3 (#91). The Setup guide: `system_settings:read`, the string the platform adds the admin
                  block of GET /api/onboarding for. The factory reset: `system:factory_reset`, the string its
                  controller enforces (Admin only). */}
              <Route
                path="/admin/settings/setup"
                element={<RequirePermission permission="system_settings:read" fallback={TO_HOME}><SetupGuideRoute /></RequirePermission>}
              />
              <Route
                path="/admin/settings/factory-reset"
                element={<RequirePermission permission="system:factory_reset" fallback={TO_HOME}><FactoryResetRoute /></RequirePermission>}
              />
              <Route path="/admin" element={<Navigate to="/admin/settings" replace />} />
              <Route path="/admin/users" element={<Navigate to="/admin/settings/users" replace />} />
              <Route path="/media" element={<MediaFoldersPage />} />
              <Route path="/media/new-folder" element={<CreateFolderPage />} />
              <Route path="/media/:folderId/edit" element={<EditFolderPage />} />
              <Route path="/media/:folderId/upload" element={<MediaUploadPage />} />
              <Route path="/media/:folderId/:fileId/rename" element={<RenameMediaFilePage />} />
              <Route path="/media/:folderId/:fileId" element={<MediaPlayerPage />} />
              <Route path="/media/:folderId" element={<MediaFolderPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

/**
 * The tree, outermost first: `ShellRoot` (the Vault themes, the viewer's
 * light / dark / system choice, CssBaseline), the platform's identity
 * providers (the session over Vault's one HTTP client, the identity pages'
 * adapters), the AI config (`GET /api/ai/config` once signed in; the `ai`
 * feature), the telemetry config and adapters, the platform host the packaged
 * pages read (Vault's client, the signed-in viewer, the theme setter), and the
 * AI pages' adapters (Vault's spinner). The shell itself is
 * `components/common/Layout.tsx`, the layout route below.
 *
 * No preferences provider is mounted on purpose (#153): the rail's collapse
 * (`navigation`) and every table's layout (`dataTables`) take the platform
 * defaults, which keep them in `/api/user-settings` through the host's client.
 */
const vaultOAuthServerApi = createOAuthServerApi(vaultPlatformApi);

export default function App() {
  return (
    <ShellRoot themes={VAULT_THEMES}>
      <IdentityProviders>
        {/* E14.2 (#174): one probe per signed-in user of whether the OAuth server is on (the `oauthServer`
            settings feature); above the platform host like the AI and telemetry answers. */}
        <OAuthServerStatusProvider api={vaultOAuthServerApi}>
        <VaultAiConfigProvider>
          {/* ABOVE the platform host: the `telemetry` settings feature the host reads is this answer
              (`GET /api/telemetry/config`, fetched once the session is authenticated). */}
          <AppTelemetryConfigProvider>
            <TelemetryWebAdaptersProvider adapters={appTelemetryAdapters}>
              <VaultPlatformHostProvider>
                <AiWebAdaptersProvider adapters={vaultAiAdapters}>
                  <AppRoutes />
                </AiWebAdaptersProvider>
              </VaultPlatformHostProvider>
            </TelemetryWebAdaptersProvider>
          </AppTelemetryConfigProvider>
        </VaultAiConfigProvider>
        </OAuthServerStatusProvider>
      </IdentityProviders>
    </ShellRoot>
  );
}
