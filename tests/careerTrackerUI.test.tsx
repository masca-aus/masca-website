// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TrackerBoard } from "@/app/(frontend)/careers/tracker/TrackerBoard";
import { TrackerEditor } from "@/components/admin/careerTracker/TrackerEditor";
import { saveTrackerRecord } from "@/features/careerTracker/actions";
import type { Group } from "@/features/careerTracker/model";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/features/careerTracker/actions", () => ({ saveTrackerRecord: vi.fn() }));

const employer: Group = {
  id: "company",
  name: "Example employer (demo)",
  countries: ["Malaysia", "Australia"],
  industries: ["Technology"],
  revision: 1,
  roles: [
    {
      id: "intern",
      revision: 2,
      companyId: "company",
      title: "Computer Science Internship",
      country: "Australia",
      program: "Internship",
      disciplines: ["Computer Science"],
      status: "Open",
      deadline: "",
      link: "example.com",
      published: true,
    },
    {
      id: "grad",
      revision: 1,
      companyId: "company",
      title: "Finance Graduate",
      country: "Malaysia",
      program: "Graduate",
      disciplines: ["Finance"],
      status: "Closed",
      deadline: "",
      link: "example.com",
      published: true,
    },
  ],
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("removes just one active filter and leaves closed roles without an Apply link", () => {
  render(<TrackerBoard groups={[employer]} />);
  choose("Country", "Australia");
  const program = screen.getByRole("button", { name: "Internships" });
  fireEvent.click(program);
  choose("Discipline", "Computer Science");

  expect(screen.getByText("1 employer · 1 opportunity")).toBeTruthy();
  expect(screen.queryByText("Finance Graduate")).toBeNull();
  choose("Country", "Malaysia");
  expect(screen.getByText("0 employers · 0 opportunities")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Remove Country filter" }));
  expect(screen.getByRole("combobox", { name: /^Country/ }).textContent).toContain("Any country");
  expect(program.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("combobox", { name: /^Discipline/ }).textContent).toContain("Computer Science");
  expect(screen.getByText("1 employer · 1 opportunity")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  const closed = screen.getByText("Finance Graduate").closest("article")!;
  expect(within(closed).queryByRole("link", { hidden: true })).toBeNull();
  const open = screen.getByText("Computer Science Internship").closest("article")!;
  expect(within(open).getByRole("link", { hidden: true }).getAttribute("href")).toBe("https://example.com");
});

it("intersects program search and country on the same opportunity", () => {
  render(<TrackerBoard groups={[employer]} />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "finance" } });
  expect(screen.getByText("1 employer · 1 opportunity")).toBeTruthy();
  choose("Country", "Australia");
  expect(screen.getByText("0 employers · 0 opportunities")).toBeTruthy();
});

function choose(label: string, value: string) {
  const field = screen.getByRole("combobox", { name: new RegExp(`^${label}\\b`) });
  expect(field.tagName).toBe("BUTTON");
  fireEvent.click(field);
  fireEvent.click(screen.getByRole("option", { name: value }));
}

it("saves an opportunity as a draft and retains the form if the server rejects it", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("Save failed. Your entries are still here.");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Add opportunity" }));
  fireEvent.change(screen.getByLabelText("Program name"), { target: { value: "Preview test" } });
  choose("Country", "Malaysia");
  choose("Type", "Internship");
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));

  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Save failed"));
  const record = vi.mocked(saveTrackerRecord).mock.calls[0][0];
  expect(record.get("companyId")).toBe("company");
  expect(record.get("publication")).toBe("Draft");
  expect((screen.getByLabelText("Program name") as HTMLInputElement).value).toBe("Preview test");
});

it("moves a published opportunity back to draft without changing its application status", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Edit Finance Graduate" }));
  fireEvent.click(screen.getByRole("button", { name: "Move to draft" }));

  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("draft"));
  const record = vi.mocked(saveTrackerRecord).mock.calls[0][0];
  expect(record.get("id")).toBe("grad");
  expect(record.get("publication")).toBe("Draft");
  expect(record.get("status")).toBe("Closed");
});

