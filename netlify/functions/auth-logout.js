const { clearSessionCookie, jsonResponse } = require("./_lib/supabase");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  return jsonResponse(
    200,
    { authenticated: false, loggedOut: true },
    { "Set-Cookie": clearSessionCookie() }
  );
};
