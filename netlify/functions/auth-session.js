const { getEnvConfig, extractToken, getServiceClient, jsonResponse } = require("./_lib/supabase");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const config = getEnvConfig();
  if (!config.isConfigured) {
    return jsonResponse(200, {
      configured: false,
      authenticated: false,
    });
  }

  const token = extractToken(event);
  if (!token) {
    return jsonResponse(200, {
      configured: true,
      authenticated: false,
    });
  }

  try {
    const serviceClient = getServiceClient();
    const { data, error } = await serviceClient.auth.getUser(token);
    if (error || !data?.user) {
      return jsonResponse(200, {
        configured: true,
        authenticated: false,
      });
    }

    const email = (data.user.email || "").trim().toLowerCase();
    if (config.adminEmail && email !== config.adminEmail) {
      return jsonResponse(200, {
        configured: true,
        authenticated: false,
      });
    }

    return jsonResponse(200, {
      configured: true,
      authenticated: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      bucket: config.bucket,
    });
  } catch {
    return jsonResponse(200, {
      configured: true,
      authenticated: false,
    });
  }
};
