(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const INITIAL_CERT_LIMIT = 9;
  const state = {
    typeFilter: "all",
    providerFilter: "all",
    query: "",
    showAllCerts: false,
    filteredCreds: [],
    activeCertIndex: -1,
    lastFocus: null,
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* -------------------------------------------------------
     Header, Mobile Menu & Scroll Effects
     ------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (header) {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
      }
    },
    { passive: true }
  );

  // Highlight current section in nav
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* -------------------------------------------------------
     Render Hero Counts, Projects, Skills, Contact
     ------------------------------------------------------- */
  function renderSnapshotCounts() {
    const certCount = data.credentials.filter((c) => c.type === "certification").length;
    const partCount = data.credentials.filter((c) => c.type === "participation").length;

    const projEl = document.getElementById("hero-project-count");
    const certEl = document.getElementById("hero-cert-count");
    if (projEl) projEl.textContent = String(data.projects.length);
    if (certEl) certEl.textContent = String(data.credentials.length);

    const allBtn = document.getElementById("count-all");
    const cBtn = document.getElementById("count-cert");
    const pBtn = document.getElementById("count-part");
    if (allBtn) allBtn.textContent = String(data.credentials.length);
    if (cBtn) cBtn.textContent = String(certCount);
    if (pBtn) pBtn.textContent = String(partCount);

    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    grid.innerHTML = data.projects
      .map((project) => {
        const cosmicDecor =
          project.theme === "cosmic"
            ? `<div class="cosmic-hud" aria-hidden="true"><span class="cosmic-blip"></span></div>
               <div class="cosmic-chat-pill" aria-hidden="true">
                 <span class="live-dot"></span>
                 <span>Sentinel Chat · Active</span>
               </div>`
            : "";

        const actionControl = project.linkUrl
          ? `<a class="project-action-btn project-link" href="${escapeHtml(
              project.linkUrl
            )}" target="_blank" rel="noreferrer noopener">${escapeHtml(
              project.linkLabel
            )} <span aria-hidden="true">↗</span></a>`
          : `<span class="project-placeholder-note" title="Set linkUrl in data.js">${escapeHtml(
              project.linkLabel
            )}</span>`;

        return `
          <article class="project-card project-card--${escapeHtml(project.theme)} reveal">
            <div class="project-media">
              <span class="project-media-badge">${escapeHtml(project.badge)}</span>
              ${cosmicDecor}
              <img src="${escapeHtml(project.image)}" alt="${escapeHtml(
                project.imageAlt
              )}" loading="lazy" />
            </div>
            <div class="project-body">
              <h3 class="project-title">${escapeHtml(project.title)}</h3>
              <p class="project-desc">${escapeHtml(project.summary)}</p>
              <div class="project-tags">
                ${project.tags
                  .map((tag) => `<span class="project-tag">${escapeHtml(tag)}</span>`)
                  .join("")}
              </div>
              <div class="project-footer">
                <button class="project-action-btn" type="button" data-open-project="${escapeHtml(
                  project.id
                )}">
                  Details <span aria-hidden="true">→</span>
                </button>
                ${actionControl}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const project = data.projects.find((p) => p.id === btn.dataset.openProject);
        if (project) openProjectModal(project);
      });
    });
  }

  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    if (!grid) return;

    grid.innerHTML = data.skills
      .map(
        (skill) => `
        <article class="skill-card reveal">
          <span class="skill-index">${escapeHtml(skill.index)}</span>
          <h3>${escapeHtml(skill.name)}</h3>
          <p>${escapeHtml(skill.note)}</p>
        </article>
      `
      )
      .join("");
  }

  function renderContacts() {
    const grid = document.getElementById("contact-grid");
    if (!grid) return;

    grid.innerHTML = data.contactItems
      .map((item) => {
        const rel = item.external ? ' target="_blank" rel="noreferrer noopener"' : "";
        const arrow = item.external ? "↗" : "→";
        const wideClass = item.wide ? " contact-item-wide" : "";
        return `
          <a class="contact-item${wideClass}" href="${escapeHtml(item.href)}"${rel}>
            <span class="contact-label">${escapeHtml(item.label)}</span>
            <span class="contact-value">${escapeHtml(item.value)}</span>
            <span class="contact-arrow">${escapeHtml(item.hint)} ${arrow}</span>
          </a>
        `;
      })
      .join("");
  }

  /* -------------------------------------------------------
     Certifications Filter, Search & Grid
     ------------------------------------------------------- */
  function populateProviderFilter() {
    const select = document.getElementById("provider-filter");
    if (!select) return;

    const providers = Array.from(
      new Set(data.credentials.map((c) => c.providerGroup))
    ).sort((a, b) => a.localeCompare(b));

    select.innerHTML =
      `<option value="all">All providers</option>` +
      providers
        .map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`)
        .join("");
  }

  function getFilteredCredentials() {
    const q = state.query.trim().toLowerCase();
    return data.credentials.filter((cred) => {
      if (state.typeFilter !== "all" && cred.type !== state.typeFilter) return false;
      if (state.providerFilter !== "all" && cred.providerGroup !== state.providerFilter)
        return false;
      if (!q) return true;
      return (
        cred.title.toLowerCase().includes(q) ||
        cred.provider.toLowerCase().includes(q) ||
        cred.date.toLowerCase().includes(q) ||
        (cred.details || "").toLowerCase().includes(q)
      );
    });
  }

  function renderCredentials() {
    const grid = document.getElementById("certs-grid");
    const summary = document.getElementById("cert-summary");
    const moreWrap = document.getElementById("certs-more-wrap");
    const toggleBtn = document.getElementById("certs-toggle-btn");
    if (!grid) return;

    const filtered = getFilteredCredentials();
    state.filteredCreds = filtered;

    const hasActiveFilter =
      state.typeFilter !== "all" ||
      state.providerFilter !== "all" ||
      state.query.trim().length > 0;

    const showAll = state.showAllCerts || hasActiveFilter;
    const visible = showAll ? filtered : filtered.slice(0, INITIAL_CERT_LIMIT);

    if (summary) {
      summary.textContent =
        filtered.length === 0
          ? "No credentials match the current filter."
          : `Showing ${visible.length} of ${filtered.length} credential${
              filtered.length === 1 ? "" : "s"
            }`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No matching certificates found. Try clearing your search or switching filters.</div>`;
    } else {
      grid.innerHTML = visible
        .map((cred, index) => {
          const typeLabel = cred.type === "certification" ? "Certificate" : "Participation";
          return `
            <button class="cert-card" type="button" data-cert-index="${index}" aria-label="View certificate: ${escapeHtml(
              cred.title
            )}">
              <div class="cert-thumb">
                <span class="cert-type-pill">${typeLabel}</span>
                <img src="${escapeHtml(cred.preview)}" alt="${escapeHtml(
                  cred.title
                )} certificate from ${escapeHtml(cred.provider)}" loading="lazy" />
              </div>
              <div class="cert-body">
                <span class="cert-provider">${escapeHtml(cred.provider)}</span>
                <h3 class="cert-title">${escapeHtml(cred.title)}</h3>
                <div class="cert-meta">
                  <span>${escapeHtml(cred.date)}</span>
                  <span class="cert-open-hint">View →</span>
                </div>
              </div>
            </button>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-cert-index]").forEach((card) => {
        card.addEventListener("click", () => {
          openCertModal(Number(card.dataset.certIndex));
        });
      });
    }

    if (moreWrap && toggleBtn) {
      if (hasActiveFilter || filtered.length <= INITIAL_CERT_LIMIT) {
        moreWrap.hidden = true;
      } else {
        moreWrap.hidden = false;
        toggleBtn.textContent = state.showAllCerts
          ? "Show fewer credentials"
          : `Show all ${filtered.length} credentials`;
      }
    }
  }

  function bindCertControls() {
    document.querySelectorAll("[data-filter-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.typeFilter = btn.dataset.filterType;
        document.querySelectorAll("[data-filter-type]").forEach((tab) => {
          const active = tab === btn;
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", String(active));
        });
        renderCredentials();
      });
    });

    const providerSelect = document.getElementById("provider-filter");
    if (providerSelect) {
      providerSelect.addEventListener("change", () => {
        state.providerFilter = providerSelect.value;
        renderCredentials();
      });
    }

    const searchInput = document.getElementById("cert-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        renderCredentials();
      });
    }

    const toggleBtn = document.getElementById("certs-toggle-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        state.showAllCerts = !state.showAllCerts;
        renderCredentials();
      });
    }
  }

  /* -------------------------------------------------------
     Accessible Modals (Project / Certificate)
     ------------------------------------------------------- */
  function openModal(modal) {
    if (!modal) return;
    state.lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    const closeBtn = modal.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (modal.id === "cert-modal") state.activeCertIndex = -1;
    if (state.lastFocus && typeof state.lastFocus.focus === "function") {
      state.lastFocus.focus();
    }
  }

  document.querySelectorAll(".modal-backdrop").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(modal));
    });
  });

  document.addEventListener("keydown", (e) => {
    const openBackdrop = document.querySelector(".modal-backdrop:not([hidden])");
    if (!openBackdrop) return;

    if (e.key === "Escape") {
      closeModal(openBackdrop);
      return;
    }

    if (openBackdrop.id === "cert-modal" && state.filteredCreds.length > 1) {
      if (e.key === "ArrowRight") {
        openCertModal((state.activeCertIndex + 1) % state.filteredCreds.length);
      } else if (e.key === "ArrowLeft") {
        openCertModal(
          (state.activeCertIndex - 1 + state.filteredCreds.length) %
            state.filteredCreds.length
        );
      }
    }
  });

  function openProjectModal(project) {
    const modal = document.getElementById("project-modal");
    const body = document.getElementById("project-modal-body");
    if (!modal || !body) return;

    const actionHtml = project.linkUrl
      ? `<a class="btn btn-primary" href="${escapeHtml(
          project.linkUrl
        )}" target="_blank" rel="noreferrer noopener">${escapeHtml(
          project.linkLabel
        )} ↗</a>`
      : `<span class="project-placeholder-note" style="color: var(--accent);">Editable project link placeholder — set <code>linkUrl</code> in <code>data.js</code></span>`;

    body.innerHTML = `
      <p class="section-index">${escapeHtml(project.badge)}</p>
      <h3 id="project-modal-title" class="modal-heading">${escapeHtml(project.title)}</h3>
      <div class="pm-meta">
        ${project.tags
          .map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`)
          .join("")}
      </div>
      <div class="pm-hero">
        <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" />
      </div>
      <div class="pm-body">
        ${project.fullDescription.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
      <div class="pm-highlights">
        <h4>Key Details</h4>
        <ul>
          ${project.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
      <div class="modal-footer-actions">
        ${actionHtml}
        <button class="btn btn-outline" type="button" data-modal-done>Close</button>
      </div>
    `;

    body.querySelector("[data-modal-done]").addEventListener("click", () => closeModal(modal));
    openModal(modal);
  }

  function openCertModal(index) {
    const cred = state.filteredCreds[index];
    const modal = document.getElementById("cert-modal");
    const body = document.getElementById("cert-modal-body");
    if (!cred || !modal || !body) return;

    state.activeCertIndex = index;
    const typeLabel =
      cred.type === "certification" ? "Certification" : "Participation & Training";

    const idRow = cred.credentialId
      ? `<div><dt>Printed ID / Code</dt><dd>${escapeHtml(cred.credentialId)}</dd></div>`
      : "";

    const verifyBtn = cred.verifyUrl
      ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(
          cred.verifyUrl
        )}" target="_blank" rel="noreferrer noopener">Verify Credential ↗</a>`
      : "";

    const fileLabel = cred.file.toLowerCase().endsWith(".pdf")
      ? "Open Original PDF ↗"
      : "Open Full Image ↗";

    body.innerHTML = `
      <div class="cm-layout">
        <div class="cm-preview">
          <img src="${escapeHtml(cred.preview)}" alt="${escapeHtml(
            cred.title
          )} certificate from ${escapeHtml(cred.provider)}" />
        </div>
        <div class="cm-details">
          <p class="section-index">${typeLabel}</p>
          <h3 id="cert-modal-title">${escapeHtml(cred.title)}</h3>
          <dl class="cm-list">
            <div>
              <dt>Provider / Organizer</dt>
              <dd>${escapeHtml(cred.provider)}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>${escapeHtml(cred.date)}</dd>
            </div>
            ${idRow}
            <div>
              <dt>Details</dt>
              <dd>${escapeHtml(cred.details || "Supplied certificate file.")}</dd>
            </div>
          </dl>
          <div class="modal-footer-actions">
            <a class="btn btn-primary btn-sm" href="${escapeHtml(
              cred.file
            )}" target="_blank" rel="noreferrer noopener">${fileLabel}</a>
            ${verifyBtn}
          </div>
          <div class="cm-nav">
            <button class="btn btn-outline btn-sm" type="button" data-cert-prev>← Prev</button>
            <span class="tab-count">${index + 1} / ${state.filteredCreds.length}</span>
            <button class="btn btn-outline btn-sm" type="button" data-cert-next>Next →</button>
          </div>
        </div>
      </div>
    `;

    body.querySelector("[data-cert-prev]").addEventListener("click", () => {
      openCertModal(
        (index - 1 + state.filteredCreds.length) % state.filteredCreds.length
      );
    });
    body.querySelector("[data-cert-next]").addEventListener("click", () => {
      openCertModal((index + 1) % state.filteredCreds.length);
    });

    if (modal.hidden) {
      openModal(modal);
    }
  }

  /* -------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------- */
  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------
     Init
     ------------------------------------------------------- */
  renderSnapshotCounts();
  renderProjects();
  renderSkills();
  renderContacts();
  populateProviderFilter();
  renderCredentials();
  bindCertControls();
  setupReveal();
})();
