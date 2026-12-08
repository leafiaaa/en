(function () {
  // ── 1. Fetch and inject navbar ──────────────────────────────
  const placeholder = document.getElementById("navbar-placeholder");
  if (!placeholder) return;
  fetch("components/navbar.html", { cache: "no-store" })
    .then((res) => res.text())
    .then((html) => {
      // Strip live-server's injected reload script from fetched partials
      html = html.replace(
        /<!-- Code injected by live-server -->[\s\S]*?<\/script>/g,
        "",
      );
      placeholder.innerHTML = html;
      initNavbar();
    })
    .catch((err) => console.error("Navbar load failed:", err));

  // ── 1b. Fetch and inject footer ────────────────────────────
  const footerPlaceholder = document.getElementById("footer-placeholder");
  if (footerPlaceholder) {
    fetch("components/footer.html")
      .then((res) => res.text())
      .then((html) => {
        footerPlaceholder.innerHTML = html;
      })
      .catch((err) => console.error("Footer load failed:", err));
  }

  // ── 2. Init all interactions (same behaviour as the new site's nav) ──
  function initNavbar() {
    initScrolled();
    initMobileMenu();
    initDropdowns();
    initSkillsMenu();
    markCurrentPage();
  }

  // Header gets a white background + shadow once the page scrolls
  function initScrolled() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu (hamburger)
  function initMobileMenu() {
    const toggle = document.querySelector(".nav__toggle");
    const menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
    });
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a[href]")) {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      }
    });
  }

  // Dropdowns (Skills, language)
  function initDropdowns() {
    const dropdowns = Array.from(document.querySelectorAll(".site-header .dropdown"));
    const setDropdown = (dd, open) => {
      const btn = dd.querySelector(".dropdown__btn");
      const list = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(open));
      list.hidden = !open;
    };
    dropdowns.forEach((dd) => {
      const btn = dd.querySelector(".dropdown__btn");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = btn.getAttribute("aria-expanded") !== "true";
        dropdowns.forEach((other) => { if (other !== dd) setDropdown(other, false); });
        setDropdown(dd, open);
      });
    });
    document.addEventListener("click", (e) => {
      dropdowns.forEach((dd) => { if (!dd.contains(e.target)) setDropdown(dd, false); });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      dropdowns.forEach((dd) => {
        const btn = dd.querySelector(".dropdown__btn");
        if (btn.getAttribute("aria-expanded") === "true") { setDropdown(dd, false); btn.focus(); }
      });
    });
  }

  // Skills menu: opens on hover (CSS); click / tap / Esc handled here
  function initSkillsMenu() {
    const item = document.querySelector(".site-header .skills-menu");
    if (!item) return;
    const btn = item.querySelector(".dropdown__btn");
    const set = (open) => {
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      set(!item.classList.contains("is-open"));
    });
    document.addEventListener("click", (e) => { if (!item.contains(e.target)) set(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (item.classList.contains("is-open") || item.contains(document.activeElement)) {
        set(false);
        if (item.contains(document.activeElement)) document.activeElement.blur();
      }
    });
  }

  // Current page: link turns blue (About Us, Articles, Skills + the skill in the menu)
  function markCurrentPage() {
    const here = window.location.pathname;
    document.querySelectorAll(".site-header a.nav__link, .site-header a.skills-menu__link").forEach((link) => {
      if (here.indexOf(link.pathname) === 0) {
        link.setAttribute("aria-current", "page");
        const item = link.closest(".nav__item");
        if (item) item.classList.add("is-current");
      }
    });
  }
})();
function toggleSubMenu(button) {
  if (!button) return;

  // 1. Find the parent <li> that wraps this entire drawer item
  const parentContainer = button.closest("li");
  console.log(parentContainer?.outerHTML);
  if (!parentContainer) return; // Safety check

  // 2. Find the submenu inside that specific parent container
  const targetMenu = parentContainer.querySelector(".drawer__submenu");

  // 3. Toggle the grid animation classes
  if (targetMenu) {
    targetMenu.classList.toggle("show");
  } else {
    console.error(
      "Still can't find the menu! Check that the ul has the class 'drawer__submenu'",
    );
  }

  // 4. Toggle the arrow rotation
  button.classList.toggle("rotate");
}

// ── 1c. Fetch and inject CTA ───────────────────────────────
const ctaPlaceholder = document.getElementById("cta-placeholder");
if (ctaPlaceholder) {
  fetch("components/cta.html")
    .then((res) => res.text())
    .then((html) => {
      ctaPlaceholder.innerHTML = html;
    })
    .catch((err) => console.error("CTA load failed:", err));
}
document.querySelectorAll('.toc a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    const navbarEl = document.querySelector(
      "#navbar-placeholder",
    ).firstElementChild;
    const offset = navbarEl ? navbarEl.offsetHeight : 0;
    const y = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  });
});
