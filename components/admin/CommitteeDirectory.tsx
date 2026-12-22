'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CommitteePanel, type Panel, saveProfile } from './CommitteePanel';
import {
  BriefcaseBusiness,
  FileText,
  HeartHandshake,
  Megaphone,
  Users,
  Wallet,
  PanelTop,
  type LucideIcon,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Table2,
  Landmark,
  Trash2,
} from 'lucide-react';
import { chapterName, groupMembers, termLabel, type Member } from '@/features/committee/directory';
import { ownershipScopes, type OwnershipScope } from '@/features/access/workspacePolicy';
import { AdminLink } from './AdminNavigationContext';
import { EventActionMenu } from './EventActionMenu';
import { CommitteeStatusCell } from './CommitteeStatusCell';
import { SectionToolbar } from './SectionToolbar';
import './committeeDirectory.css';

const base = '/admin/collections/committee';

const teamIcons: Record<string, LucideIcon> = {
  chairs: Landmark,
  secretariat: FileText,
  treasury: Wallet,
  careers: BriefcaseBusiness,
  cares: HeartHandshake,
  amplifies: Megaphone,
  unites: Users,
};

function Portrait({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  const initials = member.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
  return (
    <span className="cd-avatar" aria-hidden="true">
      {member.portrait && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={member.portrait} loading="lazy" alt="" onError={() => setFailed(true)} />
      ) : (
        initials.toUpperCase()
      )}
    </span>
  );
}

type Props = { members: Member[]; editable: OwnershipScope[]; trash?: boolean; nationalOnly?: boolean };

