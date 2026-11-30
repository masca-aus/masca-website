import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// The Cares page global (section wording, helplines, offline card, state
// community links) and an optional icon for each Cares parent category.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "enum_care_pathways_icon" AS ENUM('heart', 'wallet', 'home', 'graduation', 'briefcase', 'shield', 'users', 'compass');
    CREATE TYPE "enum_care_page_states_state" AS ENUM('VIC', 'NSW', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT');
    ALTER TABLE "care_pathways" ADD COLUMN "icon" "enum_care_pathways_icon";

    CREATE TABLE "care_page" (
      "id" serial PRIMARY KEY NOT NULL,
      "hero_eyebrow" varchar,
      "hero_heading" varchar,
      "hero_heading_highlight" varchar,
      "hero_intro" varchar,
      "hero_primary_button_label" varchar,
      "hero_secondary_button_label" varchar,
      "hero_secondary_button_url" varchar,
      "meta_description" varchar,
      "helplines_intro_eyebrow" varchar,
      "helplines_intro_heading" varchar,
      "helplines_intro_intro" varchar,
      "offline_card_heading" varchar,
      "offline_card_button_label" varchar,
      "offline_card_text" varchar,
      "offline_card_url" varchar,
      "pathways_intro_eyebrow" varchar,
      "pathways_intro_heading" varchar,
      "pathways_intro_intro" varchar,
      "topic_page_eyebrow" varchar,
      "states_intro_eyebrow" varchar,
      "states_intro_heading" varchar,
      "states_intro_intro" varchar,
      "instagram_description" varchar,
      "whatsapp_description" varchar,
      "closing_eyebrow" varchar,
      "closing_heading" varchar,
      "closing_text" varchar,
      "closing_button_label" varchar,
      "closing_button_url" varchar,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );
    CREATE TABLE "care_page_helplines" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "category" varchar NOT NULL,
      "description" varchar,
      "phone" varchar NOT NULL,
      "urgent" boolean DEFAULT false
    );
    CREATE TABLE "care_page_states" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "state" "enum_care_page_states_state" NOT NULL,
      "instagram_url" varchar,
      "whatsapp_url" varchar
    );
    ALTER TABLE "care_page_helplines"
      ADD CONSTRAINT "care_page_helplines_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "care_page"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "care_page_states"
      ADD CONSTRAINT "care_page_states_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "care_page"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "care_page_helplines_order_idx" ON "care_page_helplines" USING btree ("_order");
    CREATE INDEX "care_page_helplines_parent_id_idx" ON "care_page_helplines" USING btree ("_parent_id");
    CREATE INDEX "care_page_states_order_idx" ON "care_page_states" USING btree ("_order");
    CREATE INDEX "care_page_states_parent_id_idx" ON "care_page_states" USING btree ("_parent_id");
    ALTER TABLE "care_page" ENABLE ROW LEVEL SECURITY;
    ALTER TABLE "care_page_helplines" ENABLE ROW LEVEL SECURITY;
    ALTER TABLE "care_page_states" ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON TABLE "care_page", "care_page_helplines", "care_page_states" FROM anon, authenticated;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "care_page_states";
    DROP TABLE "care_page_helplines";
    DROP TABLE "care_page";
    ALTER TABLE "care_pathways" DROP COLUMN "icon";
    DROP TYPE "enum_care_page_states_state";
    DROP TYPE "enum_care_pathways_icon";
  `)
}
