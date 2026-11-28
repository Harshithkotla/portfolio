const { requireAdmin, jsonResponse } = require("./_lib/supabase");
const { regenerateAndStoreResume } = require("./_lib/resume-sync");

const ALLOWED_CATEGORIES = new Set([
  "Full-Stack Development",
  "AI-Powered Application",
  "Frontend Development",
  "Other Web Applications",
]);

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `project-${Date.now()}`;
}

function normalizeArray(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function isValidHttpUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateProjectPayload(body) {
  const name = String(body.name || "").trim();
  const shortDescription = String(body.short_description || "").trim();
  const detailedDescription = String(body.detailed_description || "").trim();
  const category = String(body.category || "").trim();
  const githubUrl = String(body.github_url || "").trim();
  const liveUrl = String(body.live_url || "").trim();
  const thumbnailUrl = String(body.thumbnail_url || "").trim();
  const projectDate = String(body.project_date || "").trim();
  const status = body.status === "draft" ? "draft" : "published";
  const technologies = normalizeArray(body.technologies);
  const keyFeatures = Array.isArray(body.key_features)
    ? body.key_features.map((f) => String(f).trim()).filter(Boolean)
    : String(body.key_features || "")
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean);

  if (!name) return { error: "Project Name is required." };
  if (!shortDescription) return { error: "Short Description is required." };
  if (technologies.length === 0) return { error: "At least one technology is required." };
  if (!ALLOWED_CATEGORIES.has(category)) return { error: "Invalid project category." };
  if (!isValidHttpUrl(githubUrl)) return { error: "Invalid GitHub Repository URL." };
  if (!isValidHttpUrl(liveUrl)) return { error: "Invalid Live Demo URL." };
  if (!isValidHttpUrl(thumbnailUrl)) return { error: "Invalid Thumbnail URL." };

  return {
    data: {
      name,
      short_description: shortDescription,
      detailed_description: detailedDescription || shortDescription,
      technologies,
      category,
      github_url: githubUrl,
      live_url: liveUrl,
      thumbnail_url: thumbnailUrl,
      key_features: keyFeatures.length > 0 ? keyFeatures : [shortDescription],
      project_date: projectDate,
      status,
    },
  };
}

exports.handler = async (event) => {
  const auth = await requireAdmin(event);
  if (!auth.ok) return auth.response;

  const { serviceClient, config } = auth;

  const logDbError = (operation, table, err) => {
    console.error("[admin-projects] db_error", {
      operation,
      table,
      serviceKeyKind: config.serviceKeyKind,
      code: err?.code || null,
      message: err?.message || "Unknown database error",
      hint: err?.hint || null,
    });
  };

  if (event.httpMethod === "GET") {
    const [{ data: projects, error: projErr }, { data: resumeMeta, error: metaErr }] = await Promise.all([
      serviceClient
        .from("projects")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
      serviceClient.from("resume_metadata").select("*").eq("id", 1).single(),
    ]);

    if (projErr) {
      logDbError("SELECT", "public.projects", projErr);
      return jsonResponse(500, { error: projErr.message });
    }
    if (metaErr && metaErr.code !== "PGRST116") {
      logDbError("SELECT", "public.resume_metadata", metaErr);
    }

    return jsonResponse(200, {
      projects: projects || [],
      resumeMetadata: resumeMeta || null,
    });
  }

  if (event.httpMethod === "POST") {
    let body;
    try {
      body = JSON.parse(event.body || "{}");
    } catch {
      return jsonResponse(400, { error: "Invalid JSON payload." });
    }

    const validated = validateProjectPayload(body);
    if (validated.error) {
      return jsonResponse(400, { error: validated.error });
    }

    const baseSlug = slugify(validated.data.name);
    const { data: existingSlug } = await serviceClient
      .from("projects")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const { data: created, error: insertErr } = await serviceClient
      .from("projects")
      .insert({
        ...validated.data,
        slug,
        display_order: Number.isFinite(Number(body.display_order)) ? Number(body.display_order) : 0,
      })
      .select()
      .single();

    if (insertErr) {
      logDbError("INSERT", "public.projects", insertErr);
      return jsonResponse(500, { error: `Database insert failed: ${insertErr.message}` });
    }

    if (created.status === "published") {
      try {
        const resumeResult = await regenerateAndStoreResume(serviceClient, config.bucket);
        return jsonResponse(201, {
          project: created,
          projectSaved: true,
          resumeGenerated: true,
          resumeMetadata: resumeResult.metadata,
        });
      } catch (resumeErr) {
        return jsonResponse(207, {
          project: created,
          projectSaved: true,
          resumeGenerated: false,
          resumeError: resumeErr.message,
        });
      }
    }

    return jsonResponse(201, {
      project: created,
      projectSaved: true,
      resumeGenerated: false,
      draft: true,
    });
  }

  if (event.httpMethod === "PUT") {
    let body;
    try {
      body = JSON.parse(event.body || "{}");
    } catch {
      return jsonResponse(400, { error: "Invalid JSON payload." });
    }

    const id = String(body.id || "").trim();
    if (!id) {
      return jsonResponse(400, { error: "Project ID is required for update." });
    }

    const validated = validateProjectPayload(body);
    if (validated.error) {
      return jsonResponse(400, { error: validated.error });
    }

    const { data: updated, error: updateErr } = await serviceClient
      .from("projects")
      .update(validated.data)
      .eq("id", id)
      .select()
      .single();

    if (updateErr) {
      logDbError("UPDATE", "public.projects", updateErr);
      return jsonResponse(500, { error: `Database update failed: ${updateErr.message}` });
    }

    try {
      const resumeResult = await regenerateAndStoreResume(serviceClient, config.bucket);
      return jsonResponse(200, {
        project: updated,
        projectSaved: true,
        resumeGenerated: true,
        resumeMetadata: resumeResult.metadata,
      });
    } catch (resumeErr) {
      return jsonResponse(207, {
        project: updated,
        projectSaved: true,
        resumeGenerated: false,
        resumeError: resumeErr.message,
      });
    }
  }

  if (event.httpMethod === "DELETE") {
    const id =
      (event.queryStringParameters && event.queryStringParameters.id) ||
      (() => {
        try {
          return JSON.parse(event.body || "{}").id;
        } catch {
          return "";
        }
      })();

    if (!id) {
      return jsonResponse(400, { error: "Project ID is required." });
    }

    const { error: delErr } = await serviceClient.from("projects").delete().eq("id", id);
    if (delErr) {
      logDbError("DELETE", "public.projects", delErr);
      return jsonResponse(500, { error: `Delete failed: ${delErr.message}` });
    }

    try {
      const resumeResult = await regenerateAndStoreResume(serviceClient, config.bucket);
      return jsonResponse(200, {
        deleted: true,
        resumeGenerated: true,
        resumeMetadata: resumeResult.metadata,
      });
    } catch (resumeErr) {
      return jsonResponse(207, {
        deleted: true,
        resumeGenerated: false,
        resumeError: resumeErr.message,
      });
    }
  }

  return jsonResponse(405, { error: "Method not allowed" });
};
