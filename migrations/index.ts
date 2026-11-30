import * as accountPhotos from "./20261012_200000_account_photos";
import * as calendar from './20261010_140000_media_calendar';
import * as listingChanges from './20261008_140000_listing_changes';
import * as listingEmails from './20261008_130000_listing_emails';
import * as migration_20261006_140000_optional_media_alt from './20261006_140000_optional_media_alt';
import * as migration_20261008_033000_account_departments from './20261008_033000_account_departments';
import * as migration_20260802_071222_restructure_committee from './20260802_071222_restructure_committee';
import * as migration_20260907_142655_add_committee_departments from './20260907_142655_add_committee_departments';
import * as migration_20260916_010000_add_events_submission_workflow from './20260916_010000_add_events_submission_workflow';
import * as migration_20260917_010000_add_media_admin_previews from './20260917_010000_add_media_admin_previews';
import * as migration_20260917_104410_organisations_event_locations from './20260917_104410_organisations_event_locations';
import * as migration_20260917_114229_event_lifecycle from './20260917_114229_event_lifecycle';
import * as migration_20260917_121119_committee_history from './20260917_121119_committee_history';
import * as migration_20260917_124307_careers_cms from './20260917_124307_careers_cms';
import * as migration_20260930_221300_workspace_access from './20260930_221300_workspace_access';
import * as migration_20261001_120000_public_submissions from './20261001_120000_public_submissions';
import * as migration_20261001_160000_listing_review from './20261001_160000_listing_review';
import * as migration_20261003_041014_committee_drafts from './20261003_041014_committee_drafts';
import * as migration_20261003_041050_committee_scope_defaults from './20261003_041050_committee_scope_defaults';
import * as migration_20261003_041100_seed_national_council from './20261003_041100_seed_national_council';

import * as optionalSponsorDate from './20261130_120000_optional_sponsor_date';
import * as migration_20261012_063405_add_care_pathways from './20261012_063405_add_care_pathways';
import * as migration_20261012_080126_expand_care_pathway_tree from './20261012_080126_expand_care_pathway_tree';
import * as migration_20261012_081627_remove_care_pathway_sort_order from './20261012_081627_remove_care_pathway_sort_order';
import * as migration_20261012_093000_care_pathway_parent_child_type from './20261012_093000_care_pathway_parent_child_type';
import * as migration_20261012_110000_add_care_pathway_subsections from './20261012_110000_add_care_pathway_subsections';
import * as migration_20261012_120000_add_care_pathway_header from './20261012_120000_add_care_pathway_header';
import * as migration_20261201_090000_care_page_content from './20261201_090000_care_page_content';
import * as migration_20261201_100000_seed_care_content from './20261201_100000_seed_care_content';

