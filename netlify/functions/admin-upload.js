const { requireAdmin, jsonResponse } = require("./_lib/supabase");

const ALLOWED_MIME = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const auth = await requireAdmin(event);
  if (!auth.ok) return auth.response;

  const { serviceClient, config } = auth;

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return jsonResponse(400, { error: "Invalid JSON payload." });
  }

  const contentType = String(body.contentType || "").toLowerCase();
  const base64Data = String(body.data || "");

  if (!ALLOWED_MIME[contentType]) {
    return jsonResponse(400, { error: "Only PNG, JPEG, and WEBP images are allowed." });
  }

  if (!base64Data) {
    return jsonResponse(400, { error: "Image data is required." });
  }

  const cleanBase64 = base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
  const buffer = Buffer.from(cleanBase64, "base64");

  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    return jsonResponse(400, { error: "Image must be under 3 MB." });
  }

  const ext = ALLOWED_MIME[contentType];
  const filePath = `thumbnails/thumb-${Date.now()}.${ext}`;

  const { error: uploadErr } = await serviceClient.storage
    .from(config.bucket)
    .upload(filePath, buffer, {
      contentType,
      upsert: false,
    });

  if (uploadErr) {
    return jsonResponse(500, { error: `Upload failed: ${uploadErr.message}` });
  }

  const { data: pub } = serviceClient.storage.from(config.bucket).getPublicUrl(filePath);

  return jsonResponse(200, {
    url: pub.publicUrl,
    path: filePath,
  });
};
