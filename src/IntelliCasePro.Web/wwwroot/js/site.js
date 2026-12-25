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

  // Mobile table cards: copy each column header onto its cells so the
  // stacked-card layout can label every value. Colspan rows (empty states)
  // span the card and get no label.
  document.querySelectorAll("table.data-table").forEach((table) => {
    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      th.textContent.trim()
    );
    table.querySelectorAll("tbody tr").forEach((row) => {
      Array.from(row.children).forEach((cell, index) => {
        if (cell.colSpan > 1) {
          cell.classList.add("card-span");
        } else if (headers[index]) {
          cell.dataset.label = headers[index];
          // Wrap the value so a cell holding text + badge + sub-line lays
          // out as one unit beside its label instead of three flex items.
          if (index > 0 && cell.childNodes.length > 1) {
            const wrap = document.createElement("span");
            wrap.className = "cell-value";
            while (cell.firstChild) wrap.appendChild(cell.firstChild);
            cell.appendChild(wrap);
          }
        }
      });
    });
  });

  // Global search shortcut: Ctrl/Cmd+K anywhere, "/" when not typing.
  const searchInput = document.getElementById("globalSearchInput");
  if (searchInput) {
    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
      } else if (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Quick Add menu: toggle, Escape, click-outside, and arrow-key movement.
  const quickAddToggle = document.getElementById("quickAddToggle");
  const quickAddMenu = document.getElementById("quickAddMenu");
  if (quickAddToggle && quickAddMenu) {
    const items = Array.from(quickAddMenu.querySelectorAll('[role="menuitem"]'));
    const setOpen = (open, focusFirst = false) => {
      quickAddMenu.hidden = !open;
      quickAddToggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && focusFirst) items[0]?.focus();
    };
    const isOpen = () => !quickAddMenu.hidden;

    quickAddToggle.addEventListener("click", () => setOpen(!isOpen()));
    quickAddToggle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true, true);
      }
    });
    quickAddMenu.addEventListener("keydown", (event) => {
      const index = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        quickAddToggle.focus();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setOpen(false);
      }
    });
    items.forEach((item) => item.addEventListener("click", () => setOpen(false)));
    document.addEventListener("click", (event) => {
      if (isOpen() && !event.target.closest(".quick-add")) setOpen(false);
    });
  }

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
    const focusableInSidebar = () =>
      Array.from(
        sidebar.querySelectorAll(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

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
      if (!body.classList.contains("nav-open")) return;
      if (event.key === "Escape") {
        closeMobileNav(true);
        return;
      }
      // Focus trap: while the drawer is open, Tab cycles inside it.
      if (event.key === "Tab") {
        const focusable = focusableInSidebar();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (!sidebar.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
});
