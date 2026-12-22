'use client';

import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Plus, Search, Table2, Pencil, X } from 'lucide-react';
import { chapterName, groupMembers, termLabel, type Member } from '@/features/committee/directory';
import type { OwnershipScope } from '@/features/access/workspacePolicy';
import { AdminLink } from './AdminNavigationContext';
import { CommitteeStatusCell } from './CommitteeStatusCell';
import { SectionToolbar } from './SectionToolbar';
import './committeeDirectory.css';

const base = '/admin/collections/committee';

function Portrait({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  const initials = member.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  return <span className="cd-avatar" aria-hidden="true">
    {member.portrait && !failed
      // eslint-disable-next-line @next/next/no-img-element
      ? <img src={member.portrait} loading="lazy" alt="" onError={() => setFailed(true)} />
      : initials.toUpperCase()}
  </span>;
}

function Profile({ member, editable }: { member: Member; editable: boolean }) {
  const href = base + '/' + member.id;
  return <li className="cd-member">
    <AdminLink href={href} className="cd-identity"><Portrait member={member} />
      <span><strong>{member.name}</strong>{member.university && <small>{member.university}</small>}</span>
    </AdminLink>
    <span className="cd-role">{member.role}</span>
    {editable ? <CommitteeStatusCell cellData={member.publication}
      rowData={{ id: member.id, name: member.name, owningScope: member.chapter }} /> :
      <span className="cd-read-status">{member.publication.status === 'published' ? 'Published' : 'Draft'}
        {member.publication.hasChanges && ' · Unpublished changes'}</span>}
    <AdminLink href={href} className="cd-edit" aria-label={(editable ? 'Edit ' : 'View ') + member.name}>
      {editable ? <><Pencil size={14} /> Edit</> : 'View'}
    </AdminLink>
  </li>;
}

export function CommitteeDirectory({ members, editable }: { members: Member[]; editable: OwnershipScope[] }) {
  const terms = [...new Set(members.map(m => m.year))].sort().reverse();
  const [year, setYear] = useState(terms[0] ?? '');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const groups = groupMembers(members, year, search, status);
  const count = groups.reduce((sum, g) => sum + g.count, 0);
  const matching = Boolean(search.trim() || status);
  const expandedAt = (scope: OwnershipScope, index: number) => open[scope] ?? (matching || index === 0);
  const allOpen = groups.every((group, i) => expandedAt(group.scope, i));
  function reset() { setSearch(''); setStatus(''); setOpen({}); }
  return <section className="committee-directory">
    <SectionToolbar collection="committee" actions={<a href="/committee" target="_blank" rel="noopener noreferrer">View public committee <ArrowUpRight size={16} /></a>}>
      <strong>Committee</strong>
    </SectionToolbar>
    <div className="cd-heading">
      <h1>Committee members</h1>
      <div>
        {terms.length > 0 && <select aria-label="Committee term" value={year} onChange={e => {setYear(e.target.value); reset();}}>
          {terms.map(t => <option key={t} value={t}>{termLabel(t)}</option>)}
        </select>}
        {editable.length > 0 && <AdminLink className="cd-add" href={base + '/create'}><Plus size={17} /> Add member</AdminLink>}
      </div>
    </div>
    <div className="cd-controls">
      <label><Search size={18} /><input type="search" aria-label="Search committee" placeholder="Search members, roles, departments or chapters"
        value={search} onChange={e => { setSearch(e.target.value); setOpen({}); }} /></label>
      <div role="group" aria-label="Visibility">
        {['','published','draft'].map((v,i) => <button key={v} type="button" aria-pressed={status === v}
          onClick={() => {setStatus(v); setOpen({});}}>{['All','Published','Drafts'][i]}</button>)}
      </div>
    </div>
    <div className="cd-summary">
      <span aria-live="polite">{count} {count === 1 ? 'member' : 'members'} · {groups.length} {groups.length === 1 ? 'chapter' : 'chapters'}</span>
      {groups.length > 1 && <button type="button" onClick={() => setOpen(Object.fromEntries(groups.map(g => [g.scope, !allOpen])))}>
        {allOpen ? 'Collapse all' : 'Expand all'}
      </button>}
      <AdminLink href={base + '?mode=table'}><Table2 size={15} /> Table &amp; bulk actions</AdminLink>
    </div>
    {!count && <div className="cd-empty">{matching ? <>No matching members. <button onClick={reset}><X size={14} /> Clear filters</button></> : 'No committee members yet.'}</div>}
    {groups.map(({ scope, teams, count, drafts }, index) => {
      const expanded = expandedAt(scope, index);
      const canEdit = editable.includes(scope);
      return <section className="cd-chapter" key={scope}>
        <h2><button type="button" aria-expanded={expanded} aria-controls={'chapter-' + scope}
          onClick={() => setOpen({ ...open, [scope]: !expanded })}>
          <ChevronDown size={18} /><strong>{chapterName(scope)}</strong>
          <span>{count} {count === 1 ? 'member' : 'members'}</span>
          <small>{count - drafts} published{drafts > 0 && <em> · {drafts} {drafts === 1 ? 'draft' : 'drafts'}</em>}</small>
        </button></h2>
        <div id={'chapter-' + scope} hidden={!expanded}>
          {expanded && teams.map(team => <section key={team.value}>
            <h3>{team.label} <span>{team.entries.length}</span></h3>
            <ul>{team.entries.map(member => <Profile key={member.id} member={member} editable={canEdit} />)}</ul>
          </section>)}
          {canEdit && <AdminLink className="cd-inline" href={base + '/create?branch=' + scope}>
            <Plus size={16} /> Add member to {chapterName(scope)}
          </AdminLink>}
        </div>
      </section>;
    })}
  </section>;
}
