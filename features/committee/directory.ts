import { ownershipScopes, type OwnershipScope } from '../access/workspacePolicy';
import { COMMITTEE_DEPARTMENT_GROUPS } from '../../utils/committeeDepartments.js';
import type { CommitteePublicationStatus } from './committeeStatusField';

export type Member = {
  id: number;
  name: string;
  role: string;
  university: string;
  course?: string;
  bio?: string;
  linkedin?: string;
  deleted?: boolean;
  chapter: OwnershipScope;
  department: string;
  year: string;
  portrait?: string;
  publication: CommitteePublicationStatus;
};

export const chapterName = (scope: OwnershipScope) => 'MASCA ' + scope;
export const termLabel = (year: string) => year || 'Missing term';

export function groupMembers(members: Member[], term: string, search: string, visibility: string) {
  const query = search.trim().toLowerCase();
  const departments = COMMITTEE_DEPARTMENT_GROUPS;
  return ownershipScopes.flatMap(scope => {
    const pool = members.filter(m => m.chapter === scope && m.year === term);
    const teams = departments.flatMap(({ value, label }) => {
      const entries = pool.filter(m => {
        const department = departments.some(d => d.value === m.department) ? m.department : 'unassigned';
        return department === value && (!visibility || m.publication.status === visibility)
          && [m.name, m.role, m.university, label, chapterName(scope)].join(' ').toLowerCase().includes(query);
      });
      return entries.length ? [{ label, value, entries }] : [];
    });
    const rows = teams.flatMap(t => t.entries);
    return rows.length ? [{ scope, teams, count: rows.length, drafts: rows.filter(m => m.publication.status === 'draft').length }] : [];
  });
}
