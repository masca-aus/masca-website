// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import WalkingCrowd from "@/components/WalkingCrowd";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("defers the footer images and figures until the crowd approaches the viewport", () => {
  let notify!: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof notify) { notify = callback; }
    observe() {}
    disconnect = disconnect;
  });
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const probe = vi.fn(function () { return document.createElement("img"); });
  vi.stubGlobal("Image", probe);

  const { container } = render(<WalkingCrowd peeps={[{ name: "Jin", src: "/casts/Jin.svg" }]} />);
  act(() => notify([{ isIntersecting: false }]));
  expect(probe).not.toHaveBeenCalled();
  expect(container.querySelector("img")).toBeNull();

  act(() => notify([{ isIntersecting: true }]));
  expect(disconnect).toHaveBeenCalledOnce();
  expect(probe).toHaveBeenCalledOnce();
  expect(container.querySelector("img")?.getAttribute("src")).toBe("/casts/Jin.svg");
});
