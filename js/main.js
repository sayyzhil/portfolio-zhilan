document.addEventListener("DOMContentLoaded", () => {
    const galleryGrid = document.getElementById("gallery-grid");
    const filterButtons = document.querySelectorAll(".folder-tab");
    const categorySticky = document.getElementById("category-sticky");
    const categoryBackBar = document.getElementById("category-back-bar");
    const categoryBackBtn = document.getElementById("category-back-btn");
    const activeCategoryLabel = document.getElementById("active-category-label");
    const worksCount = document.getElementById("works-count");
    const stampCount = document.getElementById("stamp-count");
    const heroSection = document.querySelector(".hero");

    // Native Dialog Modal
    const modal = document.getElementById("project-modal");
    const closeModalBtn = document.getElementById("close-modal");
    const modalSlider = document.getElementById("modal-slider");
    const scrollHint = document.getElementById("scroll-hint");
    const modalIndex = document.getElementById("modal-index");
    const modalTitle = document.getElementById("modal-title");
    const modalCategory = document.getElementById("modal-category");
    const modalYear = document.getElementById("modal-year");
    const modalDesc = document.getElementById("modal-desc");

    // Scroll controls
    const scrollTopBtn = document.getElementById("scroll-top-btn");
    const scrollSentinel = document.querySelector(".scroll-sentinel");

    const CATEGORY_META = {
        all: "00 / ALL",
        projects: "01 / PROJECTS",
        poster: "02 / POSTER",
        social: "03 / SOCIAL",
        illustration: "04 / ILLUSTRATION",
        logo: "05 / LOGO",
        mascot: "06 / MASCOT"
    };

    // Strict: hanya tampilkan karya dengan status === "published"
    function getPublishedWorks() {
        if (!Array.isArray(worksData)) return [];
        return worksData.filter(work => work && work.status === "published");
    }

    // Rasio gambar dinamis sesuai field canvas
    function getRatioClass(canvas) {
        if (!canvas) return "ratio-square";
        
        // Normalize canvas format
        const c = String(canvas).toLowerCase().trim();
        
        if (c === "16:9") return "ratio-landscape";
        if (c === "9:16") return "ratio-social";
        if (c === "4:5" || c === "1080:1350") return "ratio-portrait";
        if (c === "1:1" || c === "1080:1080") return "ratio-square";
        if (c === "a4" || c === "a3") return "ratio-portrait";
        
        return "ratio-square";
    }

    function escapeHTML(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // Render Galeri dengan Masonry Flexbox
    function renderGallery(items) {
        galleryGrid.innerHTML = "";
        worksCount.textContent = `${String(items.length).padStart(2, "0")} ITEMS`;

        if (items.length === 0) {
            galleryGrid.innerHTML = `<p class="empty-state mono-text">NO PUBLISHED WORKS IN THIS FOLDER.</p>`;
            return;
        }

        const colCount = getColumnCount();
        const columns = Array.from({ length: colCount }, () => []);

        items.forEach((item, idx) => {
            const coverImage = Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : "";
            const title = escapeHTML(item.title);
            const year = escapeHTML(item.year);
            const category = escapeHTML(item.category);

            const cardHTML = `
                <button type="button" class="card" data-id="${escapeHTML(item.id)}">
                    <div class="card-img-wrapper">
                        <img src="${escapeHTML(coverImage)}" alt="${title}" loading="lazy" decoding="async">
                    </div>
                    <div class="card-info">
                        <h2 class="card-title">${title}</h2>
                        <div class="card-meta mono-text">
                            <div>${year}</div>
                            <div class="card-meta-cat">${category}</div>
                        </div>
                    </div>
                </button>
            `;

            columns[idx % colCount].push(cardHTML);
        });

        columns.forEach(colItems => {
            const col = document.createElement("div");
            col.className = "masonry-col";
            col.innerHTML = colItems.join("");
            galleryGrid.appendChild(col);
        });

        galleryGrid.querySelectorAll(".card").forEach(card => {
            card.addEventListener("click", () => {
                openModal(Number(card.getAttribute("data-id")));
            });
        });
    }

    function getColumnCount() {
        const width = window.innerWidth;
        if (width > 1024) return 3;
        if (width > 640) return 2;
        return 1;
    }

    let resizeTimeout;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const activeTab = document.querySelector(".folder-tab.active");
            if (activeTab) {
                selectCategory(activeTab.getAttribute("data-category"));
            }
        }, 300);
    });

    // Pilih kategori & tampilkan/sembunyikan tombol ← BACK
    function selectCategory(category, { scrollToWorks = false } = {}) {
        filterButtons.forEach(btn => {
            const isActive = btn.getAttribute("data-category") === category;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
            if (isActive) {
                btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
            }
        });

        const published = getPublishedWorks();
        if (stampCount) {
            stampCount.textContent = String(published.length).padStart(2, "0");
        }
        if (category === "all") {
            categoryBackBar.hidden = true;
            renderGallery(published);
        } else {
            categoryBackBar.hidden = false;
            activeCategoryLabel.textContent = CATEGORY_META[category] || category.toUpperCase();
            renderGallery(published.filter(work => work.category === category));
        }

        if (scrollToWorks) {
            const worksEl = document.getElementById("works");
            if (worksEl) worksEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const category = btn.getAttribute("data-category");
            selectCategory(category, { scrollToWorks: true });
        });
    });

    categoryBackBtn.addEventListener("click", () => {
        selectCategory("all", { scrollToWorks: true });
        const allTab = document.querySelector('.folder-tab[data-category="all"]');
        if (allTab) allTab.focus({ preventScroll: true });
    });

    // Modal Detail Karya
    function openModal(id) {
        const project = getPublishedWorks().find(work => Number(work.id) === id);
        if (!project) return;

        const images = Array.isArray(project.images) ? project.images : [];
        modalTitle.textContent = project.title || "";
        modalCategory.textContent = (project.category || "").toUpperCase();
        modalYear.textContent = project.year || "";
        modalDesc.textContent = project.description || "";
        modalDesc.hidden = !project.description;
        modalIndex.textContent = `${String(project.id).padStart(2, "0")} / ${(project.category || "").toUpperCase()}`;

        modalSlider.innerHTML = "";
        images.forEach((imgUrl, idx) => {
            const slide = `
                <div class="slide-item" data-slide-index="${idx}">
                    <img src="${escapeHTML(imgUrl)}" alt="${escapeHTML(project.title)} — ${idx + 1}" loading="lazy" decoding="async" draggable="false" data-img-index="${idx}">
                    <div class="zoom-controls">
                        <button type="button" class="zoom-btn zoom-out" data-action="out">−</button>
                        <button type="button" class="zoom-btn zoom-reset" data-action="reset">100%</button>
                        <button type="button" class="zoom-btn zoom-in" data-action="in">+</button>
                        <button type="button" class="zoom-btn zoom-rotate" data-action="rotate">↺</button>
                    </div>
                </div>
            `;
            modalSlider.insertAdjacentHTML("beforeend", slide);
        });

        scrollHint.style.display = images.length > 1 ? "block" : "none";
        modal.showModal();
        modal.scrollTop = 0;
        initDragScroll();
        initInlineZoom();
    }

    function initDragScroll() {
        let isDragging = false;
        let startX = 0;
        let scrollLeft = 0;

        modalSlider.addEventListener("mousedown", (e) => {
            if (e.target.closest(".zoom-controls") || e.target.tagName === "IMG") return;
            isDragging = true;
            startX = e.pageX - modalSlider.offsetLeft;
            scrollLeft = modalSlider.scrollLeft;
            modalSlider.classList.add("is-dragging");
        });

        modalSlider.addEventListener("mouseleave", () => {
            isDragging = false;
            modalSlider.classList.remove("is-dragging");
        });

        modalSlider.addEventListener("mouseup", () => {
            isDragging = false;
            modalSlider.classList.remove("is-dragging");
        });

        modalSlider.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const x = e.pageX - modalSlider.offsetLeft;
            const walk = (x - startX) * 1.5;
            modalSlider.scrollLeft = scrollLeft - walk;
        });
    }

    function initInlineZoom() {
        const slides = modalSlider.querySelectorAll(".slide-item");
        
        slides.forEach(slide => {
            const img = slide.querySelector("img");
            const controls = slide.querySelector(".zoom-controls");
            
            let scale = 1;
            let posX = 0;
            let posY = 0;
            let isDragging = false;
            let startX = 0;
            let startY = 0;

            function updateTransform() {
                img.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
                img.classList.toggle("is-zoomed", scale > 1);
                const resetBtn = controls.querySelector(".zoom-reset");
                if (resetBtn) resetBtn.textContent = `${Math.round(scale * 100)}%`;
            }

            function resetZoom() {
                scale = 1;
                posX = 0;
                posY = 0;
                updateTransform();
            }

            function setScale(newScale) {
                scale = Math.max(1, Math.min(3.5, newScale));
                if (scale === 1) {
                    posX = 0;
                    posY = 0;
                }
                updateTransform();
            }

            controls.addEventListener("click", (e) => {
                const btn = e.target.closest(".zoom-btn");
                if (!btn) return;
                
                const action = btn.getAttribute("data-action");
                if (action === "in") setScale(scale + 0.5);
                if (action === "out") setScale(scale - 0.5);
                if (action === "reset" || action === "rotate") resetZoom();
            });

            img.addEventListener("mousedown", (e) => {
                if (scale <= 1) return;
                e.preventDefault();
                isDragging = true;
                startX = e.clientX - posX;
                startY = e.clientY - posY;
                img.classList.add("is-dragging");
            });

            img.addEventListener("mousemove", (e) => {
                if (!isDragging) return;
                e.preventDefault();
                posX = e.clientX - startX;
                posY = e.clientY - startY;
                updateTransform();
            });

            img.addEventListener("mouseup", () => {
                isDragging = false;
                img.classList.remove("is-dragging");
            });

            img.addEventListener("mouseleave", () => {
                isDragging = false;
                img.classList.remove("is-dragging");
            });

            img.addEventListener("touchstart", (e) => {
                if (scale <= 1 || e.touches.length !== 1) return;
                const touch = e.touches[0];
                startX = touch.clientX - posX;
                startY = touch.clientY - posY;
            }, { passive: true });

            img.addEventListener("touchmove", (e) => {
                if (scale <= 1 || e.touches.length !== 1) return;
                e.preventDefault();
                const touch = e.touches[0];
                posX = touch.clientX - startX;
                posY = touch.clientY - startY;
                updateTransform();
            }, { passive: false });
        });
    }

    closeModalBtn.addEventListener("click", () => {
        modal.close();
    });

    // Fallback klik di luar dialog untuk browser tanpa closedby
    if (!("closedBy" in HTMLDialogElement.prototype)) {
        const isOutside = (e, dialog) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        modal.addEventListener("pointerdown", e => {
            pressedOutside = isOutside(e, modal);
        });
        modal.addEventListener("pointerup", e => {
            if (pressedOutside && isOutside(e, modal)) modal.close();
        });
    }

    // Fallback IntersectionObserver untuk tombol ↑ TOP & border sticky kategori (Safari/Firefox)
    if ("IntersectionObserver" in window) {
        if (scrollSentinel) {
            const topObserver = new IntersectionObserver(entries => {
                document.body.classList.toggle("is-scrolled", !entries[0].isIntersecting);
            }, { threshold: 0 });
            topObserver.observe(scrollSentinel);
        }

        if (heroSection && categorySticky) {
            const stuckObserver = new IntersectionObserver(entries => {
                categorySticky.classList.toggle("is-stuck", !entries[0].isIntersecting);
            }, { threshold: 0, rootMargin: "-44px 0px 0px 0px" });
            stuckObserver.observe(heroSection);
        }
    }

    scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Animasi pembuka: text scramble/decode berirama (2 detik, ritme tek-tek-tek)
    function runHeadlineScramble() {
        const headlineCursor = document.getElementById("headline-cursor");
        const revealCursor = () => {
            if (headlineCursor) headlineCursor.classList.add("is-ready");
        };

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            revealCursor();
            return;
        }

        const targets = [...document.querySelectorAll("[data-scramble]")];
        if (targets.length === 0) {
            revealCursor();
            return;
        }

        const UPPER_POOL = "ABCDEFGHJKLMNPRSTUVWXYZ";
        const LOWER_POOL = "abcdefghkmnorstuvwxyz0123456789";
        const INITIAL_DELAY = 200;  // Scramble awal sebentar sebelum huruf pertama terkunci
        const LOCK_INTERVAL = 150;  // Satu huruf terkunci tiap 150ms (200 + 12*150 = tepat 2000ms)
        const STEP_MS = 65;         // Ritme ganti karakter acak (tek-tek-tek)

        const words = targets.map(el => el.getAttribute("data-scramble") || "");
        const totalChars = words.reduce((sum, w) => sum + w.length, 0);
        const totalDuration = INITIAL_DELAY + totalChars * LOCK_INTERVAL;
        const startTime = performance.now();
        let lastStepTime = -STEP_MS;
        let currentGlyphs = words.map(w => [...w]);

        targets.forEach(el => el.setAttribute("aria-hidden", "true"));

        function randomGlyph(ch) {
            const pool = ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? UPPER_POOL : LOWER_POOL;
            return pool[Math.floor(Math.random() * pool.length)];
        }

        function tick(now) {
            const elapsed = now - startTime;
            const lockedCount = elapsed < INITIAL_DELAY
                ? 0
                : Math.min(totalChars, Math.floor((elapsed - INITIAL_DELAY) / LOCK_INTERVAL));

            const shouldStep = now - lastStepTime >= STEP_MS;
            if (shouldStep) lastStepTime = now;

            let globalIdx = 0;
            targets.forEach((el, wordIdx) => {
                const finalText = words[wordIdx];
                const glyphs = currentGlyphs[wordIdx];
                let out = "";

                for (let i = 0; i < finalText.length; i++) {
                    const ch = finalText[i];
                    if (ch === " " || globalIdx < lockedCount) {
                        out += ch;
                    } else {
                        if (shouldStep || !glyphs[i] || glyphs[i] === ch) {
                            glyphs[i] = randomGlyph(ch);
                        }
                        out += glyphs[i];
                    }
                    globalIdx++;
                }
                el.textContent = out;
            });

            if (elapsed < totalDuration && lockedCount < totalChars) {
                requestAnimationFrame(tick);
            } else {
                targets.forEach((el, wordIdx) => {
                    el.textContent = words[wordIdx];
                    el.removeAttribute("aria-hidden");
                });
                revealCursor();
            }
        }

        requestAnimationFrame(tick);
    }

    // Animasi idle: scramble random kata setelah idle 4 detik
    function startIdleScramble() {
        const targets = [...document.querySelectorAll("[data-scramble]")];
        if (targets.length === 0) return;

        const UPPER_POOL = "ABCDEFGHJKLMNPRSTUVWXYZ";
        const LOWER_POOL = "abcdefghkmnorstuvwxyz0123456789";
        const IDLE_DELAY = 4000;        // Idle 4 detik
        const SCRAMBLE_DURATION = 1000; // Scramble selama 1.2 detik
        const STEP_MS = 50;

        let idleTimer = null;
        let isScrambling = false;

        function randomGlyph(ch) {
            const pool = ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? UPPER_POOL : LOWER_POOL;
            return pool[Math.floor(Math.random() * pool.length)];
        }

        function scrambleRandomWords() {
            if (isScrambling) return;
            isScrambling = true;

            // Random: pilih 1 kata, 2 kata, atau semua kata
            const options = [
                [targets[0]],                    // "WORK" saja
                [targets[1]],                    // "ARCHIVE" saja
                [targets[0], targets[1]]         // Kedua kata
            ];
            const selectedTargets = options[Math.floor(Math.random() * options.length)];

            const scrambleData = selectedTargets.map(target => ({
                element: target,
                finalText: target.getAttribute("data-scramble") || "",
                glyphs: []
            }));

            const startTime = performance.now();
            let lastStepTime = -STEP_MS;

            function tick(now) {
                const elapsed = now - startTime;
                const shouldStep = now - lastStepTime >= STEP_MS;
                if (shouldStep) lastStepTime = now;

                if (elapsed < SCRAMBLE_DURATION) {
                    if (shouldStep) {
                        scrambleData.forEach(data => {
                            let out = "";
                            for (let i = 0; i < data.finalText.length; i++) {
                                const ch = data.finalText[i];
                                if (ch === " ") {
                                    out += ch;
                                } else {
                                    out += randomGlyph(ch);
                                }
                            }
                            data.element.textContent = out;
                        });
                    }
                    requestAnimationFrame(tick);
                } else {
                    // Kembalikan ke teks asli
                    scrambleData.forEach(data => {
                        data.element.textContent = data.finalText;
                    });
                    isScrambling = false;
                }
            }

            requestAnimationFrame(tick);
        }

        function resetIdleTimer() {
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                scrambleRandomWords();
                resetIdleTimer();
            }, IDLE_DELAY);
        }

        // Reset timer saat ada interaksi
        ["mousemove", "mousedown", "keydown", "scroll", "touchstart"].forEach(event => {
            document.addEventListener(event, resetIdleTimer, { passive: true });
        });

        resetIdleTimer();
    }

    // Inisiasi awal
    selectCategory("all");
    runHeadlineScramble();
    startIdleScramble();
});
