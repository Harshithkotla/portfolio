const { getEnvConfig, getServiceClient } = require("./_lib/supabase");
const { FALLBACK_PROJECTS } = require("./_lib/fallback-projects");
const { generateResumePdfBuffer } = require("./_lib/resume-generator");

function pdfResponse(buffer, version = "1") {
  return {
    statusCode: 200,
    isBase64Encoded: true,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Harshith_Kotla_Resume.pdf"',
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
      ETag: `"resume-v${version}"`,
    },
    body: buffer.toString("base64"),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const config = getEnvConfig();

  if (!config.isConfigured) {
    const fallbackBuf = await generateResumePdfBuffer(FALLBACK_PROJECTS);
    return pdfResponse(fallbackBuf, "fallback");
  }

  try {
    const client = getServiceClient();

    const { data: meta } = await client
      .from("resume_metadata")
      .select("*")
      .eq("id", 1)
      .single();

    if (meta && meta.status === "ready" && meta.storage_path) {
      const { data: fileBlob, error: dlErr } = await client.storage
        .from(config.bucket)
        .download(meta.storage_path);

      if (!dlErr && fileBlob) {
        const arrayBuf = await fileBlob.arrayBuffer();
        return pdfResponse(Buffer.from(arrayBuf), String(meta.version || 1));
      }
    }

    // Generate on-the-fly from latest published DB projects if storage cache isn't ready
    const { data: projects, error: projErr } = await client
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (projErr) throw projErr;

    const list = projects && projects.length > 0 ? projects : FALLBACK_PROJECTS;
    const buffer = await generateResumePdfBuffer(list);
    return pdfResponse(buffer, String(meta?.version || "live"));
  } catch (err) {
    console.error("Resume endpoint error:", err.message);
    const fallbackBuf = await generateResumePdfBuffer(FALLBACK_PROJECTS);
    return pdfResponse(fallbackBuf, "fallback");
  }
};
