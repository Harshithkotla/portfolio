const { createClient } = require("@supabase/supabase-js");

const COOKIE_NAME = "hk_admin_session";

function getEnvConfig() {
  const url = process.env.SUPABASE_URL || "";
  const anonKey = process.env.SUPABASE_ANON_KEY || "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-assets";

  return {
    url,
    anonKey,
    serviceRoleKey,
    adminEmail,
    bucket,
    isConfigured: Boolean(url && anonKey && serviceRoleKey),
  };
}

function getAnonClient() {
  const { url, anonKey } = getEnvConfig();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getServiceClient() {
  const { url, serviceRoleKey } = getEnvConfig();
  if (!url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function parseCookies(cookieHeader = "") {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      out[key] = decodeURIComponent(val);
    }
  });
  return out;
}

function extractToken(event) {
  const headers = event.headers || {};
  const authHeader = headers.authorization || headers.Authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(headers.cookie || headers.Cookie || "");
  return cookies[COOKIE_NAME] || "";
}

function buildSessionCookie(token, maxAgeSeconds = 60 * 60 * 8) {
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.URL && process.env.URL.startsWith("https://"));
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

function clearSessionCookie() {
  return buildSessionCookie("", 0);
}

function jsonResponse(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

async function requireAdmin(event) {
  const config = getEnvConfig();
  if (!config.isConfigured) {
    return {
      ok: false,
      response: jsonResponse(503, {
        error: "Backend not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Netlify environment variables.",
      }),
    };
  }

  const token = extractToken(event);
  if (!token) {
    return {
      ok: false,
      response: jsonResponse(401, { error: "Unauthorized: missing admin session." }),
    };
  }

  const serviceClient = getServiceClient();
  const { data, error } = await serviceClient.auth.getUser(token);
  if (error || !data || !data.user) {
    return {
      ok: false,
      response: jsonResponse(401, { error: "Unauthorized: invalid or expired session." }),
    };
  }

  const userEmail = (data.user.email || "").trim().toLowerCase();
  if (config.adminEmail && userEmail !== config.adminEmail) {
    return {
      ok: false,
      response: jsonResponse(403, { error: "Forbidden: account is not authorized as administrator." }),
    };
  }

  return {
    ok: true,
    user: data.user,
    serviceClient,
    config,
  };
}

module.exports = {
  COOKIE_NAME,
  getEnvConfig,
  getAnonClient,
  getServiceClient,
  extractToken,
  buildSessionCookie,
  clearSessionCookie,
  jsonResponse,
  requireAdmin,
};
