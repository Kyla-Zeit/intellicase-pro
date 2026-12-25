window.addEventListener("DOMContentLoaded", () => {
  const flash = document.getElementById("flashMessage");
  if (flash) {
    // Long enough to read; then fade and remove from the accessibility tree.
    setTimeout(() => {
      flash.classList.add("hide");
      setTimeout(() => flash.remove(), 600);
    }, 6000);
  }

  // Case/evidence/expenses pickers: changing the selection loads it immediately.
  // The submit button remains for no-JS use.
  document.querySelectorAll("select[data-autosubmit]").forEach((select) => {
    select.addEventListener("change", () => select.form?.requestSubmit());
  });

  // Anchor buttons that should also move focus (e.g. "New Evidence" -> Title).
  document.querySelectorAll("[data-focus-target]").forEach((link) => {
    link.addEventListener("click", () => {
      const target = document.getElementById(link.dataset.focusTarget);
      if (target) {
        // Let the anchor jump first, then focus without a second scroll jump.
        setTimeout(() => target.focus({ preventScroll: true }), 50);
      }
    });
  });

  // Clickable table rows: the case number is a real link; row click is an enhancement.
  document.querySelectorAll("tr.clickable-row[data-href]").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.closest("a, button, input, select, textarea, label")) return;
      window.location.href = row.dataset.href;
    });
  });

  const body = document.body;
  const navToggle = document.getElementById("mobileNavToggle");
  const sidebar = document.getElementById("appSidebar");
  const backdrop = document.getElementById("mobileNavBackdrop");

  const closeMobileNav = (returnFocus = false) => {
    const wasOpen = body.classList.contains("nav-open");
    body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
      if (returnFocus && wasOpen) navToggle.focus();
    }
  };

  if (navToggle && sidebar && backdrop) {
    navToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      if (isOpen) {
        sidebar.querySelector("a")?.focus();
      }
    });

    backdrop.addEventListener("click", () => closeMobileNav(true));

    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMobileNav(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        closeMobileNav(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        closeMobileNav(true);
      }
    });
  }
});
