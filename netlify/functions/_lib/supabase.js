const { createClient } = require("@supabase/supabase-js");

const COOKIE_NAME = "hk_admin_session";

function cleanEnv(val) {
  return String(val || "")
    .trim()
    .replace(/^["']|["']$/g, "");
}

function classifyKey(key) {
  if (!key) return "missing";
  if (key.startsWith("sb_publishable_")) return "sb_publishable";
  if (key.startsWith("sb_secret_")) return "sb_secret";
  if (key.startsWith("eyJ")) return "jwt";
  return "other";
}

function getEnvConfig() {
  const url = cleanEnv(process.env.SUPABASE_URL).replace(/\/+$/, "");
  const anonKey = cleanEnv(process.env.SUPABASE_ANON_KEY);
  const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const adminEmail = cleanEnv(process.env.ADMIN_EMAIL).toLowerCase();
  const bucket = cleanEnv(process.env.SUPABASE_STORAGE_BUCKET) || "portfolio-assets";

  const urlValid = /^https?:\/\/.+/.test(url);

  return {
    url,
    urlValid,
    anonKey,
    serviceRoleKey,
    anonKeyKind: classifyKey(anonKey),
    serviceKeyKind: classifyKey(serviceRoleKey),
    adminEmail,
    bucket,
    isConfigured: Boolean(urlValid && anonKey && serviceRoleKey),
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
  const isProd =
    process.env.NODE_ENV === "production" ||
    process.env.NETLIFY === "true" ||
    Boolean(process.env.URL && process.env.URL.startsWith("https://")) ||
    Boolean(process.env.DEPLOY_PRIME_URL && process.env.DEPLOY_PRIME_URL.startsWith("https://"));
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
