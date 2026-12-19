"use client";

import { lazy, Suspense, useEffect, useId, useRef, useState } from "react";
import { autoUpdate, flip, offset, shift, size, useFloating } from "@floating-ui/react-dom";
import { CalendarDays } from "lucide-react";
import { validCareerDate } from "@/features/careers/careerModel";
import "./eventDateRange.css";

const Calendar = lazy(() => import("./EventCalendar"));
const dayFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric" });

export function careerCalendarDate(value?: string | null) {
  if (!value || !validCareerDate(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}
export function careerCalendarValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function CareerCalendarControl({ label, value, onChange, disabled, emptyLabel, clearLabel, textPlaceholder, popover = false }: {
  label: string;
  value?: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  emptyLabel: string;
  clearLabel?: string;
  textPlaceholder?: string;
  popover?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const { refs: { reference, setReference, setFloating }, floatingStyles } = useFloating<HTMLButtonElement>({
    open, placement: "bottom-start", strategy: "fixed", whileElementsMounted: autoUpdate,
    middleware: [
      offset(6), flip({ padding: 8 }), shift({ padding: 8 }),
      size({ padding: 8, apply({ elements, rects, availableHeight, availableWidth }) {
        Object.assign(elements.floating.style, {
          width: `${Math.min(rects.reference.width, Math.max(0, availableWidth))}px`,
          maxHeight: `${Math.max(0, availableHeight)}px`,
        });
      } }),
    ],
  });
  useEffect(() => {
    if (!popover || !open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open, popover]);
  const date = careerCalendarDate(value);

  function close() {
    setOpen(false);
    reference.current?.focus({ preventScroll: true });
  }
  function choose(next: string) {
    if (disabled) return;
    onChange(next);
    close();
  }

  const clearButton = clearLabel && value ? (
    <button type="button" className="masca-wizard-text-button" disabled={disabled} onClick={() => choose("")}>
      {clearLabel}
    </button>
  ) : null;

  return (
    <div ref={root} onBlur={(event) => {
      if (popover && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (open && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    }}>
      <button type="button" ref={setReference} className="masca-event-dates__summary" disabled={disabled}
        aria-label={`Choose ${label.toLowerCase()}`} aria-describedby={`${id}-value`} aria-expanded={open}
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <strong id={`${id}-value`}>{date ? dayFormat.format(date) : (textPlaceholder && value) || emptyLabel}</strong>
        {popover ? <CalendarDays size={18} aria-hidden /> : <span className="masca-event-dates__change">{open ? "Hide calendar" : "Choose date"}</span>}
      </button>
      {open && <div id={id} ref={popover ? setFloating : undefined}
        style={popover ? floatingStyles : undefined} className="masca-event-dates__calendar">
        {textPlaceholder && <label className="tracker-editor__field">
          Deadline text
          <input value={value ?? ""} maxLength={150} placeholder={textPlaceholder} disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); close(); } }} />
        </label>}
        <Suspense fallback={<p role="status">Loading calendar…</p>}>
          <Calendar inline selected={date} calendarStartDay={1} disabled={disabled}
            onChange={(day) => { if (day) choose(careerCalendarValue(day)); }}
            renderCustomHeader={({ monthDate, decreaseMonth, increaseMonth }) => (
              <div className="masca-event-dates__month-heading">
                <button type="button" aria-label="Previous month" onClick={decreaseMonth}>‹</button>
                <strong aria-live="polite">{monthFormat.format(monthDate)}</strong>
                <button type="button" aria-label="Next month" onClick={increaseMonth}>›</button>
              </div>
            )} />
        </Suspense>
        {popover && clearButton}
      </div>}
      {!popover && clearButton}
    </div>
  );
}
