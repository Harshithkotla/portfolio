const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");

const requiredFiles = [
  "index.html",
  "style.css",
  "script.js",
  "admin.html",
  "admin.css",
  "admin.js",
  "netlify.toml",
  "HK.png",
  "Final Pic.jpeg",
  "connect.png",
  "resume 1.pdf",
  "supabase/schema.sql",
  "supabase/seed.sql",
  "netlify/functions/projects.js",
  "netlify/functions/resume.js",
  "netlify/functions/auth-login.js",
  "netlify/functions/auth-session.js",
  "netlify/functions/auth-logout.js",
  "netlify/functions/admin-projects.js",
  "netlify/functions/admin-resume.js",
  "netlify/functions/admin-upload.js",
];

for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    console.error(`Missing required file: ${rel}`);
    process.exit(1);
  }
}

const jsFiles = requiredFiles.filter((f) => f.endsWith(".js"));
for (const rel of jsFiles) {
  execFileSync(process.execPath, ["--check", path.join(root, rel)], { stdio: "inherit" });
}

const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (!indexHtml.includes('href="/api/resume"')) {
  console.error("index.html must link resume downloads to /api/resume");
  process.exit(1);
}
if (indexHtml.includes('href="resume 1.pdf"')) {
  console.error("index.html still contains direct link to old resume 1.pdf");
  process.exit(1);
}

console.log(`Build verification passed (${requiredFiles.length} files, ${jsFiles.length} JS syntax checks).`);
