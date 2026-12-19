#!/bin/sh
set -eu
if [ "${VERCEL_GIT_COMMIT_REF:-}" = "codex/cares-auth-preview" ]; then
  if [ "${VERCEL_ENV:-}" != preview ] || [ "${WORKSPACE_PREVIEW_SCHEMA:-}" != cms_cares_auth_preview ] ||
     [ "${WORKSPACE_AUTH_ENABLED:-}" != true ] || [ -z "${GOOGLE_CLIENT_ID:-}" ] ||
     [ -z "${GOOGLE_CLIENT_SECRET:-}" ] || [ "${GOOGLE_AUTH_ORIGIN:-}" != "https://masca-website-git-codex-cares-auth-preview-masca-au.vercel.app" ]; then
    echo "Cares requires isolated preview settings and Google sign-in." >&2
    exit 1
  fi
fi
# A branch-scoped preview schema (any WORKSPACE_PREVIEW_SCHEMA other than the two
# shared ones) is initialised by init-isolated-preview.mts and never runs the
# production migration step.
case "${WORKSPACE_PREVIEW_SCHEMA:-}" in
  ""|cms_auth_preview|cms_calendar_preview) branch_preview=false ;;
  *) branch_preview=true ;;
esac
if [ "${VERCEL_ENV:-}" = "preview" ] && [ "${WORKSPACE_AUTH_ENABLED:-}" != "true" ] && [ "$branch_preview" != "true" ]; then
  echo "Preview builds require isolated Workspace settings; refusing production migration history." >&2
  exit 1
fi
if [ "${VERCEL_ENV:-}" != "production" ] && [ "${MEDIA_CALENDAR_ENABLED:-}" = "true" ]; then
  if [ "${MEDIA_CALENDAR_ENABLED:-}" != "true" ] || [ "${WORKSPACE_AUTH_ENABLED:-}" != "true" ]; then
    echo "Calendar preview requires its isolated settings; refusing the default migration step." >&2
    exit 1
  fi
  case "${WORKSPACE_PREVIEW_SCHEMA:-}" in
    cms_calendar_preview|cms_auth_preview) ;;
    *) echo "Calendar preview requires its isolated settings; refusing the default migration step." >&2; exit 1 ;;
  esac
fi
if [ "${MEDIA_CALENDAR_ENABLED:-}" = "true" ] && [ "${VERCEL_ENV:-}" != "production" ]; then
  node --experimental-strip-types scripts/init-calendar-preview.mts
  npm run build
elif [ "$branch_preview" = "true" ] && [ "${VERCEL_ENV:-}" = "preview" ]; then
  node --experimental-strip-types scripts/init-isolated-preview.mts
  npm run build
elif [ "${WORKSPACE_MIGRATION_REHEARSAL:-}" = "true" ] && [ "${VERCEL_ENV:-}" != "production" ]; then
  node scripts/check-workspace-migration.mjs
  npm run build
elif [ "${WORKSPACE_AUTH_ENABLED:-}" = "true" ] && [ "${VERCEL_ENV:-}" != "production" ]; then
  node --experimental-strip-types scripts/init-workspace-preview.mts
  npm run build
else
  npm run ci
fi
