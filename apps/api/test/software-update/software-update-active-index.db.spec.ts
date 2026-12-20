// =============================================================================
// Real-Postgres test: the database is the single-active-update arbiter (#257)
// =============================================================================
//
// `software_update_runs_active_uniq_idx` is a PARTIAL UNIQUE index on the
// constant expression `(true)`, restricted to the active statuses. It exists
// only in migration SQL (the platform's `0044_add_software_update_runs`,
// installed as `20261207043119_add_software_update_runs`), so nothing in the
// Prisma schema proves it is applied. Now that Vault mounts the software-update
// slice, the slice relies on it to refuse a second update (409
// `SOFTWARE_UPDATE_ACTIVE`).
//
// A `*.db.spec.ts`: run by `npm run test:db` against a throwaway database owned
// by the ordinary application role, skipped without a reachable Postgres superuser.
// =============================================================================

import { PrismaClient } from '@prisma/client';

import {
  findAdminCredentials,
  provisionAppRoleDatabase,
  type AppRoleDatabase,
} from '../helpers/app-role-database.helper';

const admin = findAdminCredentials();
const describeWithDb = admin ? describe : describe.skip;

const INDEX_NAME = 'software_update_runs_active_uniq_idx';

describeWithDb('the single-active-update index (real Postgres)', () => {
  let deployment: AppRoleDatabase;
  let a: PrismaClient;
  let b: PrismaClient;

  const row = (status: string) => ({ status, credentialKind: 'test.software-update-index' });

  beforeAll(async () => {
    deployment = await provisionAppRoleDatabase(admin!);
    a = deployment.prismaClient();
    b = deployment.prismaClient();
    await Promise.all([a.$connect(), b.$connect()]);
  }, 120_000);

  afterEach(async () => {
    await a.softwareUpdateRun.deleteMany({});
  });

  afterAll(async () => {
    await Promise.all([a?.$disconnect(), b?.$disconnect()]);
    await deployment?.drop();
  });

  it('is applied as a UNIQUE partial expression index over the active statuses', async () => {
    const rows = await a.$queryRaw<Array<{ indexdef: string }>>`
      SELECT indexdef FROM pg_indexes
      WHERE tablename = 'software_update_runs' AND indexname = ${INDEX_NAME}
    `;
    expect(rows).toHaveLength(1);
    expect(rows[0].indexdef).toContain('UNIQUE INDEX');
    expect(rows[0].indexdef).toContain('true');
    for (const status of ['queued', 'backing_up', 'handed_off', 'running']) {
      expect(rows[0].indexdef).toContain(status);
    }
  });

  it.each([
    ['queued', 'running'],
    ['backing_up', 'queued'],
    ['handed_off', 'handed_off'],
    ['running', 'backing_up'],
  ])('refuses a %s run while a %s run is active (across statuses)', async (first, second) => {
    await a.softwareUpdateRun.create({ data: row(first) });
    await expect(b.softwareUpdateRun.create({ data: row(second) })).rejects.toMatchObject({ code: 'P2002' });
  });

  it('lets exactly one of two concurrent active inserts win', async () => {
    const results = await Promise.allSettled([
      a.softwareUpdateRun.create({ data: row('queued') }),
      b.softwareUpdateRun.create({ data: row('queued') }),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);
  });

  it('does not let a finished run block a new active one, nor limit finished runs', async () => {
    await a.softwareUpdateRun.create({ data: row('succeeded') });
    await a.softwareUpdateRun.create({ data: row('failed') });
    await a.softwareUpdateRun.create({ data: row('queued') });
    await expect(b.softwareUpdateRun.create({ data: row('running') })).rejects.toMatchObject({ code: 'P2002' });
  });

  it('frees the slot once the active run finishes', async () => {
    const active = await a.softwareUpdateRun.create({ data: row('running') });
    await a.softwareUpdateRun.update({ where: { id: active.id }, data: { status: 'succeeded' } });
    await expect(b.softwareUpdateRun.create({ data: row('queued') })).resolves.toMatchObject({ status: 'queued' });
  });
});
