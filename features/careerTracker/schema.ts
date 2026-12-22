// Fixed identifiers only. Release previews never read or seed live data.
export const trackerSchema = process.env.VERCEL_ENV === "production"
  ? "career_tracker"
  : process.env.VERCEL_ENV === "preview" ? "career_tracker_release_preview" : "career_tracker_preview";
export const trackerDDL = `
CREATE SCHEMA IF NOT EXISTS ${trackerSchema};
REVOKE ALL ON SCHEMA ${trackerSchema} FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS ${trackerSchema}.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, industries text[] NOT NULL,
  revision integer NOT NULL DEFAULT 1
);
ALTER TABLE ${trackerSchema}.companies ADD COLUMN IF NOT EXISTS logo bytea;
CREATE UNIQUE INDEX IF NOT EXISTS tracker_company_name ON ${trackerSchema}.companies (lower(trim(name)));
CREATE TABLE IF NOT EXISTS ${trackerSchema}.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES ${trackerSchema}.companies(id),
  data jsonb NOT NULL, published boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS tracker_roles_company ON ${trackerSchema}.opportunities(company_id);
ALTER TABLE ${trackerSchema}.companies ADD COLUMN IF NOT EXISTS countries text[];
UPDATE ${trackerSchema}.companies c SET countries = ARRAY(
  SELECT DISTINCT r.data->>'country' FROM ${trackerSchema}.opportunities r
  WHERE r.company_id=c.id AND r.data->>'country' IN ('Australia','Malaysia') ORDER BY 1
) WHERE c.countries IS NULL;
ALTER TABLE ${trackerSchema}.companies ALTER COLUMN countries SET DEFAULT '{}', ALTER COLUMN countries SET NOT NULL;
CREATE TABLE IF NOT EXISTS ${trackerSchema}.imports (source text PRIMARY KEY);
ALTER TABLE ${trackerSchema}.imports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA ${trackerSchema} FROM PUBLIC, anon, authenticated;
ALTER TABLE ${trackerSchema}.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE ${trackerSchema}.opportunities ENABLE ROW LEVEL SECURITY;
`;