it("publishes a draft with the selected disciplines even after narrowing the picker", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Add opportunity" }));
  fireEvent.change(screen.getByLabelText("Program name"), { target: { value: "Preview test" } });
  choose("Country", "Australia");
  choose("Type", "Graduate");
  fireEvent.click(screen.getByRole("button", { name: "Choose disciplines" }));
  fireEvent.change(screen.getByRole("searchbox", { name: "Search disciplines" }), { target: { value: "computer" } });
  fireEvent.click(screen.getByRole("checkbox", { name: "Computer Science" }));
  fireEvent.change(screen.getByRole("searchbox", { name: "Search disciplines" }), { target: { value: "finance" } });
  fireEvent.click(screen.getByRole("checkbox", { name: "Finance" }));
  fireEvent.keyDown(screen.getByRole("searchbox", { name: "Search disciplines" }), { key: "Escape" });
  expect(screen.queryByRole("checkbox", { name: "Finance" })).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Change disciplines" }));
  choose("Status", "Rolling");
  fireEvent.change(screen.getByLabelText(/Application link or email/), { target: { value: "example.com" } });
  fireEvent.click(screen.getByRole("button", { name: "Publish" }));

  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("visible"));
  const record = vi.mocked(saveTrackerRecord).mock.calls[0][0];
  expect(record.getAll("disciplines")).toEqual(["Computer Science", "Finance"]);
  expect(record.get("publication")).toBe("Published");
  expect(record.get("status")).toBe("Rolling");
});

it("saves a company directly with all chosen industries after a search", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: "Add company" }));
  fireEvent.change(screen.getByLabelText("Company name"), { target: { value: "Demo supplier" } });
  expect(screen.queryByRole("combobox", { name: /Country/ })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Choose industries" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Technology" }));
  fireEvent.change(screen.getByRole("searchbox", { name: "Search industries" }), { target: { value: "energy" } });
  fireEvent.click(screen.getByRole("checkbox", { name: "Energy" }));
  fireEvent.click(screen.getByRole("button", { name: "Save company" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Company saved"));
  const form = vi.mocked(saveTrackerRecord).mock.calls[0][0];
  expect(form.get("name")).toBe("Demo supplier");
  expect(form.has("countries")).toBe(false);
  expect(form.getAll("industries")).toEqual(["Technology", "Energy"]);
});

it("shows directory-wide overview totals even when the directory is filtered", () => {
  const mixed = { ...employer, roles: employer.roles.map((role, index) => ({ ...role, published: index === 1 })) };
  const empty = { ...employer, id: "empty", name: "Another company", roles: [] };
  const view = render(<TrackerEditor groups={[mixed, empty]} canEdit={false} />);
  function counts() {
    return within(screen.getByLabelText("Tracker overview")).getAllByRole("button").map((cell) => cell.querySelector("strong")?.textContent);
  }
  expect(counts()).toEqual(["2", "1", "1", "0", "0", "1"]);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "No matching company" } });
  expect(screen.getByText("No companies match your search or filters.")).toBeTruthy();
  expect(counts()).toEqual(["2", "1", "1", "0", "0", "1"]);
  view.rerender(<TrackerEditor groups={[]} canEdit />);
  expect(counts()).toEqual(["0", "0", "0", "0", "0", "0"]);
});

