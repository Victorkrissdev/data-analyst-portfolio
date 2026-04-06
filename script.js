// script.js

// ---------------------------
// Utilities
// ---------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

// ---------------------------
// Reveal on scroll + Active nav
// ---------------------------
(function initRevealAndNav() {
  const revealEls = $$(".reveal");
  const sections = $$("main .section[id]");
  const navLinks = $$('.mini-nav__link[href^="#"]');

  // Reveal observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // Active section observer for mini nav
  if (sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        // Find the most visible intersecting section
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];

        if (!visible) return;

        const id = visible.target.id;
        navLinks.forEach((a) => {
          const isCurrent = a.getAttribute("href") === `#${id}`;
          a.setAttribute("aria-current", isCurrent ? "true" : "false");
        });
      },
      { threshold: [0.2, 0.35, 0.5], rootMargin: "-10% 0px -60% 0px" }
    );

    sections.forEach((s) => sectionObserver.observe(s));
  }

  // Improve keyboard focus when clicking mini-nav
  navLinks.forEach((a) => {
    a.addEventListener("click", () => {
      // Let the browser scroll first, then focus the section heading for SR users.
      const targetId = a.getAttribute("href");
      const target = targetId ? $(targetId) : null;
      if (!target) return;

      window.setTimeout(() => {
        const h2 = target.querySelector("h2");
        if (h2) h2.setAttribute("tabindex", "-1");
        (h2 || target).focus({ preventScroll: true });
      }, 200);
    });
  });
})();

// ---------------------------
// Copy email button
// ---------------------------
(async function initCopyEmail() {
  const btn = $("#copyEmailBtn");
  const hint = $("#copyEmailHint");
  if (!btn) return;

  const email = btn.getAttribute("data-copy") || "";
  btn.addEventListener("click", async () => {
    if (!email) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for non-secure contexts (like file://)
        const tmp = document.createElement("input");
        tmp.value = email;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "absolute";
        tmp.style.left = "-9999px";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }

      if (hint) hint.textContent = "Copied!";
      showToast("Email copied to clipboard.");
      window.setTimeout(() => {
        if (hint) hint.textContent = "";
      }, 1500);
    } catch (err) {
      if (hint) hint.textContent = "Couldn’t copy. Please copy manually.";
      showToast("Copy failed — please copy manually.");
    }
  });
})();

// ---------------------------
// Contact form validation (client-side only)
// ---------------------------
(function initForm() {
  const form = $("#contactForm");
  if (!form) return;

  const nameInput = $("#fullName");
  const emailInput = $("#email");
  const msgInput = $("#message");

  const errName = $("#errName");
  const errEmail = $("#errEmail");
  const errMsg = $("#errMessage");
  const formHint = $("#formHint");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, errEl, message) {
    if (!input || !errEl) return;
    const isTextarea = input.tagName.toLowerCase() === "textarea";
    input.classList.toggle(isTextarea ? "textarea--invalid" : "input--invalid", Boolean(message));
    errEl.textContent = message || "";
  }

  function validate() {
    let ok = true;

    const nameVal = (nameInput?.value || "").trim();
    const emailVal = (emailInput?.value || "").trim();
    const msgVal = (msgInput?.value || "").trim();

    // Name
    if (nameVal.length < 2) {
      setError(nameInput, errName, "Please enter your name (at least 2 characters).");
      ok = false;
    } else {
      setError(nameInput, errName, "");
    }

    // Email
    if (!emailVal) {
      setError(emailInput, errEmail, "Please enter your email.");
      ok = false;
    } else if (!emailRegex.test(emailVal)) {
      setError(emailInput, errEmail, "Please enter a valid email address.");
      ok = false;
    } else {
      setError(emailInput, errEmail, "");
    }

    // Message
    if (msgVal.length < 10) {
      setError(msgInput, errMsg, "Please write a message (at least 10 characters).");
      ok = false;
    } else {
      setError(msgInput, errMsg, "");
    }

    return ok;
  }

  // Validate on blur for better UX
  [nameInput, emailInput, msgInput].forEach((el) => {
    if (!el) return;
    el.addEventListener("blur", validate);
    el.addEventListener("input", () => {
      // Clear form hint while typing
      if (formHint) formHint.textContent = "";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = validate();

    if (!ok) {
      showToast("Please fix the highlighted fields.");
      // Focus first invalid field
      const firstInvalid = $(".input--invalid, .textarea--invalid", form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Non-functional submit (no backend) — success feedback only
    if (formHint) {
      formHint.textContent = "Thanks! Your message is ready to send — connect a backend later if needed.";
    }
    showToast("Message validated (demo).");

    // Optional: reset after success
    form.reset();
  });

  form.addEventListener("reset", () => {
    setError(nameInput, errName, "");
    setError(emailInput, errEmail, "");
    setError(msgInput, errMsg, "");
    if (formHint) formHint.textContent = "";
  });
})();

// ---------------------------
// Footer year
// ---------------------------
(function setYear() {
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
