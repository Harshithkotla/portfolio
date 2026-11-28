const PDFDocument = require("pdfkit");

/**
 * Preserved verbatim non-project sections from original resume 1.pdf.
 * ONLY the PROJECTS section is dynamically populated from published DB projects.
 */
const PRESERVED_RESUME = {
  name: "HARSHITH KOTLA",
  role: "Frontend Web Developer",
  contactLines: [
    "Hyderabad, India  |  9652482581  |  kotlaharshith0407@gmail.com",
    "GitHub: https://github.com/Harshithkotla  |  Portfolio: https://harshithkotla.github.io/portfolio",
  ],
  summary:
    "Frontend Developer skilled in building responsive, high-performance web applications using HTML5, CSS3, and JavaScript. Experienced in API integration, AI-based features, and voice-enabled interfaces. Strong understanding of DOM manipulation, UI/UX design, and web performance optimization. Passionate about developing scalable solutions and contributing to modern frontend development teams.",
  technicalSkills: [
    {
      label: "Frontend Development:",
      items: "HTML5, CSS3, JavaScript (ES6+), Responsive Web Design, DOM Manipulation",
    },
    {
      label: "Tools & Platforms:",
      items: "Git, GitHub, VS Code, XAMPP",
    },
    {
      label: "Database:",
      items: "MySQL",
    },
    {
      label: "Core Concepts:",
      items: "Object-Oriented Programming (OOP), REST API Integration, Web Development Lifecycle",
    },
    {
      label: "Additional Skills:",
      items: "Basic Java, Python, Debugging, Problem Solving",
    },
  ],
  internship: {
    title: "Artificial Intelligence Intern",
    orgAndDates: "Embrizon Technologies | May 2024 – July 2024",
    bullets: [
      "Worked on AI-based real-world projects and model integration",
      "Gained practical knowledge of machine learning workflows and APIs",
      "Enhanced problem-solving and analytical thinking skills",
    ],
  },
  education: [
    {
      degree: "B.Tech – Computer Science & Engineering",
      institution: "CMR College of Engineering and Technology, Hyderabad (2025 – 2028)",
    },
    {
      degree: "Diploma – Computer Science & Engineering",
      institution: "Sree Dattha Institutions, Hyderabad (2022 – 2025)",
    },
  ],
  achievements: [
    "Winner of a Hackathon for developing an innovative web-based solution",
    "Conducted a workshop on Digital Career Development (LinkedIn, GitHub, Resume, AI Tools)",
  ],
  strengths: [
    "Strong problem-solving and analytical skills",
    "Quick learner with adaptability to new technologies",
    "Effective communication and team collaboration",
  ],
  declaration: "I hereby declare that the above information is true to the best of my knowledge.",
};

function ensureSpace(doc, neededHeight) {
  const bottomLimit = doc.page.height - doc.page.margins.bottom;
  if (doc.y + neededHeight > bottomLimit) {
    doc.addPage();
  }
}

function drawSectionHeader(doc, title) {
  ensureSpace(doc, 36);
  doc.moveDown(0.5);
  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("#0f172a")
    .text(title, { align: "left" });

  const lineY = doc.y + 2;
  doc
    .moveTo(doc.page.margins.left, lineY)
    .lineTo(doc.page.width - doc.page.margins.right, lineY)
    .lineWidth(0.8)
    .strokeColor("#334155")
    .stroke();

  doc.y = lineY + 7;
}

function drawBullets(doc, items, contentWidth) {
  items.forEach((item) => {
    const clean = String(item || "").trim();
    if (!clean) return;
    const h = doc.heightOfString(clean, { width: contentWidth - 14, fontSize: 9.5 });
    ensureSpace(doc, h + 6);
    const startY = doc.y;
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor("#1e293b")
      .text("•", doc.page.margins.left + 4, startY, { continued: false });
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor("#1e293b")
      .text(clean, doc.page.margins.left + 16, startY, {
        width: contentWidth - 16,
        lineGap: 1.5,
      });
    doc.moveDown(0.15);
  });
}

