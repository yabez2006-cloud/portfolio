/**
 * Yabez G – Personal Portfolio & Resume Interactive Script
 *
 * Includes:
 * 1. EmailJS Contact Form delivery to yabez2006@gmail.com
 * 2. Dark / Light mode toggle with localStorage persistence
 * 3. Responsive mobile navigation & active section highlighting
 * 4. Scroll reveal animations & Back-to-Top button
 * 5. Admin Login authentication, inline editing & live URL management
 * 6. Download Resume as PDF (via browser print dialog)
 */

(function () {
  "use strict";

  /* ========================================================================
     EMAILJS CONFIGURATION
     Replace these placeholder values with your credentials from emailjs.com.
     See README.md for step-by-step instructions to connect your Gmail.
     Note: Public Key is intended for client-side use; never put passwords
     or private API keys in frontend code.
     ======================================================================== */
  const EMAILJS_CONFIG = {
    serviceId: "YOUR_EMAILJS_SERVICE_ID",
    templateId: "YOUR_EMAILJS_TEMPLATE_ID",
    publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
    recipientEmail: "yabez2006@gmail.com"
  };

  const THEME_STORAGE_KEY = "yabez_portfolio_theme";
  const EDITS_STORAGE_KEY = "yabez_portfolio_edits_v1";
  const LINKS_STORAGE_KEY = "yabez_portfolio_links_v1";
  const ADMIN_PASS_HASH_KEY = "yabez_admin_pass_hash_v1";
  const ADMIN_SESSION_KEY = "yabez_admin_session_v1";

  const ADMIN_USERNAME = "admin";
  // SHA-256 hex digest of starter passcode ("yabez2026")
  const DEFAULT_PASSCODE_HASH = "a3596667e9514554a6d217569599562192455ad14f62f52688cfad70dda96b54";

  // DOM References
  const htmlRoot = document.documentElement;
  const themeButtons = [
    document.getElementById("themeToggleBtn"),
    document.getElementById("themeToggleBtnMobile")
  ].filter(Boolean);

  const navToggleBtn = document.getElementById("navToggleBtn");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link-item"));
  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  const downloadResumeBtn = document.getElementById("downloadResumeBtn");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const portfolioToast = document.getElementById("portfolioToast");

  // Admin & Editable DOM References
  const openAdminLoginBtn = document.getElementById("openAdminLoginBtn");
  const adminTriggerLabel = document.getElementById("adminTriggerLabel");
  const adminBar = document.getElementById("adminBar");
  const adminSavedStatus = document.getElementById("adminSavedStatus");
  const toggleEditModeBtn = document.getElementById("toggleEditModeBtn");
  const openAdminLinksBtn = document.getElementById("openAdminLinksBtn");
  const resetEditsBtn = document.getElementById("resetEditsBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");

  const adminLoginModal = document.getElementById("adminLoginModal");
  const closeAdminLoginBtn = document.getElementById("closeAdminLoginBtn");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminUsernameInput = document.getElementById("adminUsername");
  const adminPasscodeInput = document.getElementById("adminPasscode");
  const togglePasscodeVisibility = document.getElementById("togglePasscodeVisibility");
  const adminLoginError = document.getElementById("adminLoginError");

  const adminLinksModal = document.getElementById("adminLinksModal");
  const closeAdminLinksBtn = document.getElementById("closeAdminLinksBtn");
  const cancelAdminLinksBtn = document.getElementById("cancelAdminLinksBtn");
  const adminLinksForm = document.getElementById("adminLinksForm");

  const editableFields = Array.from(document.querySelectorAll("[data-editable]"));
  const managedLinks = Array.from(document.querySelectorAll("[data-link-key]"));

  const contactForm = document.getElementById("contactForm");
  const sendMessageBtn = document.getElementById("sendMessageBtn");
  const formStatus = document.getElementById("formStatus");

  let toastTimer = null;
  let isSubmitting = false;

  const linkInputMap = {
    githubUrl: "inputGithubUrl",
    linkedinUrl: "inputLinkedinUrl",
    proj1Github: "inputProj1Github",
    proj1Demo: "inputProj1Demo",
    proj2Github: "inputProj2Github",
    proj2Demo: "inputProj2Demo",
    proj3Github: "inputProj3Github",
    proj3Demo: "inputProj3Demo"
  };

  /* ========================================================================
     Toast Helper
     ======================================================================== */
  function showToast(message) {
    if (!portfolioToast) return;
    portfolioToast.textContent = message;
    portfolioToast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      portfolioToast.classList.remove("visible");
    }, 2800);
  }

  /* ========================================================================
     1. Dark / Light Theme Toggle
     ======================================================================== */
  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    htmlRoot.setAttribute("data-theme", resolved);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // Ignore storage failures
    }
  }

  (function initTheme() {
    let savedTheme = "dark";
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
    } catch {
      savedTheme = "dark";
    }
    applyTheme(savedTheme);
  })();

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = htmlRoot.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });

  /* ========================================================================
     2. Mobile Navigation & Active Section Highlighting
     ======================================================================== */
  function closeMobileNav() {
    if (!navMenu || !navToggleBtn) return;
    navMenu.classList.remove("open");
    navToggleBtn.setAttribute("aria-expanded", "false");
  }

  if (navToggleBtn && navMenu) {
    navToggleBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileNav();
      });
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ========================================================================
     3. Scroll Reveal Animations
     ======================================================================== */
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ========================================================================
     4. Back-to-Top Button
     ======================================================================== */
  function updateBackToTop() {
    if (!backToTopBtn) return;
    backToTopBtn.classList.toggle("visible", window.scrollY > 320);
  }

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     5. Portfolio Live Data Persistence (Text + URLs)
     ======================================================================== */
  const defaultTexts = new Map();
  editableFields.forEach((el) => {
    defaultTexts.set(el.dataset.editable, el.textContent.trim());
  });

  const defaultLinkHrefs = new Map();
  managedLinks.forEach((el) => {
    defaultLinkHrefs.set(el, el.getAttribute("href") || "#");
  });

  function loadJsonStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) || {} : {};
    } catch {
      return {};
    }
  }

  function saveJsonStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Ignore storage failures
    }
  }

  function updateResetVisibility() {
    if (!resetEditsBtn) return;
    const savedEdits = loadJsonStorage(EDITS_STORAGE_KEY);
    const savedLinks = loadJsonStorage(LINKS_STORAGE_KEY);
    const hasChanges = Object.keys(savedEdits).length > 0 || Object.keys(savedLinks).length > 0;
    resetEditsBtn.classList.toggle("d-none", !hasChanges);
  }

  function applySavedEdits() {
    const saved = loadJsonStorage(EDITS_STORAGE_KEY);
    editableFields.forEach((el) => {
      const key = el.dataset.editable;
      if (Object.prototype.hasOwnProperty.call(saved, key) && saved[key] !== "") {
        el.textContent = saved[key];
      }
    });
    updateResetVisibility();
  }

  function applySavedLinks() {
    const savedLinks = loadJsonStorage(LINKS_STORAGE_KEY);
    managedLinks.forEach((el) => {
      const key = el.dataset.linkKey;
      const customUrl = savedLinks[key];
      if (customUrl && /^https?:\/\//i.test(customUrl)) {
        el.setAttribute("href", customUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        el.removeAttribute("data-placeholder-link");
      } else {
        el.setAttribute("href", defaultLinkHrefs.get(el) || "#");
        el.removeAttribute("target");
        el.removeAttribute("rel");
        el.setAttribute("data-placeholder-link", "true");
      }
    });
    updateResetVisibility();
  }

  /* ========================================================================
     6. Admin Authentication, Inline Edit & Links Modal
     ======================================================================== */
  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const data = new TextEncoder().encode(text);
      const hashBuf = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Lightweight fallback only when SubtleCrypto is unavailable
    let h = 0;
    for (let i = 0; i < text.length; i += 1) {
      h = (h * 31 + text.charCodeAt(i)) >>> 0;
    }
    return `fallback_${h.toString(16)}`;
  }

  function getStoredPassHash() {
    try {
      return localStorage.getItem(ADMIN_PASS_HASH_KEY) || DEFAULT_PASSCODE_HASH;
    } catch {
      return DEFAULT_PASSCODE_HASH;
    }
  }

  function isAdminLoggedIn() {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === "active";
    } catch {
      return false;
    }
  }

  function setInlineEditMode(enabled) {
    const allowed = enabled && isAdminLoggedIn();
    document.body.classList.toggle("portfolio-edit-active", allowed);

    if (toggleEditModeBtn) {
      toggleEditModeBtn.setAttribute("aria-pressed", String(allowed));
      toggleEditModeBtn.textContent = allowed ? "Inline Edit: ON" : "Inline Edit: OFF";
      toggleEditModeBtn.classList.toggle("is-active", allowed);
    }

    editableFields.forEach((el) => {
      el.setAttribute("contenteditable", allowed ? "true" : "false");
    });

    if (adminSavedStatus) {
      adminSavedStatus.textContent = allowed
        ? "Click any text on the page to edit live"
        : "All changes display live";
    }
  }

  function syncAdminUI() {
    const loggedIn = isAdminLoggedIn();
    if (adminBar) adminBar.classList.toggle("d-none", !loggedIn);
    if (adminTriggerLabel) {
      adminTriggerLabel.textContent = loggedIn ? "Admin Active" : "Admin Login";
    }
    if (!loggedIn) {
      setInlineEditMode(false);
    }
    updateResetVisibility();
  }

  function openModal(modal) {
    if (!modal) return;
    modal.classList.remove("d-none");
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.add("d-none");
  }

  function populateLinksForm() {
    const savedLinks = loadJsonStorage(LINKS_STORAGE_KEY);
    Object.entries(linkInputMap).forEach(([linkKey, inputId]) => {
      const input = document.getElementById(inputId);
      if (input) input.value = savedLinks[linkKey] || "";
    });
    const passInput = document.getElementById("inputNewPasscode");
    if (passInput) passInput.value = "";
  }

  // Open Admin Login or focus Admin Bar if already signed in
  if (openAdminLoginBtn) {
    openAdminLoginBtn.addEventListener("click", () => {
      if (isAdminLoggedIn()) {
        populateLinksForm();
        openModal(adminLinksModal);
        return;
      }
      if (adminLoginError) adminLoginError.classList.add("d-none");
      if (adminLoginForm) adminLoginForm.reset();
      openModal(adminLoginModal);
      if (adminUsernameInput) adminUsernameInput.focus();
    });
  }

  if (closeAdminLoginBtn) {
    closeAdminLoginBtn.addEventListener("click", () => closeModal(adminLoginModal));
  }

  if (adminLoginModal) {
    adminLoginModal.addEventListener("click", (event) => {
      if (event.target === adminLoginModal) closeModal(adminLoginModal);
    });
  }

  if (togglePasscodeVisibility && adminPasscodeInput) {
    togglePasscodeVisibility.addEventListener("click", () => {
      const hidden = adminPasscodeInput.type === "password";
      adminPasscodeInput.type = hidden ? "text" : "password";
      togglePasscodeVisibility.textContent = hidden ? "Hide" : "Show";
    });
  }

  if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const username = adminUsernameInput ? adminUsernameInput.value.trim().toLowerCase() : "";
      const passcode = adminPasscodeInput ? adminPasscodeInput.value : "";

      if (!username || !passcode) {
        if (adminLoginError) {
          adminLoginError.textContent = "Please enter both username and passcode.";
          adminLoginError.classList.remove("d-none");
        }
        return;
      }

      const enteredHash = await sha256Hex(passcode);
      const expectedHash = getStoredPassHash();

      if (username === ADMIN_USERNAME && enteredHash === expectedHash) {
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, "active");
        } catch {
          // Ignore storage failures
        }
        closeModal(adminLoginModal);
        syncAdminUI();
        setInlineEditMode(true);
        showToast("Admin signed in. Edit any detail or click Edit URLs & Passcode.");
      } else if (adminLoginError) {
        adminLoginError.textContent = "Invalid username or passcode.";
        adminLoginError.classList.remove("d-none");
      }
    });
  }

  if (toggleEditModeBtn) {
    toggleEditModeBtn.addEventListener("click", () => {
      const currentlyOn = document.body.classList.contains("portfolio-edit-active");
      setInlineEditMode(!currentlyOn);
    });
  }

  if (openAdminLinksBtn) {
    openAdminLinksBtn.addEventListener("click", () => {
      populateLinksForm();
      openModal(adminLinksModal);
    });
  }

  [closeAdminLinksBtn, cancelAdminLinksBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => closeModal(adminLinksModal));
  });

  if (adminLinksModal) {
    adminLinksModal.addEventListener("click", (event) => {
      if (event.target === adminLinksModal) closeModal(adminLinksModal);
    });
  }

  if (adminLinksForm) {
    adminLinksForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!isAdminLoggedIn()) return;

      const updatedLinks = {};
      Object.entries(linkInputMap).forEach(([linkKey, inputId]) => {
        const input = document.getElementById(inputId);
        const val = input ? input.value.trim() : "";
        if (val) updatedLinks[linkKey] = val;
      });

      saveJsonStorage(LINKS_STORAGE_KEY, updatedLinks);
      applySavedLinks();

      const newPassInput = document.getElementById("inputNewPasscode");
      const newPass = newPassInput ? newPassInput.value.trim() : "";
      if (newPass.length >= 6) {
        const newHash = await sha256Hex(newPass);
        try {
          localStorage.setItem(ADMIN_PASS_HASH_KEY, newHash);
        } catch {
          // Ignore storage failures
        }
      }

      closeModal(adminLinksModal);
      if (adminSavedStatus) adminSavedStatus.textContent = "Links saved & displayed live";
      showToast("URLs updated and displayed on your portfolio.");
    });
  }

  // Persist inline edits live as Admin types
  editableFields.forEach((el) => {
    el.addEventListener("input", () => {
      if (!isAdminLoggedIn()) return;
      const saved = loadJsonStorage(EDITS_STORAGE_KEY);
      const key = el.dataset.editable;
      const val = el.textContent.trim();

      if (val === defaultTexts.get(key)) {
        delete saved[key];
      } else {
        saved[key] = el.textContent;
      }

      saveJsonStorage(EDITS_STORAGE_KEY, saved);
      updateResetVisibility();
      if (adminSavedStatus) adminSavedStatus.textContent = "Changes saved & displayed live";
    });

    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !el.dataset.editable.startsWith("ach-")) {
        event.preventDefault();
        el.blur();
      }
    });
  });

  if (resetEditsBtn) {
    resetEditsBtn.addEventListener("click", () => {
      if (!isAdminLoggedIn()) return;
      try {
        localStorage.removeItem(EDITS_STORAGE_KEY);
        localStorage.removeItem(LINKS_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      editableFields.forEach((el) => {
        el.textContent = defaultTexts.get(el.dataset.editable) || "";
      });
      applySavedLinks();
      updateResetVisibility();
      if (adminSavedStatus) adminSavedStatus.textContent = "Restored default portfolio content";
      showToast("Restored default portfolio details.");
    });
  }

  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", () => {
      try {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
      } catch {
        // Ignore storage failures
      }
      syncAdminUI();
      showToast("Logged out of Admin mode. Saved edits remain visible on the page.");
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal(adminLoginModal);
      closeModal(adminLinksModal);
    }
  });

  // Apply persisted edits & links on every page load so visitors see updated details
  applySavedEdits();
  applySavedLinks();
  syncAdminUI();

  /* ========================================================================
     7. Placeholder Link Guard (Prevents Fake Navigation)
     ======================================================================== */
  document.addEventListener("click", (event) => {
    const link = event.target.closest('[data-placeholder-link="true"]');
    if (!link) return;
    event.preventDefault();
    const label = link.dataset.placeholderLabel || "link";
    showToast(`Placeholder ${label} — sign in via Admin Login (footer) to set a live URL.`);
  });

  /* ========================================================================
     8. Download Resume as PDF
     ======================================================================== */
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      closeMobileNav();
      setInlineEditMode(false);
      revealItems.forEach((el) => el.classList.add("is-visible"));
      window.print();
    });
  }

  /* ========================================================================
     9. EmailJS Contact Form Validation & Submission
     ======================================================================== */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  function isEmailJSConfigured() {
    return (
      EMAILJS_CONFIG.serviceId &&
      EMAILJS_CONFIG.templateId &&
      EMAILJS_CONFIG.publicKey &&
      !EMAILJS_CONFIG.serviceId.startsWith("YOUR_") &&
      !EMAILJS_CONFIG.templateId.startsWith("YOUR_") &&
      !EMAILJS_CONFIG.publicKey.startsWith("YOUR_")
    );
  }

  function setFormLoading(loading) {
    isSubmitting = loading;
    if (!sendMessageBtn) return;
    sendMessageBtn.disabled = loading;
    const label = sendMessageBtn.querySelector(".btn-label");
    const spinner = sendMessageBtn.querySelector(".btn-spinner");
    if (label) label.textContent = loading ? "SENDING..." : "SEND MESSAGE";
    if (spinner) spinner.classList.toggle("d-none", !loading);
  }

  function showFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.className = `form-status mt-3 ${type}`;
    formStatus.textContent = message;
  }

  if (contactForm) {
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("emailAddress");
    const subjectInput = document.getElementById("messageSubject");
    const messageInput = document.getElementById("messageBody");
    const honeypotInput = document.getElementById("companyWebsite");

    if (emailInput) {
      emailInput.addEventListener("input", () => {
        const val = emailInput.value.trim();
        if (val && !isValidEmail(val)) {
          emailInput.setCustomValidity("Please enter a valid email address.");
        } else {
          emailInput.setCustomValidity("");
        }
      });
    }

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      // Honeypot spam check: silently ignore automated bot submissions
      if (honeypotInput && honeypotInput.value.trim() !== "") {
        contactForm.reset();
        return;
      }

      const fromName = nameInput ? nameInput.value.trim() : "";
      const fromEmail = emailInput ? emailInput.value.trim() : "";
      const subject = subjectInput ? subjectInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (emailInput) {
        emailInput.setCustomValidity(isValidEmail(fromEmail) ? "" : "Invalid email address");
      }

      contactForm.classList.add("was-validated");

      if (!contactForm.checkValidity() || !fromName || !isValidEmail(fromEmail) || !subject || message.length < 10) {
        showFormStatus("error", "Please complete all required fields with a valid email address and message.");
        return;
      }

      if (!isEmailJSConfigured()) {
        showFormStatus(
          "info",
          "EmailJS is not configured yet. Add your EmailJS Service ID, Template ID, and Public Key in script.js (see README.md), or email yabez2006@gmail.com directly."
        );
        return;
      }

      if (typeof window.emailjs === "undefined") {
        showFormStatus(
          "error",
          "EmailJS SDK could not be loaded. Please check your internet connection or email yabez2006@gmail.com directly."
        );
        return;
      }

      setFormLoading(true);
      if (formStatus) formStatus.className = "form-status d-none mt-3";

      try {
        window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });

        const templateParams = {
          from_name: fromName,
          from_email: fromEmail,
          subject: subject,
          message: message,
          submitted_at: new Date().toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
          }),
          to_email: EMAILJS_CONFIG.recipientEmail
        };

        await window.emailjs.send(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.templateId,
          templateParams
        );

        showFormStatus(
          "success",
          "Thank you! Your message has been sent successfully. I'll get back to you soon."
        );
        contactForm.reset();
        contactForm.classList.remove("was-validated");
      } catch (err) {
        console.error("EmailJS delivery failed:", err);
        showFormStatus(
          "error",
          "Unable to send message right now. Please verify your EmailJS settings or write directly to yabez2006@gmail.com."
        );
      } finally {
        setFormLoading(false);
      }
    });
  }
})();
