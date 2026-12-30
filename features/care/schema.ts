// Keep release previews and local work separate from National's live edits.
export const caresSchema =
  process.env.VERCEL_ENV === "production"
    ? "masca_cares"
    : process.env.VERCEL_ENV === "preview"
      ? "masca_cares_preview"
      : "masca_cares_local";
export const caresDDL = `
CREATE SCHEMA IF NOT EXISTS ${caresSchema};
REVOKE ALL ON SCHEMA ${caresSchema} FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS ${caresSchema}.library (
  id integer PRIMARY KEY CHECK (id=1),
  revision integer NOT NULL DEFAULT 0,
  content jsonb
);
ALTER TABLE ${caresSchema}.library ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ${caresSchema}.library FROM PUBLIC, anon, authenticated;
INSERT INTO ${caresSchema}.library (id) VALUES (1) ON CONFLICT DO NOTHING;
`;
