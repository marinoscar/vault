import { CLI_NAME } from '@app/shared';
import { SoftwareUpdateModule } from '@marinoscar/platform-api/software-update';

import { jobsModule } from '../jobs/jobs.config';
import { SoftwareUpdateHostModule } from './software-update-host.module';

// =============================================================================
// Vault's software update slice (issue #257)
// =============================================================================
//
// `/api/admin/software-update` (`software_update:read|write`, admin only), the
// server-only jobs `software_update.prepare` and `software_update.reconcile`,
// from `@marinoscar/platform-api/software-update`. The API never runs the
// update: it records a run, optionally takes a database backup, and drops a
// signed request into the spool the host runner (`vault deploy runner`) reads.
// The spool directory and the shared secret come from `UPDATE_SPOOL_DIR` and
// `UPDATE_RUNNER_SECRET` (compose wiring written by `vault deploy install|update`);
// without them the page reports "not configured". The CLI name in the install
// hint is the app identity's `cliName` (`vault`).
// =============================================================================

export const softwareUpdateModule = SoftwareUpdateModule.forRoot({
  cliName: CLI_NAME,
  imports: [jobsModule, SoftwareUpdateHostModule],
});
