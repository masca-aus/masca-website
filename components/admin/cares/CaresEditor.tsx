'use client';
// @refresh reset

import { DefaultEditView, SaveButton, useDocumentInfo, useForm, useFormFields } from '@payloadcms/ui';
import type { DocumentViewClientProps } from 'payload';
import { BriefcaseBusiness, Compass, GraduationCap, HeartHandshake, House, ShieldCheck, Users, Wallet, type LucideIcon } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CARE_PATHWAY_ICONS, carePathwayIcon, type CarePathwayIcon } from '@/features/care/carePathwayIcons';
import './caresEditor.css';

type EditorStep = 'details' | 'review';
type EditorContextValue = {
  step: EditorStep;
  setStep: (step: EditorStep) => void;
  setFocusPath: (path: string | null) => void;
  beforeSubmitRef: React.MutableRefObject<(() => boolean) | null>;
};
const EditorContext = createContext<EditorContextValue | null>(null);
const useEditor = () => {
  const value = useContext(EditorContext);
  if (!value) throw new Error('Cares editor is missing');
  return value;
};

const icons: Record<CarePathwayIcon, LucideIcon> = {
  heart: HeartHandshake,
  wallet: Wallet,
  home: House,
  graduation: GraduationCap,
  briefcase: BriefcaseBusiness,
  shield: ShieldCheck,
  users: Users,
  compass: Compass,
};

type LinkValue = { label?: string; url?: string };
type ImageValue = { url?: string; alt?: string; filename?: string } | number | string | null;
type SubsectionValue = {
  id?: string;
  title?: string;
  shortDescription?: string;
  detail?: string;
  image?: ImageValue;
  links?: LinkValue[];
};
type CareFormData = {
  entryType?: 'parent' | 'child';
  title?: string;
  header?: string;
  icon?: string;
  shortDescription?: string;
  parent?: number | string | { id?: number | string; title?: string } | null;
  subsections?: SubsectionValue[] | null;
};

