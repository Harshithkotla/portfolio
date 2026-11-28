document.addEventListener("DOMContentLoaded", () => {
  const authGate = document.getElementById("authGate");
  const dashboardShell = document.getElementById("dashboardShell");
  const configWarning = document.getElementById("configWarning");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarClose = document.getElementById("sidebarClose");
  const navItems = document.querySelectorAll(".sidebar-nav .nav-item[data-view]");
  const viewPanels = document.querySelectorAll(".view-panel");
  const viewTitle = document.getElementById("viewTitle");
  const globalToast = document.getElementById("globalToast");

  const adminEmailBadge = document.getElementById("adminEmailBadge");
  const settingsEmail = document.getElementById("settingsEmail");
  const settingsBucket = document.getElementById("settingsBucket");

  const statTotal = document.getElementById("statTotal");
  const statPublished = document.getElementById("statPublished");
  const statResumeStatus = document.getElementById("statResumeStatus");
  const statLastUpdated = document.getElementById("statLastUpdated");
  const recentProjectsList = document.getElementById("recentProjectsList");
  const manageProjectsTable = document.getElementById("manageProjectsTable");
  const projectSearch = document.getElementById("projectSearch");
  const projectStatusFilter = document.getElementById("projectStatusFilter");

  const projectForm = document.getElementById("projectForm");
  const formHeading = document.getElementById("formHeading");
  const addNavLabel = document.getElementById("addNavLabel");
  const resetFormBtn = document.getElementById("resetFormBtn");
  const projId = document.getElementById("projId");
  const projName = document.getElementById("projName");
  const projCategory = document.getElementById("projCategory");
  const projShortDesc = document.getElementById("projShortDesc");
  const projDetailedDesc = document.getElementById("projDetailedDesc");
  const projTech = document.getElementById("projTech");
  const projDate = document.getElementById("projDate");
  const projGithub = document.getElementById("projGithub");
  const projLive = document.getElementById("projLive");
  const projThumb = document.getElementById("projThumb");
  const projThumbFile = document.getElementById("projThumbFile");
  const thumbPreviewWrap = document.getElementById("thumbPreviewWrap");
  const thumbPreviewImg = document.getElementById("thumbPreviewImg");
  const projFeatures = document.getElementById("projFeatures");
  const publishProgress = document.getElementById("publishProgress");
  const previewBtn = document.getElementById("previewBtn");
  const saveDraftBtn = document.getElementById("saveDraftBtn");
  const publishBtn = document.getElementById("publishBtn");

  const regenerateResumeBtn = document.getElementById("regenerateResumeBtn");
  const resumeVersion = document.getElementById("resumeVersion");
  const resumeProjectCount = document.getElementById("resumeProjectCount");
  const resumeStatusBadge = document.getElementById("resumeStatusBadge");
  const resumeLastGen = document.getElementById("resumeLastGen");

  const previewModal = document.getElementById("previewModal");
  const previewBackdrop = document.getElementById("previewBackdrop");
  const closePreviewBtn = document.getElementById("closePreviewBtn");
  const previewContainer = document.getElementById("previewContainer");

  let allProjects = [];
  let resumeMetadata = null;

  const VIEW_TITLES = {
    overview: "Overview",
    manage: "Manage Projects",
    add: "Add / Edit Project",
    resume: "Resume Management",
    settings: "Settings",
  };

  function showToast(type, message) {
    globalToast.className = `toast ${type}`;
    globalToast.textContent = message;
    globalToast.classList.remove("hidden");
    setTimeout(() => {
      globalToast.classList.add("hidden");
    }, 5500);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  function switchView(view) {
    navItems.forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
    viewPanels.forEach((panel) => panel.classList.toggle("active", panel.id === `view-${view}`));
    viewTitle.textContent = VIEW_TITLES[view] || "Dashboard";
    sidebar.classList.remove("open");
  }

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("quickAddBtn")?.addEventListener("click", () => {
    resetProjectForm();
    switchView("add");
  });

  sidebarToggle?.addEventListener("click", () => sidebar.classList.add("open"));
  sidebarClose?.addEventListener("click", () => sidebar.classList.remove("open"));

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) {
      showAuthGate();
    }
    return { res, data };
  }

  function showAuthGate() {
    dashboardShell.classList.add("hidden");
    authGate.classList.remove("hidden");
  }

  function showDashboard(sessionData) {
    authGate.classList.add("hidden");
    dashboardShell.classList.remove("hidden");
    const email = sessionData.user?.email || "Admin";
    adminEmailBadge.textContent = email;
    settingsEmail.textContent = email;
    if (sessionData.bucket) {
      settingsBucket.textContent = sessionData.bucket;
    }
    loadDashboardData();
  }

  async function checkSession() {
    try {
      const { data } = await apiFetch("/api/auth/session", { method: "GET" });
      if (!data.configured) {
        configWarning.classList.remove("hidden");
      }
      if (data.authenticated) {
        showDashboard(data);
      } else {
        showAuthGate();
      }
    } catch {
      showAuthGate();
    }
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.add("hidden");
    loginBtn.disabled = true;

    try {
      const { res, data } = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginEmail.value.trim(),
          password: loginPassword.value,
        }),
      });

      if (!res.ok || !data.authenticated) {
        loginError.textContent = data.error || "Authentication failed.";
        loginError.classList.remove("hidden");
        return;
      }

      loginPassword.value = "";
      showDashboard(data);
    } catch {
      loginError.textContent = "Network error while signing in.";
      loginError.classList.remove("hidden");
    } finally {
      loginBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener("click", async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    showAuthGate();
  });

  async function loadDashboardData() {
    const { res, data } = await apiFetch("/api/admin/projects", { method: "GET" });
    if (!res.ok) {
      showToast("error", data.error || "Failed to load projects.");
      return;
    }
    allProjects = data.projects || [];
    resumeMetadata = data.resumeMetadata || null;
    renderStats();
    renderRecentProjects();
    renderManageTable();
    renderResumePanel();
  }

  function renderStats() {
    const published = allProjects.filter((p) => p.status === "published");
    statTotal.textContent = String(allProjects.length);
    statPublished.textContent = String(published.length);
    statResumeStatus.textContent = resumeMetadata?.status
      ? resumeMetadata.status.toUpperCase()
      : "PENDING";
    statLastUpdated.textContent = formatDate(resumeMetadata?.last_generated_at || allProjects[0]?.updated_at);
  }

  function renderResumePanel() {
    resumeVersion.textContent = `v${resumeMetadata?.version || 1}`;
    resumeProjectCount.textContent = String(resumeMetadata?.project_count ?? allProjects.filter((p) => p.status === "published").length);
    resumeStatusBadge.textContent = (resumeMetadata?.status || "pending").toUpperCase();
    resumeLastGen.textContent = formatDate(resumeMetadata?.last_generated_at);
  }

  function renderRecentProjects() {
    const recent = allProjects.slice(0, 5);
    if (recent.length === 0) {
      recentProjectsList.innerHTML = `<p style="color: var(--text-muted)">No projects found in database yet. Run <code>supabase/seed.sql</code> or add a new project.</p>`;
      return;
    }
    recentProjectsList.innerHTML = recent
      .map(
        (p) => `
      <div class="proj-row">
        <div class="proj-row-info">
          <h4>${escapeHtml(p.name)}</h4>
          <div class="proj-row-meta">
            <span class="status-badge status-${p.status}">${p.status}</span>
            <span>${escapeHtml(p.category)}</span>
            <span>${escapeHtml((p.technologies || []).join(" • "))}</span>
          </div>
        </div>
        <div class="proj-row-actions">
          <button type="button" class="btn btn-sm btn-outline" data-edit="${p.id}">Edit</button>
        </div>
      </div>`
      )
      .join("");

    recentProjectsList.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => startEditProject(btn.dataset.edit));
    });
  }

  function renderManageTable() {
    const query = (projectSearch.value || "").trim().toLowerCase();
    const statusFilter = projectStatusFilter.value;

    const filtered = allProjects.filter((p) => {
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        (p.technologies || []).join(" ").toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    if (filtered.length === 0) {
      manageProjectsTable.innerHTML = `<p style="color: var(--text-muted)">No matching projects.</p>`;
      return;
    }

    manageProjectsTable.innerHTML = filtered
      .map(
        (p) => `
      <div class="proj-row">
        <div class="proj-row-info">
          <h4>${escapeHtml(p.name)}</h4>
          <div class="proj-row-meta">
            <span class="status-badge status-${p.status}">${p.status}</span>
            <span>${escapeHtml(p.category)}</span>
            <span>${escapeHtml((p.technologies || []).join(", "))}</span>
          </div>
        </div>
        <div class="proj-row-actions">
          ${p.live_url ? `<a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">Live</a>` : ""}
          <button type="button" class="btn btn-sm btn-secondary" data-edit="${p.id}">Edit</button>
          <button type="button" class="btn btn-sm btn-danger" data-delete="${p.id}">Delete</button>
        </div>
      </div>`
      )
      .join("");

    manageProjectsTable.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => startEditProject(btn.dataset.edit));
    });
    manageProjectsTable.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", () => deleteProject(btn.dataset.delete));
    });
  }

  projectSearch?.addEventListener("input", renderManageTable);
  projectStatusFilter?.addEventListener("change", renderManageTable);

  function startEditProject(id) {
    const p = allProjects.find((item) => item.id === id);
    if (!p) return;

    projId.value = p.id;
    projName.value = p.name || "";
    projCategory.value = p.category || "Full-Stack Development";
    projShortDesc.value = p.short_description || "";
    projDetailedDesc.value = p.detailed_description || "";
    projTech.value = (p.technologies || []).join(", ");
    projDate.value = p.project_date || "";
    projGithub.value = p.github_url || "";
    projLive.value = p.live_url || "";
    projThumb.value = p.thumbnail_url || "";
    projFeatures.value = (p.key_features || []).join("\n");

    updateThumbPreview(p.thumbnail_url || "");
    formHeading.textContent = `Edit Project: ${p.name}`;
    addNavLabel.textContent = "Edit Project";
    resetFormBtn.classList.remove("hidden");
    switchView("add");
  }

  function resetProjectForm() {
    projectForm.reset();
    projId.value = "";
    formHeading.textContent = "Add New Project";
    addNavLabel.textContent = "Add New Project";
    resetFormBtn.classList.add("hidden");
    publishProgress.classList.add("hidden");
    updateThumbPreview("");
  }

  resetFormBtn?.addEventListener("click", resetProjectForm);

  function updateThumbPreview(url) {
    if (url) {
      thumbPreviewImg.src = url;
      thumbPreviewWrap.classList.remove("hidden");
    } else {
      thumbPreviewWrap.classList.add("hidden");
      thumbPreviewImg.removeAttribute("src");
    }
  }

  projThumb?.addEventListener("input", () => updateThumbPreview(projThumb.value.trim()));

  projThumbFile?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      showToast("error", "Thumbnail image must be under 3 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      showToast("success", "Uploading thumbnail...");
      const { res, data } = await apiFetch("/api/admin/upload", {
        method: "POST",
        body: JSON.stringify({
          contentType: file.type,
          data: reader.result,
        }),
      });
      if (!res.ok) {
        showToast("error", data.error || "Thumbnail upload failed.");
        return;
      }
      projThumb.value = data.url;
      updateThumbPreview(data.url);
      showToast("success", "Thumbnail uploaded.");
    };
    reader.readAsDataURL(file);
  });

  function collectFormPayload(status) {
    return {
      id: projId.value || undefined,
      name: projName.value.trim(),
      category: projCategory.value,
      short_description: projShortDesc.value.trim(),
      detailed_description: projDetailedDesc.value.trim(),
      technologies: projTech.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      project_date: projDate.value.trim(),
      github_url: projGithub.value.trim(),
      live_url: projLive.value.trim(),
      thumbnail_url: projThumb.value.trim(),
      key_features: projFeatures.value
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      status,
    };
  }

  async function submitProject(status) {
    const payload = collectFormPayload(status);
    if (!payload.name || !payload.short_description || payload.technologies.length === 0) {
      showToast("error", "Please fill in Project Name, Short Description, and Technologies.");
      return;
    }

    const isEdit = Boolean(payload.id);
    publishBtn.disabled = true;
    saveDraftBtn.disabled = true;
    publishProgress.classList.remove("hidden");
    publishProgress.innerHTML =
      status === "published"
        ? "1/2 Saving project to database... → 2/2 Regenerating resume PDF..."
        : "Saving draft to database...";

    try {
      const { res, data } = await apiFetch("/api/admin/projects", {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      if (res.status === 207) {
        // Project saved, PDF failed -> do NOT duplicate project, offer retry
        publishProgress.innerHTML = `Project saved to database, but Resume PDF generation failed: <strong>${escapeHtml(data.resumeError)}</strong> <button type="button" id="retryResumeBtn" class="btn btn-sm btn-primary" style="margin-left:10px">Retry PDF Generation</button>`;
        document.getElementById("retryResumeBtn")?.addEventListener("click", retryResumeGeneration);
        await loadDashboardData();
        return;
      }

      if (!res.ok) {
        publishProgress.classList.add("hidden");
        showToast("error", data.error || "Failed to save project.");
        return;
      }

      publishProgress.classList.add("hidden");
      showToast(
        "success",
        status === "published"
          ? "Project published & Resume PDF automatically updated!"
          : "Project saved as draft."
      );
      resetProjectForm();
      await loadDashboardData();
      switchView("manage");
    } finally {
      publishBtn.disabled = false;
      saveDraftBtn.disabled = false;
    }
  }

  async function retryResumeGeneration() {
    const { res, data } = await apiFetch("/api/admin/resume", { method: "POST" });
    if (!res.ok || !data.resumeGenerated) {
      showToast("error", data.error || "Resume regeneration failed.");
      return;
    }
    publishProgress.classList.add("hidden");
    showToast("success", "Resume PDF regenerated successfully!");
    await loadDashboardData();
  }

  projectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitProject("published");
  });

  saveDraftBtn.addEventListener("click", () => submitProject("draft"));

  async function deleteProject(id) {
    if (!confirm("Delete this project? Both the portfolio and resume PDF will update automatically.")) {
      return;
    }
    const { res, data } = await apiFetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok && res.status !== 207) {
      showToast("error", data.error || "Failed to delete project.");
      return;
    }
    if (res.status === 207) {
      showToast("error", `Project deleted, but resume regeneration failed: ${data.resumeError}`);
    } else {
      showToast("success", "Project deleted & Resume PDF updated.");
    }
    await loadDashboardData();
  }

  regenerateResumeBtn?.addEventListener("click", async () => {
    regenerateResumeBtn.disabled = true;
    try {
      await retryResumeGeneration();
    } finally {
      regenerateResumeBtn.disabled = false;
    }
  });

  // Preview Modal
  previewBtn?.addEventListener("click", () => {
    const p = collectFormPayload("published");
    const bullets = p.key_features.length > 0 ? p.key_features : [p.short_description];
    previewContainer.innerHTML = `
      <div class="preview-card-box">
        ${p.thumbnail_url ? `<img src="${escapeHtml(p.thumbnail_url)}" alt="${escapeHtml(p.name)}" />` : ""}
        <span class="status-badge status-published">${escapeHtml(p.category)}</span>
        <h4>${escapeHtml(p.name || "Untitled Project")}</h4>
        <p class="tech">${escapeHtml(p.technologies.join(" • "))}</p>
        <ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
      </div>
    `;
    previewModal.classList.remove("hidden");
  });

  closePreviewBtn?.addEventListener("click", () => previewModal.classList.add("hidden"));
  previewBackdrop?.addEventListener("click", () => previewModal.classList.add("hidden"));

  checkSession();
});
