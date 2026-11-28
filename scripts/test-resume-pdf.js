const assert = require("assert");
const { FALLBACK_PROJECTS } = require("../netlify/functions/_lib/fallback-projects");
const { generateResumePdfBuffer } = require("../netlify/functions/_lib/resume-generator");
const adminProjectsHandler = require("../netlify/functions/admin-projects").handler;

async function main() {
  // 1. Verify unauthorized access to admin endpoint is denied
  const unauthRes = await adminProjectsHandler({
    httpMethod: "GET",
    headers: {},
  });
  assert(
    unauthRes.statusCode === 401 || unauthRes.statusCode === 503,
    `Expected 401/503 for unauthenticated /api/admin/projects, got ${unauthRes.statusCode}`
  );
  console.log("Auth guard check passed:", unauthRes.statusCode);

  // 2. Verify PDF generation with 9 existing + 1 new project
  const testProjects = [
    ...FALLBACK_PROJECTS,
    {
      name: "Automated Test Project",
      technologies: ["Node.js", "PostgreSQL", "PDFKit"],
      short_description: "Verifies dynamic PDF resume generation.",
      key_features: [
        "Dynamically appended to the Projects section",
        "Preserves all non-project resume sections",
      ],
      live_url: "https://example.com",
      github_url: "https://github.com/Harshithkotla/test",
    },
  ];

  const buffer = await generateResumePdfBuffer(testProjects);
  assert(Buffer.isBuffer(buffer) && buffer.length > 2000, "Generated PDF buffer is invalid");
  assert(buffer.slice(0, 4).toString() === "%PDF", "Output does not start with %PDF header");

  const fs = require("fs");
  const path = require("path");
  const outPath = path.join(__dirname, "..", ".netlify", "test-resume-output.pdf");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buffer);
  console.log(`Generated test resume PDF (${buffer.length} bytes) at ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