export function CaresEditorView(props: DocumentViewClientProps) {
  const { id, hasSavePermission } = useDocumentInfo();
  const [step, setStep] = useState<EditorStep>('details');
  const [focusPath, setFocusPath] = useState<string | null>(null);
  const beforeSubmitRef = useRef<(() => boolean) | null>(null);
  useEffect(() => {
    const resetForOpen = (event: Event) => {
      const eventID = (event as CustomEvent<{ id: string | null }>).detail?.id ?? null;
      if (eventID !== (id == null ? null : String(id))) return;
      setStep('details');
      setFocusPath(null);
    };
    window.addEventListener('masca:cares-editor-open', resetForOpen);
    return () => window.removeEventListener('masca:cares-editor-open', resetForOpen);
  }, [id]);
  useEffect(() => {
    if (step !== 'details' || !focusPath) return;
    const frame = requestAnimationFrame(() => {
      const field = document.querySelector<HTMLElement>(`.masca-cares-editor [data-path="${focusPath}"]`);
      const target = field?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, select, button, [tabindex="0"]');
      field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target?.focus({ preventScroll: true });
      setFocusPath(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [step, focusPath]);
  return (
    <EditorContext.Provider value={{ step, setStep, setFocusPath, beforeSubmitRef }}>
      <div
        className="masca-cares-editor"
        data-step={step}
        data-read-only={hasSavePermission === false}
        onSubmitCapture={(event) => {
          if (!(event.target instanceof HTMLFormElement) || !event.target.matches('.collection-edit--care-pathways > form')) return;
          if (step !== 'review' || !beforeSubmitRef.current?.()) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {hasSavePermission === false && <p className="masca-read-only-notice" role="status">View only — your account does not have editing access to Cares content.</p>}
        <DefaultEditView {...props} />
      </div>
    </EditorContext.Provider>
  );
}

export function CaresSaveControl() {
  return null;
}

export function CaresEditorHeader() {
  const { step } = useEditor();
  const { id } = useDocumentInfo();
  const data = useCareFormData();
  const kind = data.entryType === 'child' ? 'topic' : 'category';
  return (
    <section className="masca-cares-wizard" aria-label="Cares content editor">
      <div className="masca-cares-wizard__eyebrow">{step === 'details' ? `Create a ${kind}` : 'Review before publishing'}</div>
      <h2>{step === 'details' ? (id ? `Edit ${kind}` : `Add ${kind}`) : 'Review and publish'}</h2>
      <p>{step === 'details' ? 'Add the details, then review everything before publishing it to the Cares page.' : 'Check each detail and the public page preview. Edit anything that needs a change, then publish when it is ready.'}</p>
      <div className="masca-cares-wizard__progress" role="progressbar" aria-label="Cares content progress" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step === 'details' ? 1 : 2}>
        <span style={{ width: step === 'details' ? '50%' : '100%' }} />
      </div>
      <span className="masca-cares-wizard__step">Step {step === 'details' ? '1 of 2 · Details' : '2 of 2 · Review and publish'}</span>
      {step === 'review' && <CaresReview data={data} />}
    </section>
  );
}

export function CaresEditorFooter() {
  const { step, setStep, setFocusPath, beforeSubmitRef } = useEditor();
  const { id, hasSavePermission } = useDocumentInfo();
  const { getData, dispatchFields, setSubmitted } = useForm();
  const data = useCareFormData();
  const kind = data.entryType === 'child' ? 'topic' : 'category';
  const label = id ? 'Publish changes' : `Publish ${kind}`;
  function validateDetails() {
    const errors = careDetailErrors((getData() ?? {}) as CareFormData);
    if (Object.keys(errors).length) {
      dispatchFields({ type: 'ADD_SERVER_ERRORS', errors: Object.entries(errors).map(([path, message]) => ({ path, message })) });
      setSubmitted(true);
      setFocusPath(Object.keys(errors)[0]);
      setStep('details');
      return false;
    }
    return true;
  }
  useEffect(() => {
    beforeSubmitRef.current = validateDetails;
    return () => { beforeSubmitRef.current = null; };
  });
  function continueToReview() {
    if (validateDetails()) setStep('review');
  }
  return (
    <footer className="masca-cares-wizard__footer">
      {step === 'review' ? (
        <>
          <button type="button" className="masca-wizard-secondary" onClick={() => { setFocusPath('title'); setStep('details'); }}>Back to details</button>
          {hasSavePermission !== false ? <SaveButton label={label} /> : <span>Contact a MASCA administrator to publish these changes.</span>}
        </>
      ) : (
        <button type="button" className="masca-wizard-primary" onClick={continueToReview}>Next</button>
      )}
    </footer>
  );
}

function careDetailErrors(data: CareFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.title?.trim()) errors.title = 'Add a title before publishing.';
  else if (data.title.length > 90) errors.title = 'Keep the title to 90 characters or fewer.';
  if (!data.shortDescription?.trim()) errors.shortDescription = 'Add a short description before publishing.';
  else if (data.shortDescription.length > 320) errors.shortDescription = 'Keep the short description to 320 characters or fewer.';
  if (data.entryType === 'child') {
    if (!data.parent) errors.parent = 'Choose the category for this topic.';
    data.subsections?.forEach((section, sectionIndex) => {
      const titlePath = `subsections.${sectionIndex}.title`;
      if (!section.title?.trim()) errors[titlePath] = 'Add a title for this tab.';
      else if (section.title.length > 90) errors[titlePath] = 'Keep the tab title to 90 characters or fewer.';
      if (section.shortDescription && section.shortDescription.length > 500) errors[`subsections.${sectionIndex}.shortDescription`] = 'Keep the short description to 500 characters or fewer.';
      if (section.detail && section.detail.length > 5000) errors[`subsections.${sectionIndex}.detail`] = 'Keep the details to 5,000 characters or fewer.';
      section.links?.forEach((link, linkIndex) => {
        const labelPath = `subsections.${sectionIndex}.links.${linkIndex}.label`;
        const urlPath = `subsections.${sectionIndex}.links.${linkIndex}.url`;
        if (!link.label?.trim()) errors[labelPath] = 'Add a label for this link.';
        else if (link.label.length > 90) errors[labelPath] = 'Keep the link label to 90 characters or fewer.';
        if (!link.url?.trim()) errors[urlPath] = 'Add a URL for this link.';
        else if (!/^https:\/\//i.test(link.url.trim()) && !/^\/(?!\/)/.test(link.url.trim())) errors[urlPath] = 'Use a page path or secure https:// link.';
      });
    });
  }
  return errors;
}

function useCareFormData(): CareFormData {
  // Subscribe to the complete form so nested tabs, links and media refresh the preview as they change.
  useFormFields(([fields]) => JSON.stringify(Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]))));
  const { getData } = useForm();
  return (getData() ?? {}) as CareFormData;
}

function CaresPublicPreview({ data }: { data: CareFormData }) {
  return data.entryType === 'child' ? <TopicPreview data={data} /> : <CategoryPreview data={data} />;
}

function CaresReview({ data }: { data: CareFormData }) {
  return <div className="masca-cares-review" aria-label="Review Cares content">
    <div className="masca-cares-review__identity">
      <span>{data.entryType === 'child' ? 'Topic' : 'Category'}</span>
      <h3>{data.title?.trim() || 'Untitled Cares content'}</h3>
      <p>{data.shortDescription?.trim() || 'No short description added.'}</p>
    </div>
    {data.entryType === 'child' ? <TopicReview data={data} /> : <CategoryReview data={data} />}
    <section className="masca-cares-review__public">
      <h3>Public page preview</h3>
      <p>This is how the content will appear on the Cares page.</p>
      <CaresPublicPreview data={data} />
    </section>
  </div>;
}

function CategoryReview({ data }: { data: CareFormData }) {
  const { setStep, setFocusPath } = useEditor();
  const iconName = CARE_PATHWAY_ICONS.find(({ value }) => value === data.icon)?.label ?? 'Chosen automatically from the title';
  return <ReviewSection title="Category details" onEdit={() => { setFocusPath('title'); setStep('details'); }}>
    <ReviewRows rows={[
      ['Label', data.header?.trim() || 'Default label'],
      ['Icon', iconName],
      ['Title', data.title?.trim()],
      ['Description', data.shortDescription?.trim()],
    ]} />
  </ReviewSection>;
}

function TopicReview({ data }: { data: CareFormData }) {
  const { setStep, setFocusPath } = useEditor();
  const parent = data.parent && typeof data.parent === 'object' ? data.parent.title : typeof data.parent === 'string' || typeof data.parent === 'number' ? `Category ${data.parent}` : '';
  const subsections = Array.isArray(data.subsections) ? data.subsections : [];
  return <>
    <ReviewSection title="Topic details" onEdit={() => { setFocusPath('title'); setStep('details'); }}>
      <ReviewRows rows={[
        ['Category', parent || 'Not selected'],
        ['Title', data.title?.trim()],
        ['Description', data.shortDescription?.trim()],
      ]} />
    </ReviewSection>
    <div className="masca-cares-review__tabs-heading">
      <div><h3>Subtopics and tabs</h3><p>{subsections.length} {subsections.length === 1 ? 'tab' : 'tabs'} on this topic page</p></div>
      <button type="button" className="masca-wizard-text-button" onClick={() => { setFocusPath('subsections'); setStep('details'); }}>Edit tabs</button>
    </div>
    {subsections.length ? subsections.map((section, index) => {
      const path = `subsections.${index}.title`;
      const image = section.image && typeof section.image === 'object' ? section.image : null;
      const links = section.links?.filter((link) => link.label?.trim() || link.url?.trim()) ?? [];
      return <ReviewSection key={section.id ?? `${section.title}-${index}`} title={`Tab ${index + 1}: ${section.title?.trim() || 'Untitled tab'}`} onEdit={() => { setFocusPath(path); setStep('details'); }}>
        <ReviewRows rows={[
          ['Short description', section.shortDescription?.trim()],
          ['Details', section.detail?.trim()],
          ['Picture', image?.filename || image?.alt || (section.image ? 'Picture selected' : '')],
          ['Links', links.length ? links.map((link) => `${link.label || 'Untitled link'} — ${link.url || 'No URL'}`).join('\n') : 'No links'],
        ]} />
      </ReviewSection>;
    }) : <p className="masca-cares-review__empty">No tabs added. The topic page will show that more information is coming soon.</p>}
  </>;
}

function ReviewSection({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return <section className="masca-cares-review__section">
    <header><h4>{title}</h4><button type="button" className="masca-wizard-text-button" onClick={onEdit}>Edit</button></header>
    {children}
  </section>;
}

function ReviewRows({ rows }: { rows: [string, string | undefined][] }) {
  const visibleRows = rows.filter(([, value]) => value);
  return <dl>{visibleRows.length ? visibleRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>) : <div><dt>Content</dt><dd>No details added.</dd></div>}</dl>;
}

function CategoryPreview({ data }: { data: CareFormData }) {
  const Icon = icons[carePathwayIcon(data.icon, data.title ?? '')];
  return (
    <div className="masca-cares-preview" aria-label="Public category preview">
      <div className="masca-cares-preview__topline"><span>Public Cares page</span><span>Category tile</span></div>
      <article className="masca-cares-preview__category">
        <span className="masca-cares-preview__icon"><Icon size={23} aria-hidden="true" /></span>
        <span className="masca-cares-preview__eyebrow">{data.header?.trim() || 'Start here'}</span>
        <h3>{data.title?.trim() || 'Category title'}</h3>
        <p>{data.shortDescription?.trim() || 'Your short description will appear here.'}</p>
        <span className="masca-cares-preview__category-link">Explore this path <span aria-hidden="true">→</span></span>
      </article>
    </div>
  );
}

function TopicPreview({ data }: { data: CareFormData }) {
  const subsections = Array.isArray(data.subsections) ? data.subsections : [];
  const category = data.parent && typeof data.parent === 'object' ? data.parent.title : undefined;
  return (
    <div className="masca-cares-preview" aria-label="Public topic page preview">
      <div className="masca-cares-preview__topline"><span>Public Cares page</span><span>Topic page</span></div>
      <div className="masca-cares-preview__topic-hero">
        <span>‹ &nbsp; Back to Cares</span>
        <div>{category || 'Cares resources'}</div>
        <h3>{data.title?.trim() || 'Topic title'}</h3>
        <p>{data.shortDescription?.trim() || 'Your short description will appear here.'}</p>
      </div>
      {subsections.length ? (
        <div className="masca-cares-preview__topic-sections">
          {subsections.map((section, index) => {
            const image = section.image && typeof section.image === 'object' ? section.image : null;
            const links = section.links?.filter((link) => link.label?.trim() || link.url?.trim()) ?? [];
            return <article className="masca-cares-preview__panel" key={section.id ?? `${section.title}-${index}`}>
              <span>Subtopic {String(index + 1).padStart(2, '0')}</span>
              <h4>{section.title?.trim() || `Tab ${index + 1}`}</h4>
              {section.shortDescription?.trim() && <strong>{section.shortDescription}</strong>}
              <div className="masca-cares-preview__detail-grid">
                <p>{section.detail?.trim() || 'More information for this section is coming soon.'}</p>
                {section.image && <div className="masca-cares-preview__image">{image?.url ? <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- CMS media uses the configured storage URL. */}
                  <img src={image.url} alt={image.alt || ''} />
                </> : image?.alt || image?.filename || 'Selected picture will appear here'}</div>}
              </div>
              {links.length > 0 && <div className="masca-cares-preview__links">{links.map((link, linkIndex) => <span key={`${link.label}-${linkIndex}`}>{link.label || link.url}<b aria-hidden="true">↗</b></span>)}</div>}
            </article>;
          })}
        </div>
      ) : <p className="masca-cares-preview__empty">More information for this section is coming soon.</p>}
    </div>
  );
}
