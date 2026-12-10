import { expect, it } from "vitest";
import {
  applicationHref,
  filterGroups,
  roleInput,
  type Group,
  type Role,
} from "@/features/careerTracker/model";

const internship: Role = {
  id: "i",
  companyId: "c",
  revision: 1,
  title: "Software internship",
  country: "Australia",
  program: "Internship",
  disciplines: ["Computer Science"],
  status: "Open",
  deadline: "",
  link: "example.com/jobs",
  published: true,
};
const group: Group = {
  id: "c",
  revision: 1,
  name: "Example employer",
  countries: ["Malaysia", "Australia"],
  industries: ["Technology", "Banking and Finance"],
  roles: [
    internship,
    {
      ...internship,
      id: "g",
      country: "Malaysia",
      program: "Graduate",
      disciplines: ["All Disciplines"],
      status: "Rolling",
    },
  ],
};
const filters = {
  country: "",
  program: "",
  discipline: "Computer Science",
  status: "",
  industry: "Banking and Finance",
};
it("filters opportunities within a company, including all-discipline roles", () => {
  expect(filterGroups([group], filters)[0].roles).toHaveLength(2);
  expect(
    filterGroups([group], { ...filters, country: "Australia" })[0].roles,
  ).toEqual([internship]);
  expect(
    filterGroups([group], {
      ...filters,
      country: "Malaysia",
      program: "Internship",
    }),
  ).toEqual([]);
});
it("requires verified fields for publication and permits incomplete drafts", () => {
  expect(roleInput.safeParse({ ...internship, link: "" }).success).toBe(false);
  expect(
    roleInput.safeParse({
      ...internship,
      link: "",
      status: "",
      disciplines: [],
      published: false,
    }).success,
  ).toBe(true);
  expect(applicationHref("example.com/path")).toBe("https://example.com/path");
  expect(applicationHref("jobs@example.com")).toBe("mailto:jobs@example.com");
  expect(applicationHref("javascript:alert(1)")).toBeUndefined();
});
