import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import CareerSpotlightSection from "@/app/(frontend)/sections/careerSpotlight";

vi.mock("@/features/careerTracker/store", () => ({
  loadTracker: async () => [{
    id: "acme", name: "Acme", roles: ["Open", "Rolling", "Closed"].map(status => ({
      id: status, companyId: "acme", country: "Malaysia", status, title: status + " internship",
    })),
  }],
}));

it("links accepting opportunities to their tracker company", async () => {
  const html = renderToStaticMarkup(await CareerSpotlightSection());
  expect(html).toContain("Open internship");
  expect(html).toContain("Rolling internship");
  expect(html).not.toContain("Closed internship");
  expect(html).toContain('href="/careers/tracker#employer-acme"');
});
