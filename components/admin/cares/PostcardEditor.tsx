"use client";

import { PenLine, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import CommunityPostcard, {
  Stamp,
} from "@/app/(frontend)/care/CommunityPostcard";
import { stateStamps } from "@/features/care/stamps";
import {
  noteLimit,
  postcardError,
  type Postcard,
} from "@/features/care/postcards";
import "./postcard-editor.css";

type CardActions = {
  saveCard: (index: number, card: Postcard) => Promise<boolean>;
  error: string;
  pending: boolean;
};
export default function PostcardEditor({
  cards,
  ...actions
}: CardActions & { cards: Postcard[] }) {
  const [selected, select] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  return (
    <>
      <div className="grid postcard-grid">
        {stateStamps.map((stamp, index) => {
          const card = cards[index];
          return (
            <button
              type="button"
              className="tile"
              key={stamp.code}
              aria-haspopup="dialog"
              aria-label={`Edit postcard for ${stamp.name}`}
              onClick={() => {
                setMessage("");
                select(index);
              }}
            >
              <div className="postcard-thumbnail" aria-hidden="true">
                <Stamp index={index} />
              </div>
              <strong>{stamp.name}</strong>
              <p>
                {[
                  card.instagramUrl && "Instagram",
                  card.whatsappUrl && "WhatsApp",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <footer>
                Edit postcard <PenLine size={15} aria-hidden="true" />
              </footer>
            </button>
          );
        })}
      </div>
      <div role="status" className="postcard-status">
        {message}
      </div>
      {selected !== null && (
        <EditDialog
          {...actions}
          index={selected}
          initial={cards[selected]}
          onSaved={() =>
            setMessage(
              `${stateStamps[selected].name} postcard updated on the Cares page.`,
            )
          }
          onClose={() => select(null)}
        />
      )}
    </>
  );
}

function EditDialog({
  index,
  initial,
  onClose,
  onSaved,
  saveCard,
  error: saveError,
  pending,
}: CardActions & {
  index: number;
  initial: Postcard;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(initial);

  const error = postcardError(draft);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function update(field: keyof Postcard, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <dialog
      ref={dialog}
      className="postcard-dialog"
      aria-labelledby="postcard-title"
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (error) return;
          if (!(await saveCard(index, { ...draft, note: draft.note.trim() })))
            return;
          onSaved();
          dialog.current?.close();
        }}
      >
        <div className="postcard-heading">
          <h2 id="postcard-title">Edit {stateStamps[index].name} postcard</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="postcard-layout">
          <div className="postcard-fields">
            <div className="postcard-heading">
              <label htmlFor="postcard-note">Welcome note</label>
              <span id="postcard-count">
                {draft.note.length} / {noteLimit}
              </span>
            </div>
            <textarea
              id="postcard-note"
              aria-describedby="postcard-count"
              rows={4}
              maxLength={noteLimit}
              required
              value={draft.note}
              onChange={(e) => update("note", e.target.value)}
            />
            <label>
              Instagram
              <input
                type="url"
                placeholder="https://www.instagram.com/…"
                value={draft.instagramUrl}
                onChange={(e) => update("instagramUrl", e.target.value.trim())}
              />
            </label>
            <label>
              WhatsApp group
              <input
                type="url"
                placeholder="https://chat.whatsapp.com/…"
                value={draft.whatsappUrl}
                onChange={(e) => update("whatsappUrl", e.target.value.trim())}
              />
            </label>
            {error || saveError ? (
              <p role="alert">{error || saveError}</p>
            ) : (
              <p>Leave a link blank to hide it. Keep at least one.</p>
            )}
          </div>
          <div
            className="postcard-sample"
            role="region"
            aria-label="Student preview"
          >
            <CommunityPostcard index={index} card={draft} preview />
          </div>
        </div>
        <footer>
          <span>Saving updates the public page.</span>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            className="primary"
            type="submit"
            disabled={!!error || pending}
          >
            {pending ? "Saving…" : "Save postcard"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