it("searches by opportunity and filters the company table by industry", () => {
  render(<TrackerEditor groups={[employer]} canEdit={false} />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Finance Graduate" } });
  expect(screen.getByRole("button", { name: employer.name })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Filters" }));
  choose("Industry", "Energy");
  expect(screen.queryByRole("button", { name: employer.name })).toBeNull();
  expect(screen.queryByRole("button", { name: "Add company" })).toBeNull();
});

it("previews a local logo, discards invalid uploads and removes an existing logo on save", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  const url = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  try {
    render(<TrackerEditor groups={[{ ...employer, logoUrl: "/stored" }]} canEdit />);
    fireEvent.click(screen.getByRole("button", { name: employer.name }));
    fireEvent.click(menuFor(/Company actions:/).getByText("Edit company"));
    const picker = screen.getByLabelText("Company logo", { selector: "input" }) as HTMLInputElement;
    fireEvent.change(picker, { target: { files: [new File(["image"], "mark.png", { type: "image/png" })] } });
    expect(screen.getByAltText("Company logo preview").getAttribute("src")).toBe("blob:preview");
    fireEvent.change(picker, { target: { files: [new File(["invalid"], "mark.txt", { type: "text/plain" })] } });
    expect(picker.validity.valid).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Discard file" }));
    expect(picker.validity.valid).toBe(true);
    expect(screen.getByAltText("Company logo preview").getAttribute("src")).toBe("/stored");
    fireEvent.click(screen.getByRole("button", { name: "Remove logo" }));
    expect(screen.queryByAltText("Company logo preview")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Save company" }));
    await waitFor(() => expect(vi.mocked(saveTrackerRecord)).toHaveBeenCalled());
    expect(vi.mocked(saveTrackerRecord).mock.calls[0][0].get("removeLogo")).toBe("true");
  } finally {
    url.mockRestore();
    revoke.mockRestore();
  }
});

it("includes the skyline in the initial markup and prioritises only the first logos", () => {
  const groups = Array.from({ length: 5 }, (_, i) => ({
    ...employer, id: String(i), logoUrl: `/logos/${i}`,
  }));
  const { container } = render(<TrackerBoard groups={groups} />);
  expect(container.querySelector('header svg[viewBox="0 0 560 232"]')).toBeTruthy();
  expect(container.querySelectorAll('summary img[loading="eager"]')).toHaveLength(4);
  expect(container.querySelectorAll('summary img[loading="lazy"]')).toHaveLength(1);
});

it("uses the saved company logo in both directories", () => {
  const group = { ...employer, logoUrl: "/api/career-tracker/logos/demo?v=2" };
  const board = render(<TrackerBoard groups={[group]} />);
  expect(board.container.querySelector("img")?.getAttribute("src")).toBe(group.logoUrl);
  board.unmount();
  const cms = render(<TrackerEditor groups={[group]} canEdit={false} />);
  expect(cms.container.querySelector("img")?.getAttribute("src")).toBe(group.logoUrl);
});

it("prefills the country and clears an incompatible state when changing it", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  const company: Group = { ...employer, countries: ["Malaysia"], roles: [] };
  render(<TrackerEditor groups={[company]} canEdit />);
  const columns = screen.getAllByRole("columnheader").map((cell) => cell.textContent);
  expect(columns.slice(0, 3)).toEqual(["Company", "Industry", "Country"]);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Add opportunity" }));
  expect(screen.getByRole("combobox", { name: /Country/ }).textContent).toContain("Malaysia");
  choose("State/Territory", "Selangor");
  choose("Country", "Australia");
  expect(screen.getByRole("combobox", { name: /State/ }).textContent).not.toContain("Selangor");
  choose("State/Territory", "Victoria");
  fireEvent.change(screen.getByLabelText("Program name"), { target: { value: "Finance graduate intake" } });
  choose("Type", "Graduate");
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(vi.mocked(saveTrackerRecord)).toHaveBeenCalled());
  expect(vi.mocked(saveTrackerRecord).mock.calls[0][0].get("country")).toBe("Australia");
  expect(vi.mocked(saveTrackerRecord).mock.calls[0][0].get("state")).toBe("Victoria");
});

