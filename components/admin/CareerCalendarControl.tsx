"use client";

import { lazy, Suspense, useId, useRef, useState } from "react";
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

export function CareerCalendarControl({ label, value, onChange, disabled, emptyLabel, clearLabel, showIcon }: {
  label: string;
  value?: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  emptyLabel: string;
  clearLabel?: string;
  showIcon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const date = careerCalendarDate(value);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function choose(next: string) {
    if (disabled) return;
    onChange(next);
    close();
  }

  return (
    <div onKeyDown={(event) => {
      if (open && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    }}>
      <button type="button" ref={trigger} className="masca-event-dates__summary" disabled={disabled}
        aria-label={`Choose ${label.toLowerCase()}`} aria-describedby={`${id}-value`} aria-expanded={open}
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <strong id={`${id}-value`}>{date ? dayFormat.format(date) : emptyLabel}</strong>
        {showIcon ? <CalendarDays size={18} aria-hidden /> : <span className="masca-event-dates__change">{open ? "Hide calendar" : "Choose date"}</span>}
      </button>
      {open && <div id={id} className="masca-event-dates__calendar">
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
      </div>}
      {clearLabel && value && <button type="button" className="masca-wizard-text-button" disabled={disabled}
        onClick={() => choose("")}>{clearLabel}</button>}
    </div>
  );
}
