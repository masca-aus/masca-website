import { DefaultListView } from '@payloadcms/ui';
import type { ListViewServerProps } from 'payload';
import {
  mayManage,
  ownershipScopes,
  nationalCommitteeOnly,
  type ApprovedAccount,
  type OwnershipScope,
} from '@/features/access/workspacePolicy';
import type { Member } from '@/features/committee/directory';
import { CommitteeDirectory } from './CommitteeDirectory';

export async function CommitteeList(props: ListViewServerProps) {
  const { payload, user, searchParams, hasCreatePermission } = props;
  const table =
    searchParams?.mode === 'table' ||
    Object.keys(searchParams ?? {}).some(
      (key) => key === 'search' || key === 'where' || key.startsWith('where[') || key === 'notFound',
    );
  if (table || !user || props.viewType === 'trash') {
    return (
      <DefaultListView
        collectionSlug={props.collectionSlug}
        columnState={props.columnState}
        hasCreatePermission={hasCreatePermission}
        hasDeletePermission={props.hasDeletePermission}
        hasTrashPermission={props.hasTrashPermission}
        enableRowSelections={props.enableRowSelections}
        disableBulkDelete={props.disableBulkDelete}
        disableBulkEdit={props.disableBulkEdit}
        disableQueryPresets={props.disableQueryPresets}
        listPreferences={props.listPreferences}
        queryPreset={props.queryPreset}
        queryPresetPermissions={props.queryPresetPermissions}
        renderedFilters={props.renderedFilters}
        resolvedFilterOptions={props.resolvedFilterOptions}
        viewType={props.viewType}
        newDocumentURL={props.newDocumentURL}
        BeforeList={props.BeforeList}
        BeforeListTable={props.BeforeListTable}
        Description={props.Description}
        Table={props.Table}
        AfterList={props.AfterList}
        AfterListTable={props.AfterListTable}
        listMenuItems={props.listMenuItems}
      />
    );
  }

  // One snapshot per publication state, across all pages. Skip per-row publication lookups.
  const common = {
    collection: 'committee' as const,
    overrideAccess: false,
    user,
    pagination: false,
    depth: 0,
    context: { committeeStatusRead: true },
  };
  const trash = Boolean(payload.collections.committee.config.trash);
  const [latest, live] = await Promise.all([
    payload.find({
      ...common,
      draft: true,
      trash,
      sort: 'name',
      select: {
        name: true,
        role: true,
        university: true,
        course: true,
        bio: true,
        linkedin_url: true,
        ...(trash ? { deletedAt: true } : {}),
        year: true,
        department: true,
        owningScope: true,
        portrait: true,
        _status: true,
      },
    }),
    payload.find({ ...common, draft: false, select: { _status: true } }),
  ]);
  const published = new Set(live.docs.filter((doc) => doc._status === 'published').map((doc) => doc.id));
  const ids = [
    ...new Set(latest.docs.map((doc) => doc.portrait).filter((id): id is number => typeof id === 'number')),
  ];
  const images = new Map<number, string>();
  if (ids.length) {
    const media = await payload.find({
      ...common,
      collection: 'media',
      where: { id: { in: ids } },
      select: { sizes: true, url: true, filename: true },
    });
    for (const file of media.docs) {
      const url = file.sizes?.['admin-preview']?.url || file.url;
      if (url) images.set(file.id, url);
    }
  }
  const members: Member[] = latest.docs.map((doc) => ({
    id: doc.id,
    name: doc.name || 'Untitled profile',
    role: doc.role || 'Role pending',
    deleted: trash && 'deletedAt' in doc && Boolean(doc.deletedAt),
    course: doc.course || '',
    bio: doc.bio || '',
    linkedin: doc.linkedin_url || '',
    university: doc.university || '',
    department: doc.department || 'unassigned',
    year: doc.year || '',
    chapter: (doc.owningScope || 'National') as OwnershipScope,
    portrait: typeof doc.portrait === 'number' ? images.get(doc.portrait) : undefined,
    publication: {
      status: published.has(doc.id) ? 'published' : 'draft',
      hasChanges: published.has(doc.id) && doc._status === 'draft',
    },
  }));
  const editable = !hasCreatePermission
    ? []
    : process.env.WORKSPACE_AUTH_ENABLED === 'true'
      ? ownershipScopes.filter((scope) => mayManage(user as unknown as ApprovedAccount, 'committee', scope))
      : ['National' as const];
  return (
    <CommitteeDirectory
      nationalOnly={nationalCommitteeOnly}
      members={members}
      editable={editable}
      trash={trash && Boolean(props.hasDeletePermission)}
    />
  );
}
