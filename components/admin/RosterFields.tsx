'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, Pencil, X } from 'lucide-react';
import { COMMITTEE_DEPARTMENT_GROUPS } from '@/utils/committeeDepartments';
import type { Member } from '@/features/committee/directory';
import { saveProfile } from './CommitteePanel';

export function RosterFields({
  member,
  portrait,
  open,
  saved,
}: {
  member: Member;
  portrait: ReactNode;
  open: (photo: boolean) => void;
  saved: (field: 'role' | 'department', value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function change(field: 'role' | 'department', value: string) {
    if (busy) return;
    if (!value) {
      setError('Enter a role.');
      return;
    }
    if (value === member[field]) {
      cancel();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveProfile(member.id, { [field]: value, _status: 'draft' }, 'draft');
      setEditing(false);
      saved(field, value);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function cancel() {
    setEditing(false);
    setError('');
  }
  return (
    <div className="cd-inline" aria-busy={busy}>
      <button
        className="cd-picture"
        disabled={busy}
        aria-label={'Portrait for ' + member.name}
        onClick={() => open(true)}
      >
        {portrait}
      </button>
      <div className="cd-info">
        <button className="cd-name" disabled={busy} onClick={() => open(false)}>
          {member.name}
        </button>
        {editing ? (
          <form
            className="cd-edit-role"
            onSubmit={(event) => {
              event.preventDefault();
              void change('role', String(new FormData(event.currentTarget).get('role')).trim());
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !busy) {
                event.preventDefault();
                cancel();
              }
            }}
          >
            <input
              name="role"
              aria-label={'Role for ' + member.name}
              required
              autoFocus
              defaultValue={member.role}
              disabled={busy}
            />
            <button aria-label="Save role" disabled={busy}>
              <Check size={16} />
            </button>
            <button aria-label="Cancel role edit" type="button" onClick={cancel} disabled={busy}>
              <X size={16} />
            </button>
          </form>
        ) : (
          <div className="cd-meta">
            <button
              aria-label={'Edit role for ' + member.name}
              onClick={() => setEditing(true)}
              disabled={busy}
            >
              {member.role}
              <Pencil size={12} />
            </button>
            <span aria-hidden="true">·</span>
            <label>
              <select
                aria-label={'Department for ' + member.name}
                disabled={busy}
                value={member.department}
                onChange={(event) => void change('department', event.target.value)}
              >
                {COMMITTEE_DEPARTMENT_GROUPS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.value === 'unassigned' ? 'Unassigned' : t.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} />
            </label>
          </div>
        )}
        {error && <small role="alert">{error}</small>}
      </div>
    </div>
  );
}
