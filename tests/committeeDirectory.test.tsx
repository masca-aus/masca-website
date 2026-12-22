// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CommitteeDirectory } from '@/components/admin/CommitteeDirectory';
import { groupMembers, type Member } from '@/features/committee/directory';

vi.mock('@/components/admin/CommitteeStatusCell', () => ({
  CommitteeStatusCell: ({ rowData }: { rowData: Member }) => <button>Publish {rowData.name}</button>,
}));
const profile: Member = {
  id: 1, name: 'Amy', role: 'Director', university: '', chapter: 'National',
  department: 'cares', year: '2026/2027', publication: { status: 'published', hasChanges: true },
};
const members: Member[] = [
  profile,
  { ...profile, id: 2, name: 'John', chapter: 'QLD', publication: { status: 'draft', hasChanges: false } },
  { ...profile, id: 3, name: 'Sue', year: '2025/2026' },
];
afterEach(cleanup);
it('separates departments by chapter and term while retaining unexpected departments', () => {
  const groups = groupMembers([...members, { ...profile, id: 4, department: 'legacy' }], profile.year, '', '');
  expect(groups.map(g => [g.scope, g.count, g.drafts])).toEqual([['National', 2, 0], ['QLD', 1, 1]]);
  expect(groups[0].teams[1].value).toBe('unassigned');
  expect(groupMembers(members, profile.year, 'cares', 'draft').map(g => g.scope)).toEqual(['QLD']);
});
it('allows actions only in editable chapters and opens search matches', () => {
  render(<CommitteeDirectory members={members} editable={['QLD']} />);
  expect(screen.queryByText('Publish Amy')).toBeNull();
  expect(screen.queryByText('John')).toBeNull();
  fireEvent.click(screen.getByText('Expand all'));
  expect(screen.getByText('Publish John')).toBeTruthy();
  expect(screen.getByText('Add member to MASCA QLD').getAttribute('href')).toContain('branch=QLD');
  fireEvent.click(screen.getByText('Collapse all'));
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'john' } });
  expect(screen.getByText('John')).toBeTruthy();
  expect(screen.queryByText('Amy')).toBeNull();
  fireEvent.change(screen.getByLabelText('Committee term'), { target: { value: '2025/2026' } });
  expect(screen.getByText('Sue')).toBeTruthy();
});
