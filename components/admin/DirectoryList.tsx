'use client';

import { DefaultCell, useConfig, useListQuery } from '@payloadcms/ui';
import { ArrowUpDown, CalendarDays, Users, Handshake } from 'lucide-react';
import type { DefaultCellComponentProps } from 'payload';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AdminLink } from './AdminNavigationContext';

type Media = { id: number; url?: string; sizes?: { 'admin-preview'?: { url?: string } } };
const previewUrl = (image?: Media) => image?.sizes?.['admin-preview']?.url || image?.url;

// Payload returns upload IDs in list rows. Share one lookup across the current page.
const previews = new WeakMap<object, Promise<Map<number, string | undefined>>>();
function Identity({ name, media }: { name: string; media?: Media | number }) {
  const { data } = useListQuery();
  const { config } = useConfig();
  const [loaded, setLoaded] = useState<{ id: number; url?: string }>();
  const [failed, setFailed] = useState('');
  useEffect(() => {
    if (!data || typeof media !== 'number') return;
    let current = true;
    let request = previews.get(data);
    if (!request) {
      const ids = [...new Set(data.docs.map(doc => doc.logo || doc.portrait).filter(Number.isInteger))];
      const query = new URLSearchParams({
        'where[id][in]': ids.join(','), limit: String(ids.length), depth: '0',
        'select[filename]': 'true', 'select[url]': 'true', 'select[sizes]': 'true',
      });
      request = fetch(config.routes.api + '/media?' + query)
        .then(res => res.ok ? res.json() : { docs: [] })
        .then(({ docs }: { docs: Media[] }) => new Map(docs.map(doc => [doc.id, previewUrl(doc)])))
        .catch(() => new Map<number, string | undefined>());
      previews.set(data, request);
    }
    void request.then(images => { if (current) setLoaded({ id: media, url: images.get(media) }); });
    return () => { current = false; };
  }, [data, media, config.routes.api]);
  const src = typeof media === 'number' ? (loaded?.id === media ? loaded.url : undefined) : previewUrl(media);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  return <span aria-hidden="true" className="nadi-avatar" data-colour={name.charCodeAt(0) % 4}>
    {src && failed !== src
      // eslint-disable-next-line @next/next/no-img-element
      ? <img loading="lazy" src={src} alt="" onError={() => setFailed(src)} />
      : initials}
  </span>;
}

export function DirectoryCell(props: DefaultCellComponentProps) {
  const { rowData, collectionSlug, cellData } = props;
  const date = new Date(rowData.startDate || NaN);
  return <div className="nadi-record">
    {collectionSlug === 'events'
      ? <span className="nadi-date" aria-hidden="true">
          {Number.isFinite(date.getTime()) ? <>
            <small>{date.toLocaleDateString('en-AU', { month: 'short' })}</small>
            {date.getDate()}
          </> : <CalendarDays size={20} />}
        </span>
      : <Identity name={String(cellData || '')} media={rowData.logo || rowData.portrait} />}
    <DefaultCell {...props} />
  </div>;
}

export function DirectoryTools() {
  const { collectionSlug, data, handleSortChange, query } = useListQuery();
  const params = useSearchParams();
  const committee = collectionSlug === 'committee';
  const status = params.get('where[_status][equals]');
  const Icon = committee ? Users : Handshake;
  const unit = committee ? 'member' : 'sponsor';
  const sort = String(query.sort || (committee ? 'name' : '-date'));
  return <div className="nadi-tools">
    <span className="nadi-total" aria-live="polite"><Icon size={17} />{data?.totalDocs} {unit}{data?.totalDocs === 1 ? '' : 's'}</span>
    {committee && <AdminLink href="/admin/collections/committee">Group by chapter</AdminLink>}
    {committee && <nav aria-label="Profile visibility">
      {['', 'published', 'draft'].map((value, index) => {
        const next = new URLSearchParams(params.toString());
        next.delete('page');
        if (value) next.set('where[_status][equals]', value);
        else next.delete('where[_status][equals]');
        return <AdminLink key={value} href={'/admin/collections/committee?' + next}
          aria-current={(status || '') === value ? 'page' : undefined}>{['All', 'Published', 'Drafts'][index]}</AdminLink>;
      })}
    </nav>}
    <label className="nadi-sort"><ArrowUpDown size={15} />
      <select aria-label="Sort by" value={sort} onChange={event => void handleSortChange?.(event.target.value)}>
        {!(committee ? ['name','-name','-year'] : ['name','-name','-date','date']).includes(sort) && <option value={sort}>Custom sort</option>}
        <option value="name">Name A–Z</option><option value="-name">Name Z–A</option>
        {committee ? <option value="-year">Latest term</option> : <>
          <option value="-date">Newest first</option><option value="date">Oldest first</option>
        </>}
      </select>
    </label>
  </div>;
}