export const migrations = [

  {
    up: migration_20260802_071222_restructure_committee.up,
    down: migration_20260802_071222_restructure_committee.down,
    name: '20260802_071222_restructure_committee',
  },
  {
    up: migration_20260907_142655_add_committee_departments.up,
    down: migration_20260907_142655_add_committee_departments.down,
    name: '20260907_142655_add_committee_departments',
  },
  {
    up: migration_20260916_010000_add_events_submission_workflow.up,
    down: migration_20260916_010000_add_events_submission_workflow.down,
    name: '20260916_010000_add_events_submission_workflow',
  },
  {
    up: migration_20260917_010000_add_media_admin_previews.up,
    down: migration_20260917_010000_add_media_admin_previews.down,
    name: '20260917_010000_add_media_admin_previews',
  },
  {
    up: migration_20260917_104410_organisations_event_locations.up,
    down: migration_20260917_104410_organisations_event_locations.down,
    name: '20260917_104410_organisations_event_locations',
  },
  {
    up: migration_20260917_114229_event_lifecycle.up,
    down: migration_20260917_114229_event_lifecycle.down,
    name: '20260917_114229_event_lifecycle',
  },
  {
    up: migration_20260917_121119_committee_history.up,
    down: migration_20260917_121119_committee_history.down,
    name: '20260917_121119_committee_history',
  },
  {
    up: migration_20260917_124307_careers_cms.up,
    down: migration_20260917_124307_careers_cms.down,
    name: '20260917_124307_careers_cms',
  },
  {
    up: migration_20260930_221300_workspace_access.up,
    down: migration_20260930_221300_workspace_access.down,
    name: '20260930_221300_workspace_access',
  },
  {
    up: migration_20261001_120000_public_submissions.up,
    down: migration_20261001_120000_public_submissions.down,
    name: '20261001_120000_public_submissions',
  },
  {
    up: migration_20261001_160000_listing_review.up,
    down: migration_20261001_160000_listing_review.down,
    name: '20261001_160000_listing_review',
  },
  {
    up: migration_20261003_041014_committee_drafts.up,
    down: migration_20261003_041014_committee_drafts.down,
    name: '20261003_041014_committee_drafts'
  },
  {
    up: migration_20261003_041050_committee_scope_defaults.up,
    down: migration_20261003_041050_committee_scope_defaults.down,
    name: '20261003_041050_committee_scope_defaults'
  },
  {
    up: migration_20261003_041100_seed_national_council.up,
    down: migration_20261003_041100_seed_national_council.down,
    name: '20261003_041100_seed_national_council'
  },
  { up: migration_20261006_140000_optional_media_alt.up, down: migration_20261006_140000_optional_media_alt.down, name: '20261006_140000_optional_media_alt' },
  {up:listingEmails.up,down:listingEmails.down,name:'20261008_130000_listing_emails'},
  {up:listingChanges.up,down:listingChanges.down,name:'20261008_140000_listing_changes'},
  {up:calendar.up,down:calendar.down,name:'20261010_140000_media_calendar'},
  {
    up: migration_20261008_033000_account_departments.up,
    down: migration_20261008_033000_account_departments.down,
    name: '20261008_033000_account_departments',
  },
  {up:accountPhotos.up,down:accountPhotos.down,name:"20261012_200000_account_photos"},
  { up: optionalSponsorDate.up, down: optionalSponsorDate.down, name: '20261130_120000_optional_sponsor_date' },
  {
    up: migration_20261012_063405_add_care_pathways.up,
    down: migration_20261012_063405_add_care_pathways.down,
    name: '20261012_063405_add_care_pathways',
  },
  {
    up: migration_20261012_080126_expand_care_pathway_tree.up,
    down: migration_20261012_080126_expand_care_pathway_tree.down,
    name: '20261012_080126_expand_care_pathway_tree',
  },
  {
    up: migration_20261012_081627_remove_care_pathway_sort_order.up,
    down: migration_20261012_081627_remove_care_pathway_sort_order.down,
    name: '20261012_081627_remove_care_pathway_sort_order',
  },
  {
    up: migration_20261012_093000_care_pathway_parent_child_type.up,
    down: migration_20261012_093000_care_pathway_parent_child_type.down,
    name: '20261012_093000_care_pathway_parent_child_type'
  },
  {
    up: migration_20261012_110000_add_care_pathway_subsections.up,
    down: migration_20261012_110000_add_care_pathway_subsections.down,
    name: '20261012_110000_add_care_pathway_subsections'
  },
  {
    up: migration_20261012_120000_add_care_pathway_header.up,
    down: migration_20261012_120000_add_care_pathway_header.down,
    name: '20261012_120000_add_care_pathway_header'
  },
  {
    up: migration_20261201_090000_care_page_content.up,
    down: migration_20261201_090000_care_page_content.down,
    name: '20261201_090000_care_page_content'
  },
  {
    up: migration_20261201_100000_seed_care_content.up,
    down: migration_20261201_100000_seed_care_content.down,
    name: '20261201_100000_seed_care_content'
  },
];
