const assert = require("assert");
const { normalizeSupabaseUrl, getAnonClient } = require("../netlify/functions/_lib/supabase");

const cases = [
  {
    input: "https://exampleproj.supabase.co",
    expectedUrl: "https://exampleproj.supabase.co",
    expectedUnexpectedPath: false,
    expectedRawPath: "/",
  },
  {
    input: "https://exampleproj.supabase.co/rest/v1",
    expectedUrl: "https://exampleproj.supabase.co",
    expectedUnexpectedPath: true,
    expectedRawPath: "/rest/v1",
  },
  {
    input: "https://exampleproj.supabase.co/auth/v1/",
    expectedUrl: "https://exampleproj.supabase.co",
    expectedUnexpectedPath: true,
    expectedRawPath: "/auth/v1/",
  },
  {
    input: ' "https://exampleproj.supabase.co/storage/v1?foo=bar#baz" ',
    expectedUrl: "https://exampleproj.supabase.co",
    expectedUnexpectedPath: true,
    expectedRawPath: "/storage/v1",
  },
];

for (const tc of cases) {
  const res = normalizeSupabaseUrl(tc.input);
  assert.strictEqual(res.urlValid, true, `Expected valid URL for ${tc.input}`);
  assert.strictEqual(res.url, tc.expectedUrl);
  assert.strictEqual(res.hadUnexpectedPath, tc.expectedUnexpectedPath);
  assert.strictEqual(res.rawPathname, tc.expectedRawPath);

  process.env.SUPABASE_URL = tc.input;
  process.env.SUPABASE_ANON_KEY = "sb_publishable_dummy_test_key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_dummy_test_key";

  const client = getAnonClient();
  assert(client, "Expected Supabase client to initialize");
  assert.strictEqual(
    client.authUrl.pathname,
    "/auth/v1",
    `Expected /auth/v1 authUrl pathname for ${tc.input}, got ${client.authUrl.pathname}`
  );
  assert.strictEqual(
    `${client.authUrl.pathname}/token?grant_type=password`,
    "/auth/v1/token?grant_type=password"
  );
}

console.log(`Supabase URL normalization tests passed (${cases.length} cases).`);
