"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  Heading2,
  List,
  ListOrdered,
  Link2,
  ImagePlus,
  Undo,
  Redo,
} from "lucide-react";
import type { Entry } from "@/features/care/library";
import { clean } from "@/features/care/clean";

export default function Editor({
  item,
  save,
  back,
  context,
  notice,
  pending,
}: {
  notice: React.ReactNode;
  pending: boolean;
  item: Entry;
  save: (e: Entry) => Promise<boolean>;
  back: () => void;
  context: string;
}) {
  const [title, setTitle] = useState(item.revision?.title ?? item.title);
  const body = useRef<HTMLDivElement>(null),
    upload = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(false),
    [state, status] = useState(""),
    [count, words] = useState(0);
  const [html, setHtml] = useState("");
  const [start] = useState(item.revision?.description ?? item.description);
  function stats() {
    words(
      body.current?.innerText.trim().split(/\s+/).filter(Boolean).length || 0,
    );
  }
  useEffect(() => {
    if (body.current) {
      body.current.innerHTML = clean(start);
      stats();
    }
  }, [start]);
  const dirty = state === "Unsaved changes";
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function write(nextTitle = title, publish = false) {
    const description = clean(body.current?.innerHTML || "");
    const draft = { title: nextTitle, description };
    if (
      publish &&
      (!nextTitle.trim() ||
        (!body.current?.innerText.trim() &&
          !body.current?.querySelector("img")))
    ) {
      alert("Enter a title and content first.");
      return;
    }
    if (publish && !confirm("Publish this guide on the Cares page?")) return;
    const next = publish
      ? {
          ...item,
          ...draft,
          updated: new Date().toISOString(),
          draft: false,
          revision: undefined,
        }
      : item.draft
        ? { ...item, ...draft }
        : { ...item, revision: draft };
    if (await save(next)) {
      status("Draft saved");
      if (publish) back();
    }
  }
  function command(key: string, value?: string) {
    body.current?.focus();
    document.execCommand(key, false, value);
    stats();
    status("Unsaved changes");
  }
  return (
    <div className="writer">
      <div className="writerbar">
        <button
          disabled={pending}
          onClick={() => {
            if (!dirty || confirm("Discard unsaved changes?")) back();
          }}
        >
          <ArrowLeft size={16} />
          {context}
        </button>
        <div className="actions">
          <button
            onClick={() => {
              setHtml(clean(body.current?.innerHTML || ""));
              setPreview(!preview);
            }}
          >
            {preview ? "Continue editing" : "Preview"}
          </button>
          <button
            className="primary"
            disabled={pending}
            onClick={() => write(title, true)}
          >
            Publish
          </button>
        </div>
      </div>
      {notice}
      <div className="sheet">
        <span>{item.draft ? "Draft" : "Published article"}</span>
        {preview && (
          <article>
            <h1>{title}</h1>
            <div className="copy" dangerouslySetInnerHTML={{ __html: html }} />
          </article>
        )}
        <fieldset
          style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}
          disabled={pending}
          hidden={preview}
        >
          <textarea
            rows={2}
            aria-label="Article title"
            className="headline"
            placeholder="Article title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              status("Unsaved changes");
            }}
          />
          <div className="format">
            {(
              [
                ["bold", Bold],
                ["italic", Italic],
                ["underline", Underline],
                ["formatBlock", Heading2],
                ["insertUnorderedList", List],
                ["insertOrderedList", ListOrdered],
                ["createLink", Link2],
                ["insertImage", ImagePlus],
                ["undo", Undo],
                ["redo", Redo],
              ] as const
            ).map(([key, Icon], i) => {
              const label = [
                "Bold",
                "Italic",
                "Underline",
                "Heading",
                "Bullets",
                "Numbering",
                "Link",
                "Image",
                "Undo",
                "Redo",
              ][i];
              return (
                <button
                  key={key}
                  title={label}
                  aria-label={label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (i === 7) return upload.current?.click();
                    if (i === 6) {
                      const url = prompt("Enter an https:// link");
                      if (!url) return;
                      if (!/^https:\/\//i.test(url))
                        return alert(
                          "Use a secure link starting with https://.",
                        );
                      return command(key, url);
                    }
                    command(
                      key,
                      i === 3
                        ? document.queryCommandValue("formatBlock") === "h2"
                          ? "p"
                          : "h2"
                        : undefined,
                    );
                  }}
                >
                  <Icon size={17} />
                </button>
              );
            })}
          </div>
          <input
            hidden
            type="file"
            ref={upload}
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              if (
                file.size > 400000 ||
                !/^image\/(jpeg|webp|png)$/.test(file.type)
              )
                return alert("Choose a PNG, JPEG or WebP below 400 KB.");
              const reader = new FileReader();
              reader.onload = () =>
                command("insertImage", String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
          <div
            className="copy"
            data-placeholder="Start writing your guide…"
            ref={body}
            role="textbox"
            aria-label="Article content"
            aria-multiline
            contentEditable={!pending}
            suppressContentEditableWarning
            onPaste={(e) => {
              e.preventDefault();
              command("insertText", e.clipboardData.getData("text/plain"));
            }}
            onDrop={(e) => e.preventDefault()}
            onInput={() => {
              stats();
              status("Unsaved changes");
            }}
          />
        </fieldset>
        <footer>
          {count} words<span role="status">{state}</span>
          <button disabled={pending} onClick={() => write()}>
            Save draft
          </button>
        </footer>
      </div>
    </div>
  );
}
