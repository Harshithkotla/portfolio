const { requireAdmin, jsonResponse } = require("./_lib/supabase");
const { regenerateAndStoreResume } = require("./_lib/resume-sync");

exports.handler = async (event) => {
  const auth = await requireAdmin(event);
  if (!auth.ok) return auth.response;

  const { serviceClient, config } = auth;

  if (event.httpMethod === "GET") {
    const { data, error } = await serviceClient
      .from("resume_metadata")
      .select("*")
      .eq("id", 1)
      .single();

    if (error) {
      return jsonResponse(500, { error: error.message });
    }
    return jsonResponse(200, { resumeMetadata: data });
  }

  if (event.httpMethod === "POST") {
    try {
      const result = await regenerateAndStoreResume(serviceClient, config.bucket);
      return jsonResponse(200, {
        resumeGenerated: true,
        ...result,
      });
    } catch (err) {
      return jsonResponse(500, {
        resumeGenerated: false,
        error: err.message,
      });
    }
  }

  return jsonResponse(405, { error: "Method not allowed" });
};
