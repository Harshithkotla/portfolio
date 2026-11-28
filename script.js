document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll Progress & Sticky Navbar
  const scrollProgress = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }
    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 16);
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Mobile Navigation Drawer
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  const setMenuOpen = (isOpen) => {
    if (!navToggle || !mobileMenu) return;
    navToggle.classList.toggle("open", isOpen);
    mobileMenu.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = !mobileMenu.classList.contains("open");
      setMenuOpen(isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // 3. Active Section Navigation Indicator
  const sections = document.querySelectorAll(".section-anchor");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("data-section") === sectionId;
      link.classList.toggle("active", isMatch);
    });
  };

  if (sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 4. Reveal Animations
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add("show"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // 5. Spotlight Hover Effect (Fine Pointer Devices Only)
  if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 6. Interactive Full-Stack Lifecycle Switcher
  const lifecycleStages = {
    frontend: {
      title: "Frontend — Responsive & Interactive UI",
      desc: "Crafting clean, accessible interfaces using HTML5, CSS3 (Flexbox & Responsive Design), JavaScript (DOM, Events), React, and TypeScript.",
      tags: ["HTML5", "CSS3", "JavaScript", "React", "TypeScript"],
    },
    backend: {
      title: "Backend — Server Logic & Serverless Functions",
      desc: "Building authentication flows, dashboards, and serverless endpoints using Node.js and Netlify Functions.",
      tags: ["Node.js", "Netlify Functions", "OOP Concepts"],
    },
    database: {
      title: "Database — Structured & Client-Side Storage",
      desc: "Managing relational and JSON-based data using MySQL, GitHub API JSON storage, and browser Local Storage.",
      tags: ["MySQL", "GitHub API JSON", "Local Storage"],
    },
    api: {
      title: "API Integration — AI & Real-Time Services",
      desc: "Connecting web interfaces with AI APIs, Weather APIs, GitHub API, Internet Archive, and EmailJS.",
      tags: ["AI API Integration", "Weather API", "GitHub API", "EmailJS"],
    },
    deploy: {
      title: "Deployment — Fast Static & Serverless Hosting",
      desc: "Shipping production web applications and portals with continuous deployment on Netlify and GitHub Pages.",
      tags: ["Netlify", "GitHub Pages", "Vite", "Git & GitHub"],
    },
  };

  const lifecycleBtns = document.querySelectorAll(".lifecycle-step");
  const stageTitle = document.getElementById("stageTitle");
  const stageDesc = document.getElementById("stageDesc");
  const stageTags = document.getElementById("stageTags");

  lifecycleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-stage");
      const data = lifecycleStages[key];
      if (!data) return;

      lifecycleBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      if (stageTitle) stageTitle.textContent = data.title;
      if (stageDesc) stageDesc.textContent = data.desc;
      if (stageTags) {
        stageTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
      }
    });
  });

  // 7. Project Category Filtering & Dynamic Database Hydration
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectsGrid = document.getElementById("projectsGrid");
  let activeFilter = "all";

  const CATEGORY_MAP = {
    "Full-Stack Development": {
      filter: "fullstack",
      label: "Full-Stack Application",
      badgeClass: "badge-fullstack",
      featured: true,
      previewClass: "preview-portal",
      icon: "fa-layer-group",
    },
    "AI-Powered Application": {
      filter: "ai",
      label: "AI-Powered Application",
      badgeClass: "badge-ai",
      featured: true,
      previewClass: "preview-ai",
      icon: "fa-microchip",
    },
    "Frontend Development": {
      filter: "frontend",
      label: "Frontend Application",
      badgeClass: "badge-frontend",
      featured: false,
      previewClass: "preview-portfolio",
      icon: "fa-code",
    },
    "Other Web Applications": {
      filter: "utility",
      label: "Utility Web Application",
      badgeClass: "badge-utility",
      featured: false,
      previewClass: "preview-weather",
      icon: "fa-cubes",
    },
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyProjectFilter(filter) {
    activeFilter = filter;
    const cards = document.querySelectorAll("#projectsGrid .project-card");
    cards.forEach((card) => {
      const category = card.getAttribute("data-category");
      const shouldShow = filter === "all" || category === filter;
      card.classList.toggle("hidden", !shouldShow);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      applyProjectFilter(filter);
    });
  });

  function renderDynamicProjects(projects) {
    if (!projectsGrid || !Array.isArray(projects) || projects.length === 0) return;

    const allCountBadge = document.querySelector('.filter-btn[data-filter="all"] span');
    if (allCountBadge) {
      allCountBadge.textContent = String(projects.length);
    }

    projectsGrid.innerHTML = projects
      .map((p, idx) => {
        const meta = CATEGORY_MAP[p.category] || CATEGORY_MAP["Other Web Applications"];
        const num = String(idx + 1).padStart(2, "0");
        const techText = Array.isArray(p.technologies)
          ? p.technologies.join(" • ")
          : String(p.technologies || "");
        const features =
          Array.isArray(p.key_features) && p.key_features.length > 0
            ? p.key_features
            : p.short_description
            ? [p.short_description]
            : [];

        const previewHtml = p.thumbnail_url
          ? `<img src="${escapeHtml(p.thumbnail_url)}" alt="${escapeHtml(p.name)}" class="project-thumb-img" loading="lazy" />`
          : `<div class="project-preview ${meta.previewClass}" aria-hidden="true">
              <div class="preview-chrome"><span></span><span></span><span></span></div>
              <div class="preview-ui">
                <div class="ui-pill"><i class="fas ${meta.icon}"></i> ${escapeHtml(p.category.toUpperCase())}</div>
                <div class="ui-lines"><div class="ui-line w-70"></div><div class="ui-line w-45"></div></div>
              </div>
            </div>`;

        const liveBtn = p.live_url
          ? `<a href="${escapeHtml(p.live_url)}" class="project-btn" target="_blank" rel="noopener noreferrer"><span>Live Demo</span><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
          : "";

        const githubBtn = p.github_url
          ? `<a href="${escapeHtml(p.github_url)}" class="project-btn" target="_blank" rel="noopener noreferrer"><i class="fab fa-github" aria-hidden="true"></i><span>GitHub</span></a>`
          : "";

        return `
          <article class="project-card ${meta.featured ? "project-featured" : ""} spotlight-card reveal show" data-category="${meta.filter}">
            ${previewHtml}
            <div class="project-body">
              <div class="project-meta-row">
                <span class="project-num">${num}</span>
                <span class="project-type-badge ${meta.badgeClass}">${meta.label}</span>
              </div>
              <h3>${escapeHtml(p.name)}</h3>
              <p class="project-tech">${escapeHtml(techText)}</p>
              <ul class="project-points">
                ${features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
              </ul>
              <div class="project-actions">
                ${liveBtn}
                ${githubBtn}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
      projectsGrid.querySelectorAll(".spotlight-card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
          card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
        });
      });
    }

    applyProjectFilter(activeFilter);
  }

  fetch("/api/projects", { headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && data.source === "database" && Array.isArray(data.projects) && data.projects.length > 0) {
        renderDynamicProjects(data.projects);
      }
    })
    .catch(() => {
      // Graceful fallback: keep static HTML project cards intact
    });

  // 7. EmailJS Contact Form (Preserved Configuration)
  if (typeof emailjs !== "undefined") {
    emailjs.init("66KdD2hc7Wq_RjHGH");
  }

  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const messageError = document.getElementById("messageError");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  let isSubmitting = false;

  const setFieldError = (input, errorEl, message) => {
    if (!input || !errorEl) return;
    input.classList.toggle("invalid", Boolean(message));
    errorEl.textContent = message;
  };

  const validateForm = () => {
    let valid = true;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nameVal) {
      setFieldError(nameInput, nameError, "Please enter your name.");
      valid = false;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    if (!emailVal || !emailPattern.test(emailVal)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    if (!messageVal) {
      setFieldError(messageInput, messageError, "Please write a message.");
      valid = false;
    } else {
      setFieldError(messageInput, messageError, "");
    }

    return valid;
  };

  const setStatus = (type, text) => {
    if (!formStatus) return;
    formStatus.className = `form-status ${type}`;
    formStatus.textContent = text;
  };

  if (contactForm) {
    [nameInput, emailInput, messageInput].forEach((input) => {
      input?.addEventListener("input", () => {
        if (input.classList.contains("invalid")) {
          validateForm();
        }
      });
    });

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      if (formStatus) {
        formStatus.className = "form-status";
        formStatus.textContent = "";
      }

      if (!validateForm()) return;

      if (typeof emailjs === "undefined") {
        setStatus("error", "Email service is currently unavailable. Please email kotlaharshith0407@gmail.com directly.");
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.classList.add("loading");
      submitBtn.querySelector(".btn-text").textContent = "Sending...";

      emailjs
        .send("service_x1mb3be", "template_knfo7n3", {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
        })
        .then(
          () => {
            setStatus("success", "Message sent successfully. Thank you for reaching out!");
            contactForm.reset();
          },
          (error) => {
            console.error("EmailJS error:", error);
            setStatus("error", "Failed to send message. Please try again or reach out via email.");
          }
        )
        .finally(() => {
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.classList.remove("loading");
          submitBtn.querySelector(".btn-text").textContent = "Send";
        });
    });
  }
});
