type Environment = { [key: string]: string | undefined; WORKSPACE_AUTH_ENABLED?: string; WORKSPACE_INIT_SCHEMA?: string; WORKSPACE_PREVIEW_SCHEMA?: string; VERCEL_ENV?: string };
/** Production always uses the public schema; non-production may use isolated data. */
export function workspaceSchema(env: Environment = process.env): string {
  if (env.VERCEL_ENV !== 'production' && env.WORKSPACE_PREVIEW_SCHEMA && /^cms_[a-z0-9_]+_preview$/.test(env.WORKSPACE_PREVIEW_SCHEMA)) {
    return env.WORKSPACE_PREVIEW_SCHEMA;
  }
  return env.WORKSPACE_AUTH_ENABLED === 'true' && env.VERCEL_ENV !== 'production' ? 'cms_auth_preview' : 'public';
}
export type SharedWorkspaceSchema = 'public' | 'cms_auth_preview' | 'cms_calendar_preview';
/** The schemas the hand-written SQL migrations support. Branch-scoped preview schemas are prepared by scripts/init-isolated-preview.mts instead. */
export function sharedWorkspaceSchema(env: Environment = process.env): SharedWorkspaceSchema {
  const schema = workspaceSchema(env);
  if (schema !== 'public' && schema !== 'cms_auth_preview' && schema !== 'cms_calendar_preview') {
    throw new Error('This migration supports only the shared workspace schemas, not a branch preview schema.');
  }
  return schema;
}
export function workspaceSchemaPush(env: Environment = process.env): boolean {
  return workspaceSchema(env) !== 'public' && env.WORKSPACE_INIT_SCHEMA === 'true';
}
