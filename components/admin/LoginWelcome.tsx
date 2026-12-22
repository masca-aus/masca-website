import Link from "next/link";

export function LoginWelcome({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  const workspace = process.env.WORKSPACE_AUTH_ENABLED === "true";
  return (
    <div className="masca-login-welcome">
      <div className="masca-nadi">
        <div className="masca-nadi-name">MASCA <span>Nadi</span></div>
        <small>MALEAD 2026 · Malaysian Hall</small>
      </div>
      <h1>Welcome back.</h1>
      <p>{workspace ? "Sign in with your @masca.org.au account." : "Enter your email and password to access the CMS."}</p>
      {workspace && (
        <>
          {searchParams?.googleError && (
            <p role="alert">
              Sign-in wasn’t completed. Use an approved MASCA account or contact
              the Digital team.
            </p>
          )}
          {/* OAuth starts with a full navigation; prefetching must not create a login transaction. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            className="masca-google-signin"
            href="/api/auth/google/start"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.8 12.2c0-.7-.06-1.4-.18-2.05H12v3.9h5.5a4.7 4.7 0 0 1-2.04 3.08A6 6 0 1 1 16 7.51l2.93-2.92A10 10 0 1 0 12 22c5.78 0 9.8-4.06 9.8-9.8Z" />
            </svg>
            Continue with Google
          </a>
        </>
      )}
    </div>
  );
}
export function LoginHelp() {
  return (
    <div className="masca-login-help">
      <p>Need access? Contact the Digital team.</p>
      <Link href="/">← Back to MASCA website</Link>
    </div>
  );
}
