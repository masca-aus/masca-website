'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { COMMITTEE_DEPARTMENT_GROUPS } from '@/utils/committeeDepartments';
import { chapterName, type Member } from '@/features/committee/directory';
import type { OwnershipScope } from '@/features/access/workspacePolicy';
import { AdminLink } from './AdminNavigationContext';

export type Panel =
  | { kind: 'add'; chapter: OwnershipScope; department: string; year: string }
  | { kind: 'edit' | 'remove'; member: Member };

export async function saveProfile(
  id: number | undefined,
  data: Record<string, unknown>,
  action: 'draft' | 'remove' | 'restore',
) {
  // PATCH the trash marker, never send a permanent DELETE.
  const route = '/api/committee' + (id == null ? '' : '/' + id);
  const query = action === 'draft' ? 'draft=true' : action === 'restore' ? 'trash=true' : 'trash=false';
  const response = await fetch(route + '?depth=0&overrideLock=false&' + query, {
    method: id == null ? 'POST' : 'PATCH',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok || !result.doc?.id)
    throw new Error(result.errors?.[0]?.message || 'Could not save this profile.');
}

export function CommitteePanel({
  panel,
  editable,
  close,
  saved,
}: {
  panel: Panel;
  editable: OwnershipScope[];
  close: () => void;
  saved: (
    text: string,
    undo: Member | undefined,
    term: string,
    chapter?: OwnershipScope,
    department?: string,
  ) => void;
}) {
  const member = panel.kind === 'add' ? undefined : panel.member;
  const initial = panel.kind === 'add' ? panel : panel.member;
  const deleting = panel.kind === 'remove';
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const again = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'again';
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (deleting && member) {
        await saveProfile(member.id, { deletedAt: new Date().toISOString(), _status: 'draft' }, 'remove');
        saved(member.name + ' moved to Recently deleted.', member, member.year);
        close();
        return;
      }
      const chapter = value('chapter') as OwnershipScope;
      const department = value('department');
      const name = value('name'),
        role = value('role'),
        year = value('year');
      if (!name || !role) throw Error('Enter a name and role.');
      await saveProfile(
        member?.id,
        {
          name,
          role,
          year,
          department,
          owningScope: chapter,
          university: value('university'),
          course: value('course'),
          linkedin_url: value('linkedin'),
          _status: 'draft',
        },
        'draft',
      );
      const text = name + ' saved as a draft.';
      saved(text, undefined, year, chapter, department);
      if (!again) {
        close();
        return;
      }
      setNotice(text);
      form.querySelectorAll<HTMLInputElement>('input:not([name="year"])').forEach((el) => {
        el.value = '';
      });
      form.querySelector('details')!.open = false;
      form.querySelector<HTMLInputElement>('[name="name"]')!.focus();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className={'cd-panel' + (deleting ? ' cd-confirm' : '')}
      aria-labelledby="cd-panel-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="cd-title">
          <h2 id="cd-panel-title">{deleting ? 'Delete profile?' : member ? 'Edit member' : 'Add member'}</h2>
          <button type="button" aria-label="Close" disabled={busy} onClick={close}>
            <X size={20} />
          </button>
        </div>
        {deleting && member ? (
          <>
            <p>
              <strong>{member.name}</strong> · {chapterName(member.chapter)} · {member.year}
            </p>
            <p>
              {member.publication.status === 'published'
                ? 'This also removes the profile from the public page. '
                : ''}
              You can restore it as a draft from Recently deleted. Other terms and sign-in access stay
              unchanged.
            </p>
          </>
        ) : (
          <>
            <p>
              {member?.publication.status === 'published'
                ? 'Your changes stay private until you publish them.'
                : 'Drafts are hidden from students.'}
            </p>
            <label>
              Full name
              <input name="name" required defaultValue={member?.name} autoComplete="off" autoFocus />
            </label>
            <label>
              Role
              <input name="role" required placeholder="e.g. Director" defaultValue={member?.role} />
            </label>
            <div className="cd-pair">
              <label>
                Chapter
                <select name="chapter" defaultValue={initial.chapter}>
                  {editable.map((s) => (
                    <option key={s} value={s}>
                      {chapterName(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Department
                <select name="department" defaultValue={initial.department}>
                  {COMMITTEE_DEPARTMENT_GROUPS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Committee term
              <input
                name="year"
                required
                pattern="[0-9]{4}/[0-9]{4}"
                placeholder="2026/2027"
                defaultValue={initial.year}
              />
            </label>
            <details>
              <summary>Profile details</summary>
              <label>
                University
                <input name="university" defaultValue={member?.university} />
              </label>
              <label>
                Course
                <input name="course" defaultValue={member?.course} />
              </label>
              <label>
                LinkedIn · required to publish
                <input name="linkedin" type="url" defaultValue={member?.linkedin} />
              </label>
            </details>
            {member && (
              <AdminLink className="cd-link" href={'/admin/collections/committee/' + member.id}>
                Full editor · Portrait and bio
              </AdminLink>
            )}
          </>
        )}
        <div role="status">{notice}</div>
        {error && <p role="alert">{error}</p>}
        <div className="cd-save">
          <button type="submit" disabled={busy} className="cd-add">
            {busy ? 'Saving…' : deleting ? 'Delete profile' : 'Save draft'}
          </button>
          {panel.kind === 'add' ? (
            <button type="submit" value="again" disabled={busy}>
              Save &amp; add another
            </button>
          ) : (
            <button disabled={busy} type="button" onClick={close}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
