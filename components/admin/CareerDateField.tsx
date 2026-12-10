'use client';
import { useField } from '@payloadcms/ui';
import type { TextFieldClientComponent } from 'payload';
import { validCareerDate } from '../../features/careers/careerModel';
import { CareerCalendarControl } from './CareerCalendarControl';
export { careerCalendarDate, careerCalendarValue } from './CareerCalendarControl';
export const CareerDateField: TextFieldClientComponent = ({ path, field, readOnly }) => {
  const { value, setValue, disabled, showError, errorMessage } = useField<string>({ path, validate: value => validCareerDate(value) || 'Choose a valid date.' });
  const locked = Boolean(readOnly || disabled);
  const label = typeof field.label === 'string' ? field.label : 'Date';
  return <div className={`field-type masca-event-dates ${field.admin?.className ?? ''}`}>
    <fieldset disabled={locked} className="masca-event-dates__fieldset">
      <legend>{label}{field.required && <span aria-hidden="true"> *</span>}</legend>
      <CareerCalendarControl label={label} value={value} onChange={setValue} disabled={locked}
        emptyLabel={path === 'closes' ? 'Rolling applications' : 'Choose date'}
        clearLabel={path === 'closes' ? 'Use rolling applications' : undefined} />
      {showError && <p role="alert" className="masca-event-dates__error">{errorMessage}</p>}
      <p>{path === 'closes' ? 'Optional. Leave empty for rolling applications.' : 'Only change this after reconfirming the role is still available.'}</p>
    </fieldset>
  </div>;
};
