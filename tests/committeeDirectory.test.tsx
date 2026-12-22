// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CommitteeDirectory } from '@/components/admin/CommitteeDirectory';
import { groupMembers, type Member } from '@/features/committee/directory';

vi.mock('@payloadcms/ui', () => ({ useAuth: () => ({ permissions: {} }) }));
vi.mock('@/components/admin/CommitteeStatusCell', () => ({
  CommitteeStatusCell: ({ rowData }: { rowData: Member }) => <button>Publish {rowData.name}</button>,
}));
const profile: Member = {
  id: 1,
  name: 'Amy',
  role: 'Director',
  university: '',
  chapter: 'National',
  department: 'cares',
  year: '2026/2027',
  publication: { status: 'published', hasChanges: true },
};
const members: Member[] = [
  profile,
  { ...profile, id: 2, name: 'John', chapter: 'QLD', publication: { status: 'draft', hasChanges: false } },
  { ...profile, id: 3, name: 'Sue', year: '2025/2026' },
];
afterEach(cleanup);
it('separates departments by chapter and term while retaining unexpected departments', () => {
  const groups = groupMembers(
    [...members, { ...profile, id: 4, department: 'legacy' }],
    profile.year,
    '',
    '',
  );
  expect(groups.map((g) => [g.scope, g.count, g.drafts])).toEqual([
    ['National', 2, 0],
    ['QLD', 1, 1],
  ]);
  expect(groups[0].teams[1].value).toBe('unassigned');
  expect(groupMembers(members, profile.year, 'cares', 'draft').map((g) => g.scope)).toEqual(['QLD']);
});
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
it('scopes edits to the permitted chapter and keeps folds independent while searching', () => {
  render(<CommitteeDirectory members={members} editable={['QLD']} trash />);
  expect(screen.getByLabelText('Chapter overview')).toBeTruthy();
  expect(screen.queryByLabelText('Add chapter')).toBeNull();
  const input = screen.getByRole('searchbox');
  fireEvent.change(input, { target: { value: 'cares' } });
  expect(screen.queryByText('Publish Amy')).toBeNull();
  expect(screen.queryByLabelText('More actions for Amy')).toBeNull();
  expect(screen.getByText('Publish John')).toBeTruthy();
  expect(screen.queryByLabelText('Add member to MASCA National Cares')).toBeNull();
  const team = screen.getAllByRole('button', { name: /^Cares/ })[0];
  fireEvent.click(team);
  expect(team.getAttribute('aria-expanded')).toBe('false');
  expect(screen.getAllByRole('button', { name: /^Cares/ })[1].getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(screen.getByText('Collapse all'));
  expect(
    screen
      .getAllByRole('button', { name: /^Cares/ })
      .every((b) => b.getAttribute('aria-expanded') === 'false'),
  ).toBe(true);
  fireEvent.click(screen.getByText('Expand all'));
  fireEvent.click(team);
  fireEvent.change(input, { target: { value: 'amy' } });
  expect(team.getAttribute('aria-expanded')).toBe('true');
  fireEvent.change(input, { target: { value: '' } });
  expect(screen.getByLabelText('Chapter overview')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Chapter'), { target: { value: 'QLD' } });
  expect(screen.queryByText('Amy')).toBeNull();
  fireEvent.change(screen.getByLabelText('Committee term'), { target: { value: '2025/2026' } });
  fireEvent.click(screen.getByRole('button', { name: /^MASCA National,/ }));
  expect(screen.getByText('Sue')).toBeTruthy();
});
it('prefills the selected department and saves drafts with a name and role', async () => {
  Object.assign(HTMLDialogElement.prototype, { showModal: vi.fn(), close: vi.fn() });
  const api = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ doc: { id: 10 } }) });
  vi.stubGlobal('fetch', api);
  try {
    render(<CommitteeDirectory members={members} editable={['National', 'QLD']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add member' }));
    const select = screen.getByLabelText('Member chapter') as HTMLSelectElement;
    expect(select.value).toBe('');
    expect(select.required).toBe(true);
    fireEvent.click(screen.getByLabelText('Close'));
    fireEvent.click(screen.getByRole('button', { name: /^MASCA QLD,/ }));
    fireEvent.click(screen.getByLabelText('Add member to MASCA QLD Cares'));
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Name' } });
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Chair' } });
    fireEvent.click(screen.getByText('Save & add another'));
    await screen.findAllByText('Test Name saved as a draft.');
    expect(api.mock.calls[0][0]).toContain('draft=true');
    expect(JSON.parse(api.mock.calls[0][1].body)).toMatchObject({
      name: 'Test Name',
      role: 'Chair',
      department: 'cares',
      owningScope: 'QLD',
      year: '2026/2027',
      _status: 'draft',
    });
    expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('');
  } finally {
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    vi.unstubAllGlobals();
  }
});
it('opens one profile card for all fields, keeping status and delete independent', async () => {
  Object.assign(HTMLDialogElement.prototype, { showModal: vi.fn(), close: vi.fn() });
  const api = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ doc: { id: 1 } }) });
  vi.stubGlobal('fetch', api);
  try {
    render(<CommitteeDirectory members={[profile]} editable={['National']} trash />);
    fireEvent.click(screen.getByRole('button', { name: /^MASCA National,/ }));
    expect(screen.queryByLabelText('Edit role for Amy')).toBeNull();
    fireEvent.click(screen.getByText('Publish Amy'));
    expect(screen.queryByLabelText('Full name')).toBeNull();
    const more = screen.getByRole('button', { name: 'More actions for Amy' });
    fireEvent.click(more);
    expect(screen.queryByText('Delete profile?')).toBeNull();
    const item = screen.getByRole('menuitem', { name: 'Delete profile…' });
    fireEvent.keyDown(item, { key: 'Escape' });
    expect(document.activeElement).toBe(more);
    fireEvent.click(more);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete profile…' }));
    expect(screen.getByText('Delete profile?')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Close'));
    expect(api).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Director'));
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Chair' } });
    fireEvent.change(screen.getByLabelText('Department'), { target: { value: 'unites' } });
    fireEvent.click(screen.getByText('Save draft'));
    await screen.findByText('Amy saved as a draft.');
    expect(api).toHaveBeenCalledTimes(1);
    const url = new URL(api.mock.calls[0][0], 'https://example.test');
    expect(url.pathname).toBe('/api/committee/1');
    expect(url.searchParams.get('draft')).toBe('true');
    expect(JSON.parse(api.mock.calls[0][1].body)).toMatchObject({
      role: 'Chair',
      department: 'unites',
      _status: 'draft',
    });
  } finally {
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    vi.unstubAllGlobals();
  }
});

