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
  console.info("[auth-login] stage=config", {
    isConfigured: config.isConfigured,
    urlValid: config.urlValid,
    anonKeyKind: config.anonKeyKind,
    serviceKeyKind: config.serviceKeyKind,
    hasAdminEmail: Boolean(config.adminEmail),
  });

  if (!config.isConfigured) {
    return jsonResponse(503, {
      error: "Supabase environment variables are missing or invalid on the server.",
    });
  }

  if (config.anonKeyKind === "sb_secret") {
    console.error("[auth-login] stage=config_mismatch SUPABASE_ANON_KEY holds an sb_secret key");
    return jsonResponse(500, {
      error: "Server configuration error: SUPABASE_ANON_KEY must be the publishable/anon key, not the secret key.",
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

  const adminMatched = !config.adminEmail || email === config.adminEmail;
  console.info("[auth-login] stage=admin_email_check", {
    adminEmailConfigured: Boolean(config.adminEmail),
    matched: adminMatched,
  });

  if (!adminMatched) {
    return jsonResponse(403, { error: "This account is not authorized for admin access." });
  }

  const anonClient = getAnonClient();
  if (!anonClient) {
    console.error("[auth-login] stage=client_init failed to create Supabase client");
    return jsonResponse(500, { error: "Failed to initialize authentication client." });
  }

  let data;
  let error;
  try {
    ({ data, error } = await anonClient.auth.signInWithPassword({
      email,
      password,
    }));
  } catch (err) {
    console.error("[auth-login] stage=signInWithPassword_exception", {
      name: err?.name,
      message: err?.message,
    });
    return jsonResponse(502, {
      error: "Authentication request failed. Verify SUPABASE_URL and network connectivity.",
    });
  }

  if (error || !data?.session?.access_token) {
    const errName = error?.name || "UnknownAuthError";
    const errStatus = error?.status || null;
    const errCode = error?.code || null;
    const errMsg = error?.message || "No session returned";

    console.error("[auth-login] stage=signInWithPassword_failed", {
      name: errName,
      status: errStatus,
      code: errCode,
      message: errMsg,
      hasUser: Boolean(data?.user),
      hasSession: Boolean(data?.session),
    });

    const lowerMsg = errMsg.toLowerCase();

    if (errName === "AuthRetryableFetchError" || lowerMsg.includes("fetch failed")) {
      return jsonResponse(502, {
        error: "Unable to reach Supabase Auth. Verify SUPABASE_URL in Netlify environment variables.",
      });
    }

    if (lowerMsg.includes("invalid api key") || lowerMsg.includes("apikey")) {
      return jsonResponse(500, {
        error: "Supabase API key rejected. Verify SUPABASE_ANON_KEY in Netlify environment variables.",
      });
    }

    if (errCode === "email_not_confirmed" || lowerMsg.includes("email not confirmed")) {
      return jsonResponse(401, {
        error: "Admin email is not confirmed in Supabase Auth. Confirm the user in Supabase Dashboard → Authentication → Users.",
      });
    }

    return jsonResponse(401, { error: "Invalid email or password." });
  }

  console.info("[auth-login] stage=success", {
    userId: data.user?.id || null,
    expiresAt: data.session.expires_at || null,
  });

  const cookie = buildSessionCookie(
    data.session.access_token,
    data.session.expires_in || 60 * 60 * 8
  );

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
