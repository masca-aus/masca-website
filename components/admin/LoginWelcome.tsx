import Link from "next/link";

export function LoginWelcome({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  const workspace = process.env.WORKSPACE_AUTH_ENABLED === "true";
  return (
    <div className="masca-login-welcome">
      <h1>Committee sign-in</h1>
      <p>{workspace ? "Use your @masca.org.au account." : "Enter your email and password to access the CMS."}</p>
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
