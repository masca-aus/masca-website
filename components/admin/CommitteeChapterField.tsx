'use client';

import { useAuth, useDocumentInfo, useField } from '@payloadcms/ui';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { mayManage, ownershipScopes, type ApprovedAccount, type OwnershipScope } from '@/features/access/workspacePolicy';
import { chapterName } from '@/features/committee/directory';

export function CommitteeChapterField({ path, readOnly }: { path: string; readOnly?: boolean }) {
  const { id } = useDocumentInfo();
  const { user } = useAuth();
  const { value, setValue } = useField<OwnershipScope>({ path });
  const requested = useSearchParams().get('branch');
  const initialized = useRef(false);
  const scopes = ownershipScopes.filter(scope => mayManage(user as unknown as ApprovedAccount, 'committee', scope));
  useEffect(() => {
    if (initialized.current || !user || readOnly) return;
    initialized.current = true;
    const match = scopes.find(scope => scope === requested);
    if (match && !id) setValue(match);
  }, [requested, scopes, setValue, user, readOnly, id]);
  return <label className="masca-committee-step masca-committee-step-0 cd-chapter-field">
    Chapter
    <select disabled={readOnly || !scopes.length} value={value || ''} onChange={e => setValue(e.target.value as OwnershipScope)}>
      {!value && <option value="" disabled>Select a chapter</option>}
      {ownershipScopes.filter(s => scopes.includes(s) || s === value).map(s => <option key={s} value={s}>{chapterName(s)}</option>)}
    </select>
    <small>This chapter manages the profile. Published profiles appear in the public yearbook.</small>
  </label>;
}