it('offers only empty permitted chapters for setup and prefills the first member', () => {
  Object.assign(HTMLDialogElement.prototype, { showModal: vi.fn(), close: vi.fn() });
  try {
    render(
      <CommitteeDirectory
        members={members}
        editable={['National', 'QLD', 'VIC', 'NSW', 'SA', 'TAS', 'WA', 'ACT', 'NT']}
      />,
    );
    const picker = screen.getByLabelText('Add chapter') as HTMLSelectElement;
    expect(picker.options).toHaveLength(8);
    expect(picker.textContent).not.toContain('MASCA QLD');
    expect(picker.textContent).toContain('MASCA NT');
    fireEvent.change(picker, { target: { value: 'NT' } });
    expect(screen.queryByText('Amy')).toBeNull();
    fireEvent.click(screen.getByText('Add first member'));
    expect((document.querySelector('dialog select[name=chapter]') as HTMLSelectElement).value).toBe('NT');
    fireEvent.click(screen.getByLabelText('Close'));
    fireEvent.click(screen.getByRole('button', { name: /All chapters/ }));
    fireEvent.click(screen.getByRole('button', { name: /^MASCA National,/ }));
    expect(screen.getByText('Amy')).toBeTruthy();
    expect((screen.getByLabelText('Chapter') as HTMLSelectElement).value).toBe('National');
  } finally {
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
  }
});

it('keeps a full committee compact and lets search bypass both levels', () => {
  const full = Array.from({ length: 40 }, (_, i) => ({
    ...profile,
    id: 100 + i,
    name: 'Member ' + i,
    department: i % 2 ? 'chairs' : 'cares',
  }));
  render(<CommitteeDirectory members={[...members, ...full]} editable={['National', 'QLD']} />);
  expect(screen.queryByText('Amy')).toBeNull();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Amy' } });
  expect(screen.getByLabelText('Edit profile for Amy')).toBeTruthy();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: /MASCA National, 2 departments, 41 members/ }));
  const team = screen.getByRole('button', { name: /^Cares/ });
  expect(team.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(team);
  expect(team.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /All chapters/ }));
  fireEvent.change(screen.getByLabelText('Visibility'), { target: { value: 'draft' } });
  expect(screen.getByLabelText('Edit profile for John')).toBeTruthy();
});

it('shows only National profiles, terms and actions during the National rollout', async () => {
  Object.assign(HTMLDialogElement.prototype, { showModal: vi.fn(), close: vi.fn() });
  const api = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ doc: { id: 10 } }) });
  vi.stubGlobal('fetch', api);
  try {
    const stateOnlyTerm = { ...members[1], id: 8, year: '2027/2028' };
    render(<CommitteeDirectory nationalOnly members={[...members, stateOnlyTerm]} editable={['National', 'QLD']} />);
    expect(screen.getByRole('heading', { name: 'MASCA National' })).toBeTruthy();
    expect(screen.queryByText('2027/2028')).toBeNull();
    expect(screen.queryByLabelText('Chapter')).toBeNull();
    expect(screen.queryByLabelText('Add chapter')).toBeNull();
    expect(screen.queryByText('All chapters')).toBeNull();
    expect(screen.getByText('Amy')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'John' } });
    expect(screen.getByText('No matching members.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Committee term'), { target: { value: '2025/2026' } });
    expect(screen.getByText('Sue')).toBeTruthy();
    fireEvent.click(screen.getByText('Add member'));
    expect(screen.queryByLabelText('Member chapter')).toBeNull();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Name' } });
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Chair' } });
    fireEvent.click(screen.getByText('Save draft'));
    await screen.findByText('Test Name saved as a draft.');
    expect(JSON.parse(api.mock.calls[0][1].body)).toMatchObject({
      owningScope: 'National', year: '2025/2026', _status: 'draft',
    });
  } finally {
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    vi.unstubAllGlobals();
  }
});

it('keeps the empty National directory read-only for state editors', () => {
  render(<CommitteeDirectory nationalOnly members={[members[1]]} editable={['QLD']} />);
  expect(screen.getByText('No members here yet.')).toBeTruthy();
  expect(screen.queryByText('John')).toBeNull();
  expect(screen.queryByText(/Add .*member/)).toBeNull();
  expect(screen.queryByLabelText('Chapter')).toBeNull();
});