it("loads, changes and clears an existing deadline with the CMS calendar", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("Keep the form open.");
  const company = { ...employer, roles: [{ ...employer.roles[0], deadline: "2027-01-31" }] };
  render(<TrackerEditor groups={[company]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Edit Computer Science Internship" }));
  const trigger = screen.getByRole("button", { name: "Choose deadline" });
  expect(trigger.textContent).toContain("31 Jan 2027");
  fireEvent.click(trigger);
  fireEvent.pointerDown(screen.getByLabelText("Program name"));
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(trigger);
  fireEvent.click(await screen.findByRole("button", { name: "Next month" }));
  fireEvent.click(screen.getByRole("option", { name: /February 3rd, 2027/ }));
  expect(trigger.textContent).toContain("3 Feb 2027");
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByRole("alert");
  expect(vi.mocked(saveTrackerRecord).mock.calls[0][0].get("deadline")).toBe("2027-02-03");
  fireEvent.click(trigger);
  fireEvent.click(await screen.findByRole("button", { name: "Clear deadline" }));
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  const saved = vi.mocked(saveTrackerRecord).mock.calls[1][0];
  expect(saved.get("deadline")).toBe("");
  expect(saved.get("status")).toBe("Open");
});

it("summarises opportunities and keeps all eligible disciplines accessible to viewers", () => {
  const disciplines = ["Computer Science", "Finance", "Economics", "Business"];
  const roles = [{ ...employer.roles[0], disciplines, state: "Victoria" }, { ...employer.roles[1], published: false }];
  render(<TrackerEditor groups={[{ ...employer, roles }]} canEdit={false} />);
  expect(screen.getByText("1 published · 1 draft")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  expect(screen.getByText("Internship · Australia · Victoria")).toBeTruthy();
  const trigger = screen.getByRole("button", { name: "+2 more" });
  const panel = document.getElementById(trigger.getAttribute("popovertarget")!)!;
  expect(Array.from(panel.querySelectorAll("li"), (item) => item.textContent)).toEqual(disciplines);
  expect(screen.queryByRole("button", { name: /Edit / })).toBeNull();
  expect(screen.getByRole("link", { name: /Application link for Computer/ }).getAttribute("href")).toBe("https://example.com");
});

it("filters by published status, preserves search and restores the expanded company after editing", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: "Closed 1" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Finance" } });
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  expect(screen.queryByText("Computer Science Internship")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Edit Finance Graduate" }));
  expect(screen.getByText(/without an Apply link/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("Finance Graduate");
  expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("Finance");
  expect(screen.getByRole("button", { name: "Closed 1" }).getAttribute("aria-pressed")).toBe("true");
});

it("creates a new intake privately without inheriting a live status, deadline or record ID", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[{ ...employer, roles: [{ ...employer.roles[0], deadline: "May 2027" }] }]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(menuFor(/More actions for Computer Science/).getByText("Duplicate"));
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await screen.findByText(/saved as a draft/);
  const form = vi.mocked(saveTrackerRecord).mock.calls[0][0];
  expect(Object.fromEntries(form)).toMatchObject({ id: "", status: "", deadline: "", publication: "Draft", companyId: employer.id });
});

it("lets an editor start from the directory and choose an existing company", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: "Add opportunity from directory" }));
  choose("Company", employer.name);
  fireEvent.change(screen.getByLabelText("Program name"), { target: { value: "Research" } });
  choose("Country", "Australia");
  choose("Type", "Internship");
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await screen.findByText(/saved as a draft/);
  expect(vi.mocked(saveTrackerRecord).mock.calls[0][0].get("companyId")).toBe(employer.id);
});

// jsdom does not render native popovers. Resolve the panel tied to the actual trigger.
function menuFor(name: RegExp) {
  const trigger = screen.getByRole("button", { name });
  fireEvent.click(trigger);
  return within(document.getElementById(trigger.getAttribute("popovertarget")!)!);
}

it("updates just application status and uses the saved revision for Undo", async () => {
  vi.mocked(saveTrackerRecord).mockResolvedValue("");
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(menuFor(/Applications for Computer Science/).getByText("Closed"));
  fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
  await screen.findByText("Previous application status restored.");
  const [change, undo] = vi.mocked(saveTrackerRecord).mock.calls.map(([form]) => Object.fromEntries(form));
  expect(change).toEqual({ kind: "status", id: "intern", companyId: employer.id, revision: "2", status: "Closed" });
  expect(undo).toEqual({ ...change, revision: "3", status: "Open" });
});

