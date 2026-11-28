const assert = require("assert");

/**
 * Verifies admin-projects (GET, POST, PUT, DELETE) and public projects (GET)
 * through the actual Netlify Function handlers and @supabase/supabase-js client.
 */
async function main() {
  process.env.SUPABASE_URL = "https://demo.supabase.co";
  process.env.SUPABASE_ANON_KEY = "sb_publishable_demo_key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_demo_key";
  process.env.ADMIN_EMAIL = "admin@example.com";

  const store = [
    {
      id: "p1",
      slug: "existing-published",
      name: "Existing Published",
      short_description: "Published project",
      detailed_description: "Published project details",
      technologies: ["HTML", "CSS"],
      category: "Frontend Development",
      github_url: "",
      live_url: "https://example.com",
      thumbnail_url: "",
      key_features: ["Feature 1"],
      project_date: "",
      status: "published",
      display_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p2",
      slug: "existing-draft",
      name: "Existing Draft",
      short_description: "Draft project",
      detailed_description: "Draft project details",
      technologies: ["Node.js"],
      category: "Full-Stack Development",
      github_url: "",
      live_url: "",
      thumbnail_url: "",
      key_features: ["Draft feature"],
      project_date: "",
      status: "draft",
      display_order: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  let resumeMeta = { id: 1, version: 1, status: "ready", project_count: 1 };

  global.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    const method = (init.method || "GET").toUpperCase();
    const headers = init.headers || {};
    const authHeader =
      (headers.get ? headers.get("authorization") || headers.get("Authorization") : headers.Authorization || headers.authorization) || "";

    // 1. Auth getUser
    if (u.pathname === "/auth/v1/user") {
      if (authHeader === "Bearer valid-admin-token") {
        return new Response(JSON.stringify({ id: "u1", email: "admin@example.com" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 2. Storage upload
    if (u.pathname.startsWith("/storage/v1/object/")) {
      return new Response(JSON.stringify({ Key: "portfolio-assets/resume/Harshith_Kotla_Resume.pdf" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 3. PostgREST: resume_metadata
    if (u.pathname === "/rest/v1/resume_metadata") {
      if (method === "POST" || method === "PATCH") {
        const body = JSON.parse(init.body || "{}");
        resumeMeta = { ...resumeMeta, ...body };
        return new Response(JSON.stringify(resumeMeta), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify(resumeMeta), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 4. PostgREST: projects
    if (u.pathname === "/rest/v1/projects") {
      if (method === "GET") {
        let rows = [...store];
        const statusParam = u.searchParams.get("status");
        if (statusParam === "eq.published") {
          rows = rows.filter((r) => r.status === "published");
        }
        const slugParam = u.searchParams.get("slug");
        if (slugParam && slugParam.startsWith("eq.")) {
          const targetSlug = slugParam.slice(3);
          rows = rows.filter((r) => r.slug === targetSlug);
        }
        const accept = String((headers.get ? headers.get("accept") : headers.Accept || headers.accept) || "");
        if (accept.includes("vnd.pgrst.object")) {
          return new Response(JSON.stringify(rows[0] || null), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify(rows), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (method === "POST") {
        const body = JSON.parse(init.body || "{}");
        const row = {
          id: `p-${Date.now()}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...body,
        };
        store.push(row);
        return new Response(JSON.stringify(row), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (method === "PATCH") {
        const idParam = u.searchParams.get("id");
        const targetId = idParam ? idParam.replace("eq.", "") : "";
        const body = JSON.parse(init.body || "{}");
        const idx = store.findIndex((r) => r.id === targetId);
        if (idx === -1) {
          return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });
        }
        store[idx] = { ...store[idx], ...body, updated_at: new Date().toISOString() };
        return new Response(JSON.stringify(store[idx]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (method === "DELETE") {
        const idParam = u.searchParams.get("id");
        const targetId = idParam ? idParam.replace("eq.", "") : "";
        const idx = store.findIndex((r) => r.id === targetId);
        if (idx !== -1) store.splice(idx, 1);
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify({ error: `Unhandled mock route: ${method} ${u.pathname}` }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  };

  const adminProjects = require("../netlify/functions/admin-projects").handler;
  const publicProjects = require("../netlify/functions/projects").handler;
  const adminCookie = { cookie: "hk_admin_session=valid-admin-token" };

  // 1. Unauthenticated admin access denied
  const unauth = await adminProjects({ httpMethod: "GET", headers: {} });
  assert.strictEqual(unauth.statusCode, 401);

  // 2. Admin can retrieve all projects (published + draft)
  const getRes = await adminProjects({ httpMethod: "GET", headers: adminCookie });
  assert.strictEqual(getRes.statusCode, 200);
  const getBody = JSON.parse(getRes.body);
  assert.strictEqual(getBody.projects.length, 2);

  // 3. Admin can create a project
  const postRes = await adminProjects({
    httpMethod: "POST",
    headers: adminCookie,
    body: JSON.stringify({
      name: "New CRUD Test App",
      short_description: "Created via admin CRUD test",
      technologies: ["React", "Node.js"],
      category: "Full-Stack Development",
      status: "published",
    }),
  });
  assert.strictEqual(postRes.statusCode, 201);
  const created = JSON.parse(postRes.body);
  assert.strictEqual(created.projectSaved, true);
  assert.strictEqual(created.resumeGenerated, true);

  // 4. Admin can edit a project
  const putRes = await adminProjects({
    httpMethod: "PUT",
    headers: adminCookie,
    body: JSON.stringify({
      id: created.project.id,
      name: "Updated CRUD Test App",
      short_description: "Updated via admin CRUD test",
      technologies: ["React", "Node.js", "PostgreSQL"],
      category: "Full-Stack Development",
      status: "published",
    }),
  });
  assert.strictEqual(putRes.statusCode, 200);
  assert.strictEqual(JSON.parse(putRes.body).project.name, "Updated CRUD Test App");

  // 5. Public visitors only read published projects (never drafts)
  const pubRes = await publicProjects({ httpMethod: "GET", headers: {} });
  assert.strictEqual(pubRes.statusCode, 200);
  const pubList = JSON.parse(pubRes.body).projects;
  assert(pubList.every((p) => p.status === "published"), "Public endpoint leaked draft projects");
  assert(pubList.some((p) => p.name === "Updated CRUD Test App"));
  assert(!pubList.some((p) => p.name === "Existing Draft"));

  // 6. Admin can delete a project
  const delRes = await adminProjects({
    httpMethod: "DELETE",
    headers: adminCookie,
    queryStringParameters: { id: created.project.id },
  });
  assert.strictEqual(delRes.statusCode, 200);
  assert.strictEqual(JSON.parse(delRes.body).deleted, true);

  console.log("Admin CRUD & Public RLS verification passed (6 assertions).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
