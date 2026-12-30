// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import PostcardEditor from "@/app/cares-cms-preview/PostcardEditor";
import { resetPostcards } from "@/app/cares-cms-preview/postcards";
import PostcardPreview from "@/app/(frontend)/care/PostcardPreview";

beforeEach(() => {
  // jsdom doesn't implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  cleanup();
  resetPostcards();
});

it("edits a postcard in the CMS and only updates the student view on save", () => {
  render(
    <>
      <PostcardEditor />
      <PostcardPreview />
    </>,
  );
  const open = screen.getByRole("button", {
    name: "Edit postcard for Victoria",
  });
  const student = screen.getByRole("article", { name: /Victoria/ });
  fireEvent.click(open);
  const editor = within(screen.getByRole("dialog"));
  const note = "Hello from Melbourne!";
  fireEvent.change(editor.getByLabelText("Welcome note"), {
    target: { value: note },
  });
  expect(editor.getByRole("article").textContent).toContain(note);
  expect(student.textContent).not.toContain(note);
  fireEvent.click(editor.getByRole("button", { name: "Save to preview" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(student.textContent).toContain(note);
  fireEvent.click(open);
  expect(screen.getByDisplayValue(note)).toBeTruthy();
});

it("rejects missing or unsafe links and discards cancelled edits", () => {
  render(<PostcardEditor />);
  const open = screen.getByRole("button", {
    name: "Edit postcard for South Australia",
  });
  fireEvent.click(open);
  const instagram = screen.getByLabelText("Instagram") as HTMLInputElement;
  const original = instagram.value;
  const save = screen.getByRole("button", {
    name: "Save to preview",
  }) as HTMLButtonElement;
  expect(save.disabled).toBe(false);
  for (const value of ["", "https://instagram.com.example.org/test"]) {
    fireEvent.change(instagram, { target: { value } });
    expect(save.disabled).toBe(true);
  }
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  fireEvent.click(open);
  expect(screen.getByDisplayValue(original)).toBeTruthy();
});
