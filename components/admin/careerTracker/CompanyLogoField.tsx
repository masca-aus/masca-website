"use client";

import { useEffect, useRef, useState } from "react";
import { CompanyIcon } from "./CompanyIcon";
import { ImagePlus } from "lucide-react";
import { logoInputError, logoTypes } from "@/features/careerTracker/logoInput";

export function CompanyLogoField({ initial, name }: { initial?: string | null; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  function clearSelection() {
    if (input.current) {
      input.current.value = "";
      input.current.setCustomValidity("");
    }
    setPreview("");
    setError("");
  }

  const src = preview || (removed ? null : initial);
  return (
    <fieldset className="tracker-editor__logo" data-masca-inline-upload>
      <legend>Company logo <span className="tracker-editor__required">(optional)</span></legend>
      <div className="tracker-editor__logoRow">
        <span className="tracker-editor__logoPreview">
          {src ? (
            // The selected image can be a local object URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="Company logo preview" />
          ) : name.trim() ? <CompanyIcon company={{ name: name.trim() }} /> : <ImagePlus size={25} aria-hidden />}
        </span>
        <div>
          <div className="tracker-editor__actions">
            <label className="tracker-editor__button tracker-editor__fileButton">
              {src ? "Replace logo" : "Choose logo"}
              <input ref={input} name="logo" type="file" accept={logoTypes.join(",")}
                aria-label="Company logo" aria-describedby="tracker-logo-hint" aria-invalid={!!error}
                onChange={(event) => {
                  const selected = event.currentTarget.files?.[0];
                  const message = selected ? logoInputError(selected) : "";
                  event.currentTarget.setCustomValidity(message);
                  setError(message);
                  setPreview(selected && !message ? URL.createObjectURL(selected) : "");
                  if (selected && !message) setRemoved(false);
                }} />
            </label>
            {error ? (
              <button type="button" className="tracker-editor__textButton" onClick={clearSelection}>Discard file</button>
            ) : src && (
              <button type="button" className="tracker-editor__textButton" onClick={() => {
                clearSelection();
                setRemoved(true);
              }}>Remove logo</button>
            )}
          </div>
          <p id="tracker-logo-hint" className="tracker-editor__hint">PNG, JPG or WebP up to 768 KB.</p>
        </div>
      </div>
      {!src && <p className="tracker-editor__hint">Without an upload, we use a saved website icon or the company’s initials.</p>}
      {error && <p className="masca-wizard-error" role="alert">{error}</p>}
      {removed && <input type="hidden" name="removeLogo" value="true" />}
    </fieldset>
  );
}
