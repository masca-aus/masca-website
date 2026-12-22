'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BookOpen,
  Link2,
  CalendarDays,
  X,
} from 'lucide-react';
import { COMMITTEE_DEPARTMENT_GROUPS } from '@/utils/committeeDepartments';
import { chapterName, type Member } from '@/features/committee/directory';
import type { OwnershipScope } from '@/features/access/workspacePolicy';
import { useAuth } from '@payloadcms/ui';
import { uploadCommitteePhoto } from '@/utils/uploadCommitteePhoto';

export type Panel =
  | { kind: 'add'; chapter?: OwnershipScope; department: string; year: string }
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
  roster,
  navigate,
  editable,
  close,
  saved,
}: {
  panel: Panel;
  roster: Member[];
  navigate: (m: Member) => void;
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
  const { permissions } = useAuth();
  const canUpload = permissions?.collections?.media?.create === true;
  const index = roster.findIndex((m) => m.id === member?.id);
  const fileInput = useRef<HTMLInputElement>(null);
  const [picture, setPictureFile] = useState<File | null | undefined>();
  const [preview, setPreview] = useState('');
  const [dirty, setDirty] = useState(false);
  const [displayName, setDisplayName] = useState(member?.name || '');
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();
  const source = picture === undefined ? member?.portrait : preview;
  function setPicture(file: File | null | undefined) {
    setPictureFile(file);
    setPreview(file ? URL.createObjectURL(file) : '');
  }
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  function leave(next?: Member) {
    if (busy || (dirty && !window.confirm('Discard unsaved profile changes?'))) return;
    if (next) navigate(next);
    else close();
  }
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
      if (!editable.includes(chapter)) throw Error('Choose a chapter.');
      if (!name || !role) throw Error('Enter a name and role.');
      const portrait = picture
        ? (await uploadCommitteePhoto(picture, '/api', undefined, setNotice)).id
        : picture;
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
          bio: value('bio'),
          portrait,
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
      form.querySelector('textarea')!.value = '';
      setDirty(false);
      setPicture(undefined);
      setDisplayName('');
      form.querySelector<HTMLInputElement>('[name="name"]')!.focus();
    } catch (e) {
      setNotice('');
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
        leave();
      }}
    >
      <form onSubmit={submit} onChange={() => setDirty(true)}>
        <div className="cd-card-top">
          <h2 id="cd-panel-title">
            {deleting ? 'Delete profile?' : member ? 'Member profile' : 'Add member'}
          </h2>
          {!deleting && member && index >= 0 && roster.length > 1 && (
            <div className="cd-switch">
              <button
                type="button"
                aria-label="Previous member"
                disabled={busy || !index}
                onClick={() => leave(roster[index - 1])}
              >
                <ChevronLeft size={17} />
              </button>
              <span>
                {index + 1} of {roster.length}
              </span>
              <button
                type="button"
                aria-label="Next member"
                disabled={busy || index === roster.length - 1}
                onClick={() => leave(roster[index + 1])}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
          <button type="button" aria-label="Close" disabled={busy} onClick={() => leave()}>
            <X size={19} />
          </button>
        </div>
        {deleting && member ? (
          <div className="cd-warning">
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
          </div>
        ) : (
          <fieldset disabled={busy}>
            <div className="cd-card-identity">
              <div className="cd-photo-area">
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  aria-label="Choose portrait"
                  ref={fileInput}
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    if (file) setPicture(file);
                    e.currentTarget.value = '';
                  }}
                />
                <button
                  type="button"
                  className="cd-photo"
                  disabled={!canUpload}
                  aria-label={source ? 'Replace portrait' : 'Add portrait'}
                  onClick={() => fileInput.current?.click()}
                >
                  {source ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={source} alt="Member portrait" />
                  ) : (
                    initials || <Camera size={26} />
                  )}
                  {canUpload && (
                    <span>
                      <Camera size={15} />
                    </span>
                  )}
                </button>
                {source && (
                  <button
                    type="button"
                    className="cd-remove-photo"
                    onClick={() => {
                      setPicture(null);
                      setDirty(true);
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div>
                <input
                  aria-label="Full name"
                  name="name"
                  className="cd-card-name"
                  autoFocus={!member}
                  placeholder="Full name"
                  required
                  autoComplete="off"
                  defaultValue={member?.name}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <input
                  aria-label="Role"
                  name="role"
                  className="cd-card-role"
                  placeholder="Position or role"
                  required
                  defaultValue={member?.role}
                />
                <div className="cd-card-org">
                  <select name="department" aria-label="Department" defaultValue={initial.department}>
                    {COMMITTEE_DEPARTMENT_GROUPS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.value === 'unassigned' ? 'Unassigned' : t.label}
                      </option>
                    ))}
                  </select>
                  {editable.length === 1 ? (
                    <input type="hidden" name="chapter" value={editable[0]} />
                  ) : (
                    <select
                      name="chapter"
                      aria-label="Member chapter"
                      defaultValue={initial.chapter ?? ''}
                      required
                    >
                      {!initial.chapter && (
                        <option value="" disabled>
                          Choose chapter
                        </option>
                      )}
                      {editable.map((s) => (
                        <option key={s} value={s}>
                          {chapterName(s)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
            <div className="cd-properties">
              <label>
                <CalendarDays size={17} />
                Committee term
                <input
                  name="year"
                  required
                  pattern="[0-9]{4}/[0-9]{4}"
                  placeholder="2026/2027"
                  defaultValue={initial.year}
                />
              </label>
              <label>
                <GraduationCap size={17} />
                University
                <input name="university" placeholder="Add university" defaultValue={member?.university} />
              </label>
              <label>
                <BookOpen size={17} />
                Course
                <input name="course" placeholder="Add course" defaultValue={member?.course} />
              </label>
              <label>
                <Link2 size={17} />
                LinkedIn
                <input
                  name="linkedin"
                  type="url"
                  placeholder="Required to publish"
                  defaultValue={member?.linkedin}
                />
              </label>
            </div>
            <label className="cd-about">
              About
              <textarea rows={2} name="bio" placeholder="Add a short biography" defaultValue={member?.bio} />
            </label>
          </fieldset>
        )}
        <div className="cd-save">
          {error && <p role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          {!deleting && (
            <span className="cd-card-state" data-live={member?.publication.status === 'published'}>
              {member?.publication.status === 'published'
                ? 'Published · Edits save as a draft'
                : 'Draft · Hidden from students'}
            </span>
          )}
          <button className="cd-add" type="submit" disabled={busy}>
            {busy ? 'Saving…' : deleting ? 'Delete profile' : 'Save draft'}
          </button>
          {panel.kind === 'add' ? (
            <button className="cd-another" type="submit" value="again" disabled={busy}>
              Save &amp; add another
            </button>
          ) : deleting ? (
            <button type="button" disabled={busy} onClick={() => leave()}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </dialog>
  );
}