function generateResumePdfBuffer(publishedProjects = []) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 44, bottom: 44, left: 48, right: 48 },
        info: {
          Title: "Harshith Kotla - Resume",
          Author: "Harshith Kotla",
          Subject: "Resume",
        },
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const contentWidth =
        doc.page.width - doc.page.margins.left - doc.page.margins.right;

      // HEADER
      doc
        .font("Helvetica-Bold")
        .fontSize(18)
        .fillColor("#0f172a")
        .text(PRESERVED_RESUME.name, { align: "left" });

      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#1d4ed8")
        .text(PRESERVED_RESUME.role, { align: "left" });

      doc.moveDown(0.25);
      PRESERVED_RESUME.contactLines.forEach((line) => {
        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor("#334155")
          .text(line, { width: contentWidth });
      });

      // PROFESSIONAL SUMMARY
      drawSectionHeader(doc, "PROFESSIONAL SUMMARY");
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor("#1e293b")
        .text(PRESERVED_RESUME.summary, {
          width: contentWidth,
          lineGap: 2,
          align: "left",
        });

      // TECHNICAL SKILLS
      drawSectionHeader(doc, "TECHNICAL SKILLS");
      PRESERVED_RESUME.technicalSkills.forEach((group) => {
        const textHeight = doc.heightOfString(`${group.label} ${group.items}`, {
          width: contentWidth,
        });
        ensureSpace(doc, textHeight + 8);
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .fillColor("#0f172a")
          .text(group.label, { continued: true });
        doc
          .font("Helvetica")
          .fontSize(9.5)
          .fillColor("#1e293b")
          .text(` ${group.items}`, { width: contentWidth, lineGap: 1.5 });
        doc.moveDown(0.2);
      });

      // DYNAMIC PROJECTS SECTION
      drawSectionHeader(doc, "PROJECTS");
      const projectsList = Array.isArray(publishedProjects) ? publishedProjects : [];

      projectsList.forEach((proj, index) => {
        const title = proj.name || "Untitled Project";
        const techLine = Array.isArray(proj.technologies)
          ? proj.technologies.join(", ")
          : String(proj.technologies || "");
        const dateSuffix = proj.project_date ? ` (${proj.project_date})` : "";

        const bullets =
          Array.isArray(proj.key_features) && proj.key_features.length > 0
            ? proj.key_features
            : proj.short_description
            ? [proj.short_description]
            : [];

        // Keep at least the project title, tech line, and first bullet together
        const firstBullet = bullets[0] || "";
        const minBlockHeight =
          28 +
          doc.heightOfString(techLine, { width: contentWidth }) +
          doc.heightOfString(firstBullet, { width: contentWidth - 16 }) +
          16;

        ensureSpace(doc, minBlockHeight);

        doc
          .font("Helvetica-Bold")
          .fontSize(10.5)
          .fillColor("#0f172a")
          .text(`${title}${dateSuffix}`, { width: contentWidth });

        if (techLine) {
          doc
            .font("Helvetica-Oblique")
            .fontSize(9)
            .fillColor("#1d4ed8")
            .text(techLine, { width: contentWidth });
        }

        const links = [];
        if (proj.live_url) links.push(`Live: ${proj.live_url}`);
        if (proj.github_url) links.push(`GitHub: ${proj.github_url}`);
        if (links.length > 0) {
          doc
            .font("Helvetica")
            .fontSize(8.5)
            .fillColor("#475569")
            .text(links.join("  |  "), { width: contentWidth });
        }

        doc.moveDown(0.15);
        drawBullets(doc, bullets, contentWidth);

        if (index < projectsList.length - 1) {
          doc.moveDown(0.35);
        }
      });

      // INTERNSHIP EXPERIENCE
      drawSectionHeader(doc, "INTERNSHIP EXPERIENCE");
      ensureSpace(doc, 68);
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#0f172a")
        .text(PRESERVED_RESUME.internship.title, { width: contentWidth });
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor("#334155")
        .text(PRESERVED_RESUME.internship.orgAndDates, { width: contentWidth });
      doc.moveDown(0.15);
      drawBullets(doc, PRESERVED_RESUME.internship.bullets, contentWidth);

      // EDUCATION
      drawSectionHeader(doc, "EDUCATION");
      PRESERVED_RESUME.education.forEach((edu) => {
        ensureSpace(doc, 32);
        doc
          .font("Helvetica-Bold")
          .fontSize(9.8)
          .fillColor("#0f172a")
          .text(edu.degree, { width: contentWidth });
        doc
          .font("Helvetica")
          .fontSize(9.3)
          .fillColor("#334155")
          .text(edu.institution, { width: contentWidth });
        doc.moveDown(0.25);
      });

      // ACHIEVEMENTS
      drawSectionHeader(doc, "ACHIEVEMENTS");
      drawBullets(doc, PRESERVED_RESUME.achievements, contentWidth);

      // STRENGTHS
      drawSectionHeader(doc, "STRENGTHS");
      drawBullets(doc, PRESERVED_RESUME.strengths, contentWidth);

      // DECLARATION
      drawSectionHeader(doc, "DECLARATION");
      ensureSpace(doc, 24);
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor("#1e293b")
        .text(PRESERVED_RESUME.declaration, { width: contentWidth });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  PRESERVED_RESUME,
  generateResumePdfBuffer,
};
