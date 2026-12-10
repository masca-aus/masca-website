// The tracker preview owns only these tables, independent of live Careers and CMS users.
export const trackerDDL = `
CREATE SCHEMA IF NOT EXISTS career_tracker_preview;
REVOKE ALL ON SCHEMA career_tracker_preview FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS career_tracker_preview.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, industries text[] NOT NULL,
  revision integer NOT NULL DEFAULT 1
);
ALTER TABLE career_tracker_preview.companies ADD COLUMN IF NOT EXISTS logo bytea;
CREATE UNIQUE INDEX IF NOT EXISTS tracker_company_name ON career_tracker_preview.companies (lower(trim(name)));
CREATE TABLE IF NOT EXISTS career_tracker_preview.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES career_tracker_preview.companies(id),
  data jsonb NOT NULL, published boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS tracker_roles_company ON career_tracker_preview.opportunities(company_id);
REVOKE ALL ON ALL TABLES IN SCHEMA career_tracker_preview FROM PUBLIC, anon, authenticated;
ALTER TABLE career_tracker_preview.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_tracker_preview.opportunities ENABLE ROW LEVEL SECURITY;
`;
