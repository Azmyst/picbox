document.addEventListener("DOMContentLoaded", async () => {
    const uploadForm = document.getElementById("upload-form");
    const photoInput = document.getElementById("photo-input");

    if (uploadForm && photoInput) {
        photoInput.addEventListener("change", () => {
            if (photoInput.files && photoInput.files.length > 0) {
                uploadForm.submit();
            }
        });
    }

    const gallery = document.getElementById("gallery");
    if (!gallery) return;

    const mode = gallery.dataset.mode || "mine";
    const userId = gallery.dataset.userId || "";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Tracks per-photo sync state so rapid clicks on the same star never get dropped
    const starSyncState = new Map();

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    // Matches PHP: first two characters of the username
    function getInitials(name) {
        const clean = String(name ?? "").trim();
        return clean ? clean.slice(0, 2).toUpperCase() : "?";
    }

    // Color is stored in the DB; just validate it before putting it in a style attribute
    function safeColor(value) {
        return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#888888";
    }

    // ---------- Masonry ----------
    const ROW_HEIGHT = 8;   // must match grid-auto-rows in CSS
    const ROW_GAP = 20;     // vertical space between cards in px

    function sizeCard(card) {
        // offsetHeight ignores transforms (the appear animation / hover lift)
        const span = Math.ceil((card.offsetHeight + ROW_GAP) / ROW_HEIGHT);
        card.style.gridRowEnd = `span ${span}`;
    }

    // Re-measures a card whenever its real height changes (image loaded, resize, ...)
    const cardObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => sizeCard(entry.target));
    });

    function observeCards() {
        cardObserver.disconnect();
        gallery.querySelectorAll(".pin-card").forEach((card) => {
            sizeCard(card);
            cardObserver.observe(card);
        });
    }

    observeCards(); // lays out the ghost loading cards on first paint

    function markLoaded(img) {
        img.classList.add("is-loaded");
        const card = img.closest(".pin-card");
        if (card) {
            card.classList.add("is-loaded");
        }
    }

    function renderGallery(html) {
        gallery.classList.remove("is-ghost-loading");
        gallery.innerHTML = html;

        gallery.querySelectorAll("img").forEach((img) => {
            if (img.complete) {
                markLoaded(img);
            } else {
                img.addEventListener("load", () => markLoaded(img), { once: true });
                img.addEventListener("error", () => markLoaded(img), { once: true });
            }
        });

        observeCards();
    }

    function applyStarredState(starBtn, countEl, isStarred, stars) {
        if (!starBtn) return;
        const active = Boolean(isStarred);
        starBtn.disabled = false;
        starBtn.classList.toggle("is-starred", active);
        starBtn.setAttribute("aria-pressed", active ? "true" : "false");
        if (countEl && stars !== undefined && stars !== null && stars !== "") {
            const parsedCount = Number(stars);
            if (!Number.isNaN(parsedCount)) {
                countEl.textContent = String(Math.max(0, parsedCount));
            }
        }
    }

    function spawnStarParticles(starBtn) {
        if (!starBtn || prefersReducedMotion.matches) return;

        const iconEl = starBtn.querySelector(".fa-star") || starBtn;
        const rect = iconEl.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        const particleCount = 7;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement("span");
            particle.className = "star-particle";
            particle.setAttribute("aria-hidden", "true");
            particle.innerHTML = `<i class="fa-solid fa-star"></i>`;

            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.45;
            const distance = 18 + Math.random() * 18;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance - 6;
            const startScale = 0.55 + Math.random() * 0.35;
            const rot = (Math.random() - 0.5) * 90;
            const duration = 420 + Math.random() * 160;

            particle.style.left = `${originX}px`;
            particle.style.top = `${originY}px`;
            document.body.appendChild(particle);

            const anim = particle.animate(
                [
                    {
                        opacity: 0.95,
                        transform: `translate(-50%, -50%) scale(${startScale}) rotate(0deg)`,
                    },
                    {
                        opacity: 0,
                        transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(0.15) rotate(${rot.toFixed(1)}deg)`,
                    },
                ],
                {
                    duration,
                    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                    fill: "forwards",
                }
            );

            anim.finished.finally(() => particle.remove());
        }
    }

    async function flushStarQueue(photoId, starBtn, countEl) {
        const entry = starSyncState.get(photoId);
        if (!entry || entry.inFlight) return;

        entry.inFlight = true;

        try {
            while (entry.queuedToggles > 0) {
                entry.queuedToggles -= 1;

                const res = await fetch("scripts/star-photo.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ photo_id: photoId }),
                });

                if (!res.ok) {
                    entry.queuedToggles = 0;
                    starBtn.disabled = false;
                    break;
                }

                const result = await res.json();
                if (!result || !result.ok) {
                    entry.queuedToggles = 0;
                    starBtn.disabled = false;
                    break;
                }

                entry.committedStarred = Boolean(result.starred_by_me);
                if (result.stars !== undefined && result.stars !== null && result.stars !== "") {
                    const parsed = Number(result.stars);
                    if (!Number.isNaN(parsed)) {
                        entry.committedCount = Math.max(0, parsed);
                    }
                }

                // Only apply server state directly when no newer rapid clicks are waiting
                if (entry.queuedToggles === 0) {
                    applyStarredState(starBtn, countEl, entry.committedStarred, entry.committedCount);
                }
            }
        } catch (err) {
            entry.queuedToggles = 0;
            starBtn.disabled = false;
        } finally {
            entry.inFlight = false;
            if (entry.queuedToggles > 0) {
                flushStarQueue(photoId, starBtn, countEl);
            }
        }
    }

    // ---------- Star click ----------
    gallery.addEventListener("click", (event) => {
        const starBtn = event.target.closest(".star-btn");
        if (!starBtn) return;

        event.preventDefault();
        event.stopPropagation();

        const photoId = Number(starBtn.dataset.photoId);
        if (!photoId) return;

        const countEl = starBtn.querySelector(".star-count");
        const currentCount = Math.max(0, Number(countEl ? countEl.textContent : 0) || 0);
        const wasStarred = starBtn.classList.contains("is-starred");
        const nextStarred = !wasStarred;
        const nextCount = Math.max(0, currentCount + (nextStarred ? 1 : -1));

        let entry = starSyncState.get(photoId);
        if (!entry) {
            entry = {
                inFlight: false,
                queuedToggles: 0,
                committedStarred: wasStarred,
                committedCount: currentCount,
            };
            starSyncState.set(photoId, entry);
        } else if (!entry.inFlight && entry.queuedToggles === 0) {
            entry.committedStarred = wasStarred;
            entry.committedCount = currentCount;
        }

        entry.queuedToggles += 1;
        applyStarredState(starBtn, countEl, nextStarred, nextCount);
        if (nextStarred) {
            spawnStarParticles(starBtn);
        }
        flushStarQueue(photoId, starBtn, countEl);
    });

    // ---------- Confirm Modal ----------
    const confirmModal = document.createElement("div");
    confirmModal.className = "confirm-modal";
    confirmModal.setAttribute("role", "dialog");
    confirmModal.setAttribute("aria-modal", "true");
    confirmModal.setAttribute("aria-labelledby", "confirm-modal-title");
    confirmModal.setAttribute("aria-describedby", "confirm-modal-message");
    confirmModal.innerHTML = `
        <div class="confirm-dialog">
            <div class="confirm-header">
                <span class="confirm-icon" aria-hidden="true">
                    <i class="fa-solid fa-trash-can"></i>
                </span>
                <h2 id="confirm-modal-title" class="confirm-title">Confirm action</h2>
            </div>
            <p id="confirm-modal-message" class="confirm-message">Are you sure?</p>
            <div class="confirm-actions">
                <button type="button" class="confirm-cancel-btn">Cancel</button>
                <button type="button" class="confirm-ok-btn">Confirm</button>
            </div>
        </div>
    `;
    document.body.appendChild(confirmModal);

    const confirmTitleEl = confirmModal.querySelector(".confirm-title");
    const confirmMessageEl = confirmModal.querySelector(".confirm-message");
    const confirmCancelBtn = confirmModal.querySelector(".confirm-cancel-btn");
    const confirmOkBtn = confirmModal.querySelector(".confirm-ok-btn");

    let resolveConfirm = null;
    let confirmLastFocused = null;

    function closeConfirmModal(result) {
        if (!confirmModal.classList.contains("is-open")) return;
        confirmModal.classList.remove("is-open");
        const resolver = resolveConfirm;
        resolveConfirm = null;

        if (confirmLastFocused && typeof confirmLastFocused.focus === "function") {
            confirmLastFocused.focus({ preventScroll: true });
            confirmLastFocused = null;
        }
        if (resolver) resolver(Boolean(result));
    }

    function openConfirmModal({
        title = "Confirm action",
        message = "Are you sure?",
        confirmText = "Confirm",
        cancelText = "Cancel",
        danger = false,
    } = {}) {
        if (resolveConfirm) {
            closeConfirmModal(false);
        }

        confirmLastFocused = document.activeElement;
        confirmTitleEl.textContent = title;
        confirmMessageEl.textContent = message;
        confirmCancelBtn.textContent = cancelText;
        confirmOkBtn.textContent = confirmText;
        confirmOkBtn.classList.toggle("is-danger", Boolean(danger));

        confirmModal.classList.add("is-open");
        confirmCancelBtn.focus({ preventScroll: true });

        return new Promise((resolve) => {
            resolveConfirm = resolve;
        });
    }

    confirmCancelBtn.addEventListener("click", () => closeConfirmModal(false));
    confirmOkBtn.addEventListener("click", () => closeConfirmModal(true));

    confirmModal.addEventListener("click", (event) => {
        if (event.target === confirmModal) {
            closeConfirmModal(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (!confirmModal.classList.contains("is-open")) return;
        if (event.key === "Escape") {
            event.preventDefault();
            closeConfirmModal(false);
        }
    });

    // ---------- Delete photo ----------
    gallery.addEventListener("click", async (event) => {
        const delBtn = event.target.closest(".delete-btn");
        if (!delBtn) return;

        event.preventDefault();
        event.stopPropagation();

        if (delBtn.disabled) return;

        const confirmed = await openConfirmModal({
            title: "Delete photo",
            message: "Delete this photo? This can't be undone.",
            confirmText: "Delete",
            cancelText: "Cancel",
            danger: true,
        });
        if (!confirmed) return;

        const card = delBtn.closest(".pin-card");
        const photoId = Number(delBtn.dataset.photoId);
        delBtn.disabled = true;

        try {
            const res = await fetch("scripts/delete-photo.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ photo_id: photoId }),
            });
            const result = await res.json().catch(() => null);
            if (!res.ok || !result || !result.ok) throw new Error("delete failed");

            card.classList.add("is-removing");
            setTimeout(() => {
                card.remove();
                if (gallery.querySelector(".pin-card")) {
                    observeCards();
                } else {
                    renderGallery(`<p class="subtitle">Empty</p>`);
                }
            }, 260);
        } catch (err) {
            delBtn.disabled = false;
            window.alert("Could not delete the photo. Please try again.");
        }
    });

    // ---------- Lightbox ----------
    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Photo viewer");
    lightbox.innerHTML = `
        <button type="button" class="lightbox-btn lightbox-close" aria-label="Close">
            <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="lightbox-stage">
            <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <figure class="lightbox-figure">
                <img class="lightbox-img" alt="">
            </figure>
            <button type="button" class="lightbox-btn lightbox-next" aria-label="Next photo">
                <i class="fa-solid fa-chevron-right"></i>
            </button>
        </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxFigure = lightbox.querySelector(".lightbox-figure");
    const lightboxImg = lightbox.querySelector(".lightbox-img");
    const closeBtn = lightbox.querySelector(".lightbox-close");
    const prevBtn = lightbox.querySelector(".lightbox-prev");
    const nextBtn = lightbox.querySelector(".lightbox-next");

    let lightboxIndex = 0;
    let lastFocused = null;
    let swapToken = 0;

    function getGalleryImages() {
        return Array.from(gallery.querySelectorAll(".pin-card:not(.ghost-card) img"));
    }

    function setLightboxSource(source) {
        lightboxImg.src = source.currentSrc || source.src;
        lightboxImg.alt = source.alt || "Gallery photo";
    }

    // dir: 1 = next (slides left), -1 = previous (slides right)
    async function swapLightboxPhoto(source, dir) {
        const token = ++swapToken;
        lightboxFigure.getAnimations().forEach((a) => a.cancel());

        const out = lightboxFigure.animate(
            [
                { opacity: 1, transform: "translateX(0)" },
                { opacity: 0, transform: `translateX(${-dir * 36}px)` },
            ],
            { duration: 150, easing: "ease-in", fill: "forwards" }
        );

        try { await out.finished; } catch { return; }
        if (token !== swapToken) return;

        setLightboxSource(source);
        try { await lightboxImg.decode(); } catch { /* ignore decode errors */ }
        if (token !== swapToken) return;

        lightboxFigure.animate(
            [
                { opacity: 0, transform: `translateX(${dir * 36}px)` },
                { opacity: 1, transform: "translateX(0)" },
            ],
            { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        out.cancel();
    }

    function showLightboxPhoto(index, dir = 0) {
        const images = getGalleryImages();
        if (images.length === 0) return;

        lightboxIndex = (index + images.length) % images.length;
        const source = images[lightboxIndex];

        const single = images.length < 2;
        prevBtn.hidden = single;
        nextBtn.hidden = single;

        if (dir !== 0 && !prefersReducedMotion.matches) {
            swapLightboxPhoto(source, dir);
        } else {
            swapToken++;
            lightboxFigure.getAnimations().forEach((a) => a.cancel());
            setLightboxSource(source);
        }
    }

    function openLightbox(index) {
        lastFocused = document.activeElement;
        showLightboxPhoto(index);
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
        closeBtn.focus({ preventScroll: true });
    }

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        document.body.style.overflow = "";
        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus({ preventScroll: true });
        }
    }

    gallery.addEventListener("click", (event) => {
        if (event.target.closest(".star-btn") || event.target.closest(".delete-btn")) return;

        const img = event.target.closest(".pin-card:not(.ghost-card) img");
        if (!img) return;

        openLightbox(getGalleryImages().indexOf(img));
    });

    // Click on the dark backdrop (or empty stage area) closes
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox || event.target.classList.contains("lightbox-stage")) {
            closeLightbox();
        }
    });

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => showLightboxPhoto(lightboxIndex - 1, -1));
    nextBtn.addEventListener("click", () => showLightboxPhoto(lightboxIndex + 1, 1));

    document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("is-open")) return;

        if (event.key === "Escape") closeLightbox();
        else if (event.key === "ArrowLeft") showLightboxPhoto(lightboxIndex - 1, -1);
        else if (event.key === "ArrowRight") showLightboxPhoto(lightboxIndex + 1, 1);
    });

    // ---------- Load photos ----------
    try {
        const params = new URLSearchParams({ mode });
        if (userId) params.set("user_id", userId);

        const res = await fetch(`scripts/photos-api.php?${params.toString()}`);
        if (!res.ok) {
            renderGallery(`<p class="subtitle">Could not load photos.</p>`);
            return;
        }

        const data = await res.json();
        const photos = Array.isArray(data.photos) ? data.photos : [];

        if (photos.length === 0) {
            renderGallery(`<p class="subtitle">Empty</p>`);
            return;
        }

        const cardsHtml = photos.map((photo) => {
            const safeUrl = escapeHtml(photo.url || "");
            const photoId = Number(photo.id || 0);
            const stars = Number(photo.stars || 0);
            const isStarred = Boolean(photo.starred_by_me);
            const username = String(photo.username || "");
            // Only show the author badge in the browse feed
            const hasCreator = mode === "browse" && username.length > 0;
            const initials = escapeHtml(getInitials(username));
            const color = safeColor(photo.avatar_color);
            const safeUsername = escapeHtml(username);

            const canDelete = Boolean(photo.is_owner) && mode !== "browse";
            const deleteBtn = canDelete
                ? `<button type="button" class="delete-btn" data-photo-id="${photoId}" aria-label="Delete photo" title="Delete photo"><i class="fa-solid fa-xmark"></i></button>`
                : "";

            const creatorBadge = hasCreator
                ? `<span class="pin-creator"><span class="pin-author-name">${safeUsername}</span><span class="pin-author" title="${safeUsername}" aria-label="${safeUsername}" style="--creator-color: ${color};">${initials}</span></span>`
                : "";

            const altText = safeUsername ? `${safeUsername}'s photo` : "Gallery photo";
            const starredClass = isStarred ? " is-starred" : "";
            const pressedAttr = isStarred ? "true" : "false";

            return `
                <article class="pin-card">
                    <img src="${safeUrl}" alt="${altText}">
                    ${deleteBtn}
                    <div class="pin-meta">
                        <button type="button" class="star-btn${starredClass}" data-photo-id="${photoId}" aria-label="Toggle star" aria-pressed="${pressedAttr}">
                            <i class="fa-solid fa-star"></i>
                            <span class="star-count">${stars}</span>
                        </button>
                        ${creatorBadge}
                    </div>
                </article>
            `;
        }).join("");

        renderGallery(cardsHtml);
    } catch (err) {
        renderGallery(`<p class="subtitle">Error loading photos.</p>`);
    }
});