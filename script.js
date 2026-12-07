(() => {
  "use strict";

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("visible");
    }, 2600);
  }

  function initTheme() {
    const root = document.documentElement;
    const toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    const saved = window.localStorage.getItem("portfolio-theme");
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const initialTheme = saved || (prefersLight ? "light" : "dark");

    const applyTheme = (theme) => {
      root.setAttribute("data-theme", theme);
      toggle.setAttribute("aria-pressed", String(theme === "light"));
    };

    applyTheme(initialTheme);

    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      window.localStorage.setItem("portfolio-theme", next);
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;

    const setOpen = (isOpen) => {
      nav.hidden = !isOpen;
      toggle.setAttribute("aria-expanded", String(isOpen));
    };

    toggle.addEventListener("click", () => {
      setOpen(nav.hidden);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !nav.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initScrollRevealAndNav() {
    const revealEls = document.querySelectorAll(".reveal");
    const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    if ("IntersectionObserver" in window) {
      document.documentElement.classList.add("js-enabled");
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );

      revealEls.forEach((el) => revealObserver.observe(el));

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );

      sections.forEach((section) => sectionObserver.observe(section));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  function initContactAndCopy() {
    const copyBtn = document.getElementById("copy-email-btn");
    const emailEl = document.getElementById("email-text");
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");

    if (copyBtn && emailEl) {
      copyBtn.addEventListener("click", async () => {
        const email = emailEl.textContent?.trim() || "";
        if (!email) return;
        try {
          await navigator.clipboard.writeText(email);
          showToast("Email copied to clipboard");
        } catch {
          showToast(`Email: ${email}`);
        }
      });
    }

    if (form && feedback) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const name = String(data.get("name") || "").trim();
        const email = String(data.get("email") || "").trim();
        const message = String(data.get("message") || "").trim();

        if (!name || !email || !message || !email.includes("@")) {
          feedback.textContent = "Please enter your name, a valid email address, and a message.";
          feedback.classList.add("error");
          return;
        }

        feedback.classList.remove("error");
        feedback.textContent = `Thanks, ${name}! Your message has been received.`;
        form.reset();
        showToast("Message sent");
      });
    }
  }

  function initFooterYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
    initScrollRevealAndNav();
    initContactAndCopy();
    initFooterYear();
  });
})();
