const { generateResumePdfBuffer } = require("./resume-generator");

async function regenerateAndStoreResume(serviceClient, bucket) {
  const { data: publishedProjects, error: fetchErr } = await serviceClient
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (fetchErr) {
    throw new Error(`Failed to fetch published projects: ${fetchErr.message}`);
  }

  const pdfBuffer = await generateResumePdfBuffer(publishedProjects || []);
  const storagePath = "resume/Harshith_Kotla_Resume.pdf";

  const { error: uploadErr } = await serviceClient.storage
    .from(bucket)
    .upload(storagePath, pdfBuffer, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });

  if (uploadErr) {
    await serviceClient
      .from("resume_metadata")
      .upsert({
        id: 1,
        status: "error",
        last_error: uploadErr.message,
        updated_at: new Date().toISOString(),
      });
    throw new Error(`Storage upload failed: ${uploadErr.message}`);
  }

  const { data: currentMeta } = await serviceClient
    .from("resume_metadata")
    .select("version")
    .eq("id", 1)
    .single();

  const nextVersion = (currentMeta?.version || 0) + 1;
  const nowIso = new Date().toISOString();

  const { data: updatedMeta, error: metaErr } = await serviceClient
    .from("resume_metadata")
    .upsert({
      id: 1,
      version: nextVersion,
      status: "ready",
      project_count: (publishedProjects || []).length,
      storage_path: storagePath,
      last_generated_at: nowIso,
      last_error: "",
      updated_at: nowIso,
    })
    .select()
    .single();

  if (metaErr) {
    throw new Error(`Metadata update failed: ${metaErr.message}`);
  }

  return {
    metadata: updatedMeta,
    projectCount: (publishedProjects || []).length,
    byteLength: pdfBuffer.length,
  };
}

module.exports = { regenerateAndStoreResume };
