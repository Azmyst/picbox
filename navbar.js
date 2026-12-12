const nav = document.querySelector(".nav");
const links = nav ? [...nav.querySelectorAll(".link")] : [];
const indicator = nav ? nav.querySelector(".indicator") : null;

const page = location.pathname.split("/").pop() || "index.php";
const current = links.find(link => link.getAttribute("href") === page);

const THEME_KEY = "picbox-theme";
const toggleBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

function syncThemeIcon(isDark) {
    if (!themeIcon) return;
    themeIcon.classList.toggle("fa-sun", isDark);
    themeIcon.classList.toggle("fa-moon", !isDark);
}

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark", isDark);
    syncThemeIcon(isDark);
}

applyTheme(localStorage.getItem(THEME_KEY) || "dark");

if (toggleBtn && themeIcon) {
    toggleBtn.addEventListener("click", () => {
        const nextIsDark = !document.body.classList.contains("dark");
        applyTheme(nextIsDark ? "dark" : "light");
        localStorage.setItem(THEME_KEY, nextIsDark ? "dark" : "light");

        themeIcon.style.transition = "none";
        themeIcon.style.transform = "rotate(0deg)";
        void themeIcon.offsetWidth;
        themeIcon.style.transition = "transform 0.45s cubic-bezier(0.4, 1.3, 0.5, 1)";
        themeIcon.style.transform = "rotate(360deg)";
    });
}

function place(el) {
    if (!indicator || !el) return;
    indicator.style.width = el.offsetWidth + "px";
    indicator.style.height = el.offsetHeight + "px";
    indicator.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
}

function jump(el) {
    if (!indicator || !el) return;
    indicator.style.transition = "none";
    place(el);
    indicator.offsetWidth;
    indicator.style.transition = "";
}

function init() {
    if (!indicator) return;
    if (!current) {
        indicator.style.display = "none";
        sessionStorage.removeItem("navIndex");
        return;
    }

    const prev = links[sessionStorage.getItem("navIndex")] || current;
    jump(prev);
    indicator.style.opacity = 1;

    place(current);
    current.classList.add("selected");
    sessionStorage.setItem("navIndex", links.indexOf(current));
}

if (nav && indicator) {
    document.fonts.ready.then(init);
    window.addEventListener("resize", () => {
        if (current) jump(current);
    });
}

/* ---------- Mobile menu ---------- */
const navToggle = document.getElementById("nav-toggle");
const mobileQuery = window.matchMedia("(max-width: 860px)");

function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (nav && navToggle) {
    navToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        setMenu(!nav.classList.contains("is-open"));
    });

    // Close when a link is tapped
    nav.querySelectorAll(".links a").forEach((a) => {
        a.addEventListener("click", () => setMenu(false));
    });

    // Close on outside tap
    document.addEventListener("click", (e) => {
        if (!nav.contains(e.target)) setMenu(false);
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setMenu(false);
    });

    // Back to desktop: close the panel and re-place the indicator
    mobileQuery.addEventListener("change", (e) => {
        if (!e.matches) {
            setMenu(false);
            if (current) requestAnimationFrame(() => jump(current));
        }
    });
}