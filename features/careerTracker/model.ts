import { z } from "zod";
import { validCareerURL, validCareerDate } from "../careers/careerModel.ts";

export const industries = [
  "Accounting",
  "Agriculture",
  "Aviation",
  "Banking and Finance",
  "Consulting",
  "Construction",
  "Consumer Goods",
  "Education",
  "Energy",
  "Engineering",
  "Healthcare",
  "Hospitality",
  "Law",
  "Logistics",
  "Manufacturing",
  "Media",
  "Mining",
  "Public Sector",
  "Retail",
  "Technology",
  "Telecommunications",
];
export const disciplines = [
  "All Disciplines",
  "Accounting",
  "Actuarial Studies",
  "Aerospace Engineering",
  "Agriculture",
  "Architecture",
  "Artificial Intelligence",
  "Arts and Humanities",
  "Biology",
  "Biomedical Engineering",
  "Biomedical Science",
  "Biotechnology",
  "Business",
  "Chemical Engineering",
  "Chemistry",
  "Civil Engineering",
  "Commerce",
  "Communications",
  "Computer Science",
  "Cybersecurity",
  "Data Science",
  "Dentistry",
  "Design",
  "Economics",
  "Education",
  "Electrical Engineering",
  "Environmental Science",
  "Finance",
  "Earth Science",
  "Human Resources",
  "Information Systems",
  "Information Technology",
  "International Relations",
  "Law",
  "Management",
  "Marketing",
  "Mathematics",
  "Mechanical Engineering",
  "Mechatronics Engineering",
  "Media",
  "Medicine",
  "Nursing",
  "Pharmacy",
  "Physics",
  "Physiotherapy",
  "Political Science",
  "Property and Real Estate",
  "Psychology",
  "Public Policy",
  "Software Engineering",
  "Statistics",
  "Supply Chain and Logistics",
];
export const countries = ["Malaysia", "Australia"] as const;
export const programs = ["Internship", "Graduate"] as const;
export const statuses = ["Open", "Closed", "Rolling"] as const;

export const companyInput = z.object({
  name: z.string().trim().min(1).max(120),
  industries: z.array(z.enum(industries)).min(1),
  countries: z.array(z.enum(countries)).min(1, "Choose at least one company location.").transform((values) => countries.filter((country) => values.includes(country))),
});
export const roleInput = z
  .object({
    title: z.string().trim().min(1).max(150),
    country: z.enum(countries),
    program: z.enum(programs),
    disciplines: z.array(z.enum(disciplines)),
    status: z.enum(statuses).or(z.literal("")),
    deadline: z.string().refine(validCareerDate, "Enter a valid deadline."),
    link: z
      .string()
      .trim()
      .max(2000)
      .refine(
        (v) => !v || validCareerURL(v, true),
        "Enter a website or email address.",
      ),
    published: z.boolean(),
  })
  .refine(
    (v) => !v.published || (v.link && v.status && v.disciplines.length),
    "Publishing requires an application link, status and at least one discipline.",
  );
export type Company = z.infer<typeof companyInput> & {
  logoUrl?: string | null;
  id: string;
  revision: number;
};
export type Role = z.infer<typeof roleInput> & {
  id: string;
  revision: number;
  companyId: string;
};
export type Group = Company & { roles: Role[] };
export type Filters = {
  industry: string;
  country: string;
  program: string;
  discipline: string;
  status: string;
};
export function filterGroups(groups: Group[], filters: Filters): Group[] {
  return groups
    .filter((g) => !filters.industry || g.industries.includes(filters.industry))
    .map((g) => ({
      ...g,
      roles: g.roles.filter(
        (r) =>
          (!filters.country || r.country === filters.country) &&
          (!filters.program || r.program === filters.program) &&
          (!filters.status || r.status === filters.status) &&
          (!filters.discipline ||
            r.disciplines.includes("All Disciplines") ||
            r.disciplines.includes(filters.discipline)),
      ),
    }))
    .filter((g) => g.roles.length > 0);
}
export function applicationHref(value: string) {
  if (!validCareerURL(value, true)) return undefined;
  if (/^(https?:\/\/|mailto:)/i.test(value)) return value;
  return /^[^\s@?:/]+@[^\s@?:/]+\.[^\s@?:/]+$/.test(value)
    ? "mailto:" + value
    : "https://" + value;
}
