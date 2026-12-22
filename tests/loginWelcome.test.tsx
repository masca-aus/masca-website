import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { LoginWelcome } from "@/components/admin/LoginWelcome";

afterEach(() => vi.unstubAllEnvs());

it("keeps the Nadi workspace sign-in on the Google start route", () => {
  vi.stubEnv("WORKSPACE_AUTH_ENABLED", "true");
  const html = renderToStaticMarkup(<LoginWelcome />);
  expect(html).toContain("MASCA <span>Nadi</span>");
  expect(html).toContain('href="/api/auth/google/start"');
  expect(html).not.toContain('role="alert"');
  const error = renderToStaticMarkup(<LoginWelcome searchParams={{ googleError: "denied" }} />);
  expect(error).toContain('role="alert"');
});

it("leaves sign-in to Payload when Workspace is disabled", () => {
  vi.stubEnv("WORKSPACE_AUTH_ENABLED", "false");
  const html = renderToStaticMarkup(<LoginWelcome />);
  expect(html).toContain("email and password");
  expect(html).not.toContain("/api/auth/google/start");
});
