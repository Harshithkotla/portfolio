const {
  getEnvConfig,
  getAnonClient,
  buildSessionCookie,
  jsonResponse,
} = require("./_lib/supabase");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const config = getEnvConfig();
  if (!config.isConfigured) {
    return jsonResponse(503, {
      error: "Supabase environment variables are not configured on the server.",
    });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return jsonResponse(400, { error: "Invalid JSON payload." });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) {
    return jsonResponse(400, { error: "Email and password are required." });
  }

  if (config.adminEmail && email !== config.adminEmail) {
    return jsonResponse(403, { error: "This account is not authorized for admin access." });
  }

  const anonClient = getAnonClient();
  const { data, error } = await anonClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data?.session?.access_token) {
    return jsonResponse(401, { error: "Invalid email or password." });
  }

  const cookie = buildSessionCookie(data.session.access_token, data.session.expires_in || 60 * 60 * 8);

  return jsonResponse(
    200,
    {
      authenticated: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      expiresAt: data.session.expires_at,
    },
    { "Set-Cookie": cookie }
  );
};
