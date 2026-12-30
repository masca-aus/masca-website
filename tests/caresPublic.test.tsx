// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Directory } from "@/app/(frontend)/care/Guides";
import CareHeroActions from "@/app/(frontend)/care/CareHeroActions";
import { initialContent } from "@/features/care/seed";
import { carePage } from "@/features/care/publicCarePage";

const { rows } = initialContent;
const { pathwaysIntro } = carePage(rows);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/care");
});

it("moves focus to helplines immediately when motion is reduced", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  render(
    <>
      <CareHeroActions
        primary="Explore resources"
        secondary="View helplines"
        secondaryUrl="#helplines"
      />
      <div id="helplines" tabIndex={-1} />
    </>,
  );
  const target = document.getElementById("helplines")!;
  target.scrollIntoView = vi.fn();
  fireEvent.click(screen.getByText("View helplines"));
  expect(target.scrollIntoView).toHaveBeenCalledWith({
    behavior: "instant",
    block: "start",
  });
  expect(document.activeElement).toBe(target);
  expect(location.hash).toBe("#helplines");
});

it("keeps search results usable by keyboard and returns focus on Escape", () => {
  render(<Directory rows={rows} intro={pathwaysIntro} />);
  const input = screen.getByRole("searchbox");
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "sambal" } });
  const results = screen.getByRole("region", { name: "Matching guides" });
  const link = within(results).getByRole("link", { name: /sambal/i });
  fireEvent.blur(input, { relatedTarget: link });
  expect(results.hasAttribute("inert")).toBe(false);
  fireEvent.keyDown(link, { key: "Escape" });
  expect(results.hasAttribute("inert")).toBe(true);
  expect(document.activeElement).toBe(input);
});

it("leaves only the last chosen category interactive during a switch", () => {
  render(<Directory rows={rows} intro={pathwaysIntro} />);
  fireEvent.click(screen.getByRole("button", { name: /Wellbeing/ }));
  fireEvent.click(screen.getByRole("button", { name: /Finance/ }));
  expect(
    screen.getByRole("region", { name: "Wellbeing" }).hasAttribute("inert"),
  ).toBe(true);
  expect(
    screen.getByRole("region", { name: "Finance" }).hasAttribute("inert"),
  ).toBe(false);
  expect(location.hash).toBe("#path-finance");
});
