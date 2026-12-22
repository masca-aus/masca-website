"use client";

import { useId, useState, type ReactNode } from "react";
import { autoUpdate, flip, offset, shift, useFloating } from "@floating-ui/react-dom";
import { ChevronDown, Ellipsis } from "lucide-react";

export function TrackerMenu({ label, status, children, disabled }: {
  label: string;
  status?: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { refs: { setReference, setFloating }, floatingStyles, isPositioned } = useFloating({
    open, placement: status === undefined ? "bottom-end" : "bottom-start", strategy: "fixed",
    middleware: [offset(5), flip({ padding: 10 }), shift({ padding: 10 })],
    whileElementsMounted: autoUpdate,
  });

  return (
    <>
      <button type="button" aria-label={label} title={label} disabled={disabled}
        className={status === undefined ? "tracker-editor__dots" : "tracker-editor__badge"}
        data-state={status} popoverTarget={id} aria-expanded={open} ref={setReference}>
        {status === undefined ? <Ellipsis size={19} aria-hidden /> :
          <>{status || "Set status"}<ChevronDown size={13} aria-hidden /></>}
      </button>
      <div id={id} popover="auto" className="tracker-editor__menu" style={floatingStyles} data-positioned={isPositioned}
        ref={open ? setFloating : null} onToggle={(event) => setOpen(event.newState === "open")}
        onClick={(event) => {
          if ((event.target as Element).closest("button,a")) event.currentTarget.hidePopover?.();
        }}>
        {children}
      </div>
    </>
  );
}
