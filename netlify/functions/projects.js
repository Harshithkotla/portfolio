const { getEnvConfig, getServiceClient, jsonResponse } = require("./_lib/supabase");
const { FALLBACK_PROJECTS } = require("./_lib/fallback-projects");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const config = getEnvConfig();
  if (!config.isConfigured) {
    return jsonResponse(200, {
      source: "fallback",
      projects: FALLBACK_PROJECTS,
    });
  }

  try {
    const client = getServiceClient();
    const { data, error } = await client
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      return jsonResponse(200, {
        source: "fallback",
        projects: FALLBACK_PROJECTS,
      });
    }

    return jsonResponse(200, {
      source: "database",
      projects: data,
    });
  } catch (err) {
    console.error("Public projects fetch error:", err.message);
    return jsonResponse(200, {
      source: "fallback",
      projects: FALLBACK_PROJECTS,
    });
  }
};