it("uses a local employer icon, falls back to initials and prioritises CMS uploads", () => {
  const group = { ...employer, name: "CIMB" };
  const board = render(<TrackerBoard groups={[group]} />);
  const icon = board.container.querySelector("img")!;
  expect(icon.getAttribute("src")).toBe("/tracker-logos/cimb.com.webp");
  fireEvent.error(icon);
  expect(board.container.querySelector("img")).toBeNull();
  expect(screen.getByText("C")).toBeTruthy();
  const logoUrl = "/api/career-tracker/logos/company?v=2";
  board.rerender(<TrackerBoard groups={[{ ...group, logoUrl }]} />);
  expect(board.container.querySelector("img")?.getAttribute("src")).toBe(logoUrl);
  board.rerender(<TrackerBoard groups={[employer]} />);
  expect(board.container.querySelector("img")).toBeNull();
});

it("offers a matching company and reuses it for the first program", () => {
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: "Add company" }));
  fireEvent.change(screen.getByLabelText("Company name"), { target: { value: "  " + employer.name.toUpperCase() } });
  fireEvent.click(screen.getByRole("button", { name: "Use existing company" }));
  const data = new FormData(screen.getByRole("form") as HTMLFormElement);
  expect(data.get("companyId")).toBe(employer.id);
  expect(data.has("newCompany")).toBe(false);
  expect(data.get("kind")).toBe("role");
});

it("checks publishing fields independently of draft requirements", () => {
  render(<TrackerEditor groups={[employer]} canEdit />);
  fireEvent.click(screen.getByRole("button", { name: employer.name }));
  fireEvent.click(screen.getByRole("button", { name: "Add opportunity" }));
  const checks = within(screen.getByLabelText("Publishing requirements"));
  expect(checks.getAllByText("Missing")).toHaveLength(3);
  choose("Status", "Rolling");
  expect(checks.getByText(/No exact closing date/)).toBeTruthy();
  const link = screen.getByLabelText(/Application link or email/);
  fireEvent.change(link, { target: { value: "example.com" } });
  expect(checks.getByRole("link").getAttribute("href")).toBe("https://example.com");
  expect(checks.getAllByText("Complete")).toHaveLength(2);
  fireEvent.change(link, { target: { value: "invalid" } });
  expect(checks.queryByRole("link")).toBeNull();
  expect(checks.getAllByText("Missing")).toHaveLength(2);
});

it("toggles from company cells while keeping actions and expanded details independent", () => {
  render(<TrackerEditor groups={[employer]} canEdit />);
  const toggle = screen.getByRole("button", { name: employer.name });
  const row = toggle.closest("tr")!;
  fireEvent.click(within(row).getByText("Technology"));
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(screen.getByText("Computer Science Internship"));
  fireEvent.click(within(row).getByRole("button", { name: /Company actions/ }));
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(row.cells[2]);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(row.cells[3]);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

it("clears the CMS query without replacing the search field and restores all company rows", () => {
  const other = { ...employer, id: "other", name: "Another company", roles: [] };
  render(<TrackerEditor groups={[employer, other]} canEdit />);
  const field = screen.getByRole("searchbox") as HTMLInputElement;
  fireEvent.change(field, { target: { value: "Finance" } });
  expect(screen.queryByRole("button", { name: other.name })).toBeNull();
  expect(screen.getByText("1 company · 1 opportunity")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByRole("searchbox")).toBe(field);
  expect(field.value).toBe("");
  expect(screen.getByText("2 companies · 2 opportunities")).toBeTruthy();
});

it("preserves the expanded public employer when narrowing a search", () => {
  render(<TrackerBoard groups={[employer]} />);
  const company = screen.getByText(employer.name).closest("details")!;
  company.open = true;
  const field = screen.getByRole("searchbox") as HTMLInputElement;
  fireEvent.change(field, { target: { value: "Fin" } });
  fireEvent.change(field, { target: { value: "Finance" } });
  expect(screen.getByText(employer.name).closest("details")).toBe(company);
  expect(company.open).toBe(true);
  expect(screen.queryByText("Computer Science Internship")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(field.value).toBe("");
  expect(screen.getByText("1 employer · 2 opportunities")).toBeTruthy();
});