export function CommitteeDirectory({ members: profiles, editable: scopes, trash, nationalOnly }: Props) {
  const members = nationalOnly ? profiles.filter((m) => m.chapter === 'National') : profiles;
  const editable = nationalOnly ? scopes.filter((s) => s === 'National') : scopes;
  const router = useRouter();
  const [refreshing, start] = useTransition();
  const terms = [...new Set(members.map((m) => m.year))].sort().reverse();
  const [year, setYear] = useState(terms[0] ?? '');
  const [scope, setScope] = useState<string>('');
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState('');
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const [matches, setMatches] = useState<Record<string, boolean>>({});
  const [panel, setPanel] = useState<Panel>();
  const [notice, setNotice] = useState<{ text: string; undo?: Member }>();
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState('');
  const roster = members.filter((m) => !m.deleted);
  const deleted = members.filter((m) => m.deleted && editable.includes(m.chapter));
  const groups = groupMembers(roster, year, '', '');
  const count = groups.reduce((n, g) => n + g.count, 0);
  const available = ownershipScopes
    .map((value) => ({
      value,
      label: chapterName(value),
      count: groups.find((g) => g.scope === value)?.count ?? 0,
    }))
    .filter((c) => nationalOnly ? c.value === 'National' : c.count || editable.includes(c.value));
  const inactive = available.filter((c) => !c.count);
  const inTrash = scope === 'trash' && !!trash && !!deleted.length;
  const active = inTrash ? undefined : available.find((c) => c.value === (nationalOnly ? 'National' : scope));
  const selected = active?.value ?? (inTrash ? 'trash' : '');
  const filtering = Boolean(query.trim() || visibility);
  const overview = !selected && !filtering && groups.length > 0;
  const current = groups.find((g) => g.scope === selected);
  const shown = (filtering ? groupMembers(roster, year, query, visibility) : groups).filter(
    (g) => !selected || selected === g.scope,
  );
  const selectedScope = selected && !inTrash ? editable.find((s) => s === selected) : editable[0];
  const collapsed = filtering ? matches : folds;
  const setCollapsed = filtering ? setMatches : setFolds;
  const teamKey = (chapter: string, team: string) => ['cd', year, chapter, team].join('-');
  const visibleKeys = shown.flatMap((g) => g.teams.map((t) => teamKey(g.scope, t.value)));
  const isFolded = (key: string) => collapsed[key] ?? (!filtering && visibleKeys.length > 1);
  const allClosed = visibleKeys.every(isFolded);
  function toggleAll() {
    setCollapsed((prev) => ({ ...prev, ...Object.fromEntries(visibleKeys.map((key) => [key, !allClosed])) }));
  }
  function choose(next: string) {
    setScope(next);
    setQuery('');
    setVisibility('');
    setMatches({});
    setNotice(undefined);
    setError('');
  }
  function refresh() {
    start(() => router.refresh());
  }
  async function restore(m: Member) {
    setRestoring(true);
    setError('');
    try {
      await saveProfile(m.id, { deletedAt: null, _status: 'draft' }, 'restore');
      choose(m.chapter);
      setYear(m.year);
      setFolds((prev) => ({ ...prev, [['cd', m.year, m.chapter, m.department].join('-')]: false }));
      setNotice({ text: m.name + ' restored as a draft.' });
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRestoring(false);
    }
  }
  function add(chapter: OwnershipScope | undefined, department = 'unassigned') {
    setPanel({ kind: 'add', chapter, department, year });
  }
  const visibleMembers = shown.flatMap((g) =>
    g.teams.flatMap((t) =>
      isFolded(teamKey(g.scope, t.value)) ? [] : t.entries.filter((m) => editable.includes(m.chapter)),
    ),
  );
  const showUniversity = shown.some((g) => g.teams.some((t) => t.entries.some((m) => m.university)));
  function profile(m: Member) {
    const canEdit = editable.includes(m.chapter);
    const open = () => setPanel({ kind: 'edit', member: m });
    const info = (
      <>
        <Portrait member={m} />
        <strong>{m.name}</strong>
        <span className="cd-role">{m.role}</span>
        {showUniversity && <span className="cd-university">{m.university}</span>}
      </>
    );
    return (
      <li className="cd-member" key={m.id}>
        {canEdit ? (
          <button
            type="button"
            className="cd-person"
            aria-label={'Edit profile for ' + m.name}
            onClick={open}
          >
            {info}
          </button>
        ) : (
          <AdminLink className="cd-person" href={base + '/' + m.id}>
            {info}
          </AdminLink>
        )}
        {canEdit ? (
          <CommitteeStatusCell
            cellData={m.publication}
            rowData={{ id: m.id, name: m.name, owningScope: m.chapter }}
            onEdit={open}
          />
        ) : (
          <small className="cd-readonly">
            {m.publication.status === 'published' ? 'Published' : 'Draft'}
            {m.publication.hasChanges ? ' · Unpublished changes' : ''}
          </small>
        )}
        {canEdit && trash && (
          <div className="cd-more">
            <EventActionMenu
              label={'More actions for ' + m.name}
              options={[{ value: 'remove', label: 'Delete profile…' }]}
              onChoose={() => setPanel({ kind: 'remove', member: m })}
            />
          </div>
        )}
      </li>
    );
  }
  return (
    <section className="committee-directory">
      <SectionToolbar
        collection="committee"
        actions={
          <a href="/committee" target="_blank" rel="noopener noreferrer">
            View public committee <ArrowUpRight size={16} />
          </a>
        }
      >
        {selected && (!nationalOnly || inTrash) ? (
          <button className="cd-link" onClick={() => choose('')}>
            {nationalOnly ? 'Committee members' : 'All chapters'}
          </button>
        ) : (
          <strong>Committee</strong>
        )}
      </SectionToolbar>
      <div className="cd-heading">
        <div>
          <h1>{inTrash ? 'Recently deleted' : (active?.label ?? 'Committee members')}</h1>
          <p>
            {inTrash ? (
              'All terms · Restore a profile as a draft.'
            ) : active ? (
              <>
                {active.count} {active.count === 1 ? 'member' : 'members'} · {current?.teams.length ?? 0}{' '}
                {current?.teams.length === 1 ? 'department' : 'departments'} · {current?.drafts ?? 0}{' '}
                {current?.drafts === 1 ? 'draft' : 'drafts'}
              </>
            ) : (
              <>
                {count} {count === 1 ? 'member' : 'members'} across {groups.length}{' '}
                {groups.length === 1 ? 'chapter' : 'chapters'}
              </>
            )}
          </p>
        </div>
        {!inTrash && (
          <div className="cd-actions">
            {!selected && inactive.length > 0 && (
              <select
                className="cd-start"
                aria-label="Add chapter"
                value=""
                onChange={(e) => choose(e.target.value)}
              >
                <option value="" disabled>
                  ＋ Add chapter
                </option>
                {inactive.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}
            {!!terms.length && (
              <select
                aria-label="Committee term"
                value={year}
                onChange={(e) => {
                  choose('');
                  setYear(e.target.value);
                }}
              >
                {!terms.includes(year) && <option value={year}>{termLabel(year)}</option>}
                {terms.map((t) => (
                  <option key={t} value={t}>
                    {termLabel(t)}
                  </option>
                ))}
              </select>
            )}
            {selectedScope && (!active || active.count > 0) && (
              <button
                className="cd-add"
                onClick={() => add(!active && editable.length > 1 ? undefined : selectedScope)}
              >
                <Plus size={17} />
                Add member
              </button>
            )}
          </div>
        )}
      </div>
      <div
        className="cd-content"
        data-university={showUniversity}
        data-trash={!!trash}
        aria-busy={refreshing}
      >
        {!inTrash && (!active || active.count > 0) && (
          <div className="cd-controls">
            <label>
              <Search size={18} />
              <input
                type="search"
                aria-label="Search committee"
                placeholder={
                  active ? 'Search within ' + active.label : 'Search members, roles or departments'
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setMatches({});
                }}
              />
            </label>
            {!nationalOnly && (
              <select aria-label="Chapter" value={selected} onChange={(e) => choose(e.target.value)}>
                <option value="">All chapters</option>
                {groups.map((g) => (
                  <option key={g.scope} value={g.scope}>
                    {chapterName(g.scope)}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label="Visibility"
              value={visibility}
              onChange={(e) => {
                setVisibility(e.target.value);
                setMatches({});
              }}
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
            {!overview && visibleKeys.length > 1 && (
              <button className="cd-all" onClick={toggleAll}>
                {allClosed ? 'Expand all' : 'Collapse all'}
              </button>
            )}
          </div>
        )}
        {notice && (
          <p role="status">
            {notice.text}{' '}
            {notice.undo && (
              <button
                className="cd-link"
                disabled={restoring || refreshing}
                onClick={() => void restore(notice.undo!)}
              >
                Undo
              </button>
            )}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {inTrash ? (
          <section>
            {deleted.map((m) => (
              <div className="cd-member" key={m.id}>
                <span>
                  <strong>{m.name}</strong>
                  <small>
                    {chapterName(m.chapter)} · {m.year} · {m.role}
                  </small>
                </span>
                <button
                  className="cd-link"
                  disabled={restoring || refreshing}
                  onClick={() => void restore(m)}
                >
                  Restore draft
                </button>
              </div>
            ))}
          </section>
        ) : overview ? (
          <section aria-label="Chapter overview" className="cd-overview">
            <div aria-hidden="true">
              <span>Chapter</span>
              <span>Departments</span>
              <span>Members</span>
              <span>Published</span>
              <span>Drafts</span>
            </div>
            {groups.map((g) => (
              <button
                key={g.scope}
                onClick={() => choose(g.scope)}
                aria-label={
                  chapterName(g.scope) +
                  ', ' +
                  g.teams.length +
                  ' departments, ' +
                  g.count +
                  ' members, ' +
                  (g.count - g.drafts) +
                  ' published, ' +
                  g.drafts +
                  ' drafts'
                }
              >
                <strong>{chapterName(g.scope)}</strong>
                <span>{g.teams.length}</span>
                <span>{g.count}</span>
                <span>{g.count - g.drafts}</span>
                <span className={g.drafts ? 'cd-draft-count' : undefined}>{g.drafts}</span>
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        ) : (
          shown.map((g) => (
            <section className="cd-chapter" key={g.scope}>
              {!selected && (
                <div className="cd-title">
                  <h2>{chapterName(g.scope)}</h2>
                  <small>
                    {g.count} {g.count === 1 ? 'member' : 'members'} · {g.drafts}{' '}
                    {g.drafts === 1 ? 'draft' : 'drafts'}
                  </small>
                </div>
              )}
              {g.teams.map((team) => {
                const id = teamKey(g.scope, team.value);
                const folded = isFolded(id);
                const TeamIcon = teamIcons[team.value] ?? PanelTop;
                return (
                  <section key={id} className="cd-unit">
                    <div className="cd-team">
                      <h3>
                        <button
                          aria-expanded={!folded}
                          aria-controls={id}
                          onClick={() => setCollapsed({ ...collapsed, [id]: !folded })}
                        >
                          <span className="cd-team-icon" data-dept={team.value} aria-hidden="true">
                            <TeamIcon size={16} />
                          </span>
                          {team.label}
                          <small>{team.entries.length}</small>
                          <ChevronDown size={16} />
                          {folded && (
                            <span className="cd-summary" aria-hidden="true">
                              {team.entries
                                .slice(0, 3)
                                .map((m) => m.name)
                                .join(', ')}
                              {team.entries.length > 3 && ' +' + (team.entries.length - 3)}
                            </span>
                          )}
                        </button>
                      </h3>
                      {editable.includes(g.scope) && (
                        <button
                          aria-label={'Add member to ' + chapterName(g.scope) + ' ' + team.label}
                          onClick={() => add(g.scope, team.value)}
                        >
                          <Plus size={17} />
                        </button>
                      )}
                    </div>
                    <div id={id} className="cd-fold" inert={folded}>
                      <ul>{team.entries.map(profile)}</ul>
                    </div>
                  </section>
                );
              })}
            </section>
          ))
        )}
        {!inTrash &&
          !shown.length &&
          (!filtering && selected && selectedScope ? (
            <section className="cd-empty">
              <h2>{nationalOnly ? 'No members yet' : 'Start this chapter'}</h2>
              <p>
                Save your first {chapterName(selectedScope)} member as a draft for this term.
              </p>
              <button className="cd-add" onClick={() => add(selectedScope)}>
                Add first member
              </button>
            </section>
          ) : (
            <p>
              {filtering ? 'No matching members.' : 'No members here yet.'}{' '}
              {filtering && (
                <button className="cd-link" onClick={() => choose(selected)}>
                  Clear filters
                </button>
              )}
            </p>
          ))}
        {!inTrash && (
          <footer className="cd-tools">
            <AdminLink href={base + '?mode=table'}>
              <Table2 size={15} />
              Bulk actions
            </AdminLink>
            {trash && deleted.length > 0 && (
              <button onClick={() => choose('trash')}>
                <Trash2 size={15} /> Recently deleted ({deleted.length})
              </button>
            )}
          </footer>
        )}
      </div>
      {panel && (
        <CommitteePanel
          key={panel.kind === 'add' ? 'add' : panel.member.id}
          panel={panel}
          roster={visibleMembers}
          navigate={(member) => setPanel({ kind: 'edit', member })}
          editable={editable}
          close={() => setPanel(undefined)}
          saved={(text, undo, term, chapter, department) => {
            if (panel.kind === 'add' || term !== year || (chapter && selected && selected !== chapter))
              choose(chapter ?? selected);
            setYear(term);
            setNotice({ text, undo });
            if (chapter && department)
              setFolds((prev) => ({ ...prev, [['cd', term, chapter, department].join('-')]: false }));
            refresh();
          }}
        />
      )}
    </section>
  );
}
