import { expect, it } from 'vitest';
import type { Access, PayloadRequest } from 'payload';
import { configureWorkspace } from '@/features/access/configureWorkspace';
import { areaScopes } from '@/features/dashboard/teamDashboard';
import type { ApprovedAccount } from '@/features/access/workspacePolicy';

const published = { _status: { equals: 'published' } };
const national = { owningScope: { equals: 'National' } };
const [committee, events] = configureWorkspace([
  { slug: 'committee', fields: [], access: { read: () => published } },
  { slug: 'events', fields: [] },
]);
const access = committee.access!;
const admin: ApprovedAccount = {
  email: 'admin@masca.org.au', role: 'administrator', status: 'active', grants: [],
};
const args = (user: ApprovedAccount | null): Parameters<Access>[0] => ({
  req: { user, query: { branch: 'QLD' } } as unknown as PayloadRequest,
});

it('restricts lists, bulk operations and history to National and keeps drafts private', async () => {
  expect(await access.read!(args(null))).toEqual({ and: [national, published] });
  expect(await access.read!(args(admin))).toEqual(national);
  expect(await access.readVersions!(args(admin))).toEqual({ 'version.owningScope': { equals: 'National' } });
  expect(await access.update!(args(admin))).toEqual(national);
  expect(await access.delete!(args(admin))).toEqual(national);
  expect(await access.create!(args(admin))).toBe(true);
  expect(areaScopes(admin, 'committee', 'all')).toEqual(['National']);
  expect(areaScopes(admin, 'committee', 'QLD')).toEqual([]);
  expect(areaScopes(admin, 'events', 'QLD')).toEqual(['QLD']);
  expect(await events.access!.update!(args(admin))).toBe(true);
});

it('does not convert a state grant into National edit access', async () => {
  const state = args({ ...admin, role: 'editor', grants: [{ area: 'committee', scope: 'QLD' }] });
  expect(await access.create!(state)).toBe(false);
  expect(await access.update!(state)).toBe(false);
  expect(await access.delete!(state)).toBe(false);
});

it('rejects direct writes for a state or a move between chapters', () => {
  const hook = committee.hooks!.beforeChange!.at(-1)!;
  const save = (owningScope: string, original?: string) => hook({
    ...args(admin), data: { owningScope }, originalDoc: original ? { owningScope: original } : undefined,
    operation: original ? 'update' : 'create', context: {},
  } as unknown as Parameters<typeof hook>[0]);
  expect(() => save('QLD')).toThrow(/National/);
  expect(() => save('National', 'QLD')).toThrow(/National/);
  expect(() => save('VIC', 'National')).toThrow(/National/);
  expect(save('National')).toEqual({ owningScope: 'National' });
});
