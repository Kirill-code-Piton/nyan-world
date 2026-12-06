
// =========================================
// NYAN.MP3 — INTERACTIVE WORLD
// =========================================


// PRELOADER

window.addEventListener("load", () => {

    const preloader = document.getElementById("preloader");

    if (preloader) {
        setTimeout(() => {
            preloader.classList.add("hide");
            document.body.classList.add("hero-ready");
        }, 1400);
    } else {
        document.body.classList.add("hero-ready");
    }

});


// HEADER ON SCROLL

const header = document.getElementById("header");

window.addEventListener("scroll", () => {

    if (!header) return;

    if (window.scrollY > 50) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }

}, { passive: true });


// MOBILE MENU

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navigation.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });

    });

}


// REVEAL ON SCROLL

const revealObserver = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }

    });

}, {
    threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(element => {
    revealObserver.observe(element);
});


// CURSOR GLOW

const cursorGlow = document.querySelector(".cursor-glow");

const globalReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (cursorGlow && !globalReducedMotion && window.matchMedia("(hover: hover)").matches) {

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let glowX = mouseX;
    let glowY = mouseY;
    let glowFrame = null;

    function moveGlow() {

        glowX += (mouseX - glowX) * 0.08;
        glowY += (mouseY - glowY) * 0.08;

        cursorGlow.style.left = glowX + "px";
        cursorGlow.style.top = glowY + "px";

        if (
            !document.hidden &&
            (Math.abs(mouseX - glowX) > 0.2 || Math.abs(mouseY - glowY) > 0.2)
        ) {
            glowFrame = requestAnimationFrame(moveGlow);
        } else {
            glowFrame = null;
        }

    }

    window.addEventListener("pointermove", event => {

        mouseX = event.clientX;
        mouseY = event.clientY;

        if (!glowFrame && !document.hidden) {
            glowFrame = requestAnimationFrame(moveGlow);
        }

    }, { passive: true });

}


// =========================================
// PARTICLE SYSTEM
// =========================================

const canvas = document.getElementById("particles");

if (canvas) {

    const ctx = canvas.getContext("2d");

    let particleWidth = window.innerWidth;
    let particleHeight = window.innerHeight;

    const particleCount = window.innerWidth < 700 ? 24 : 75;

    let particles = [];
    let warpMultiplier = 1;
    const pointer = { x: -1000, y: -1000, active: false };

    window.addEventListener("nyan:warp", () => {
        if (globalReducedMotion) return;
        warpMultiplier = 22;
        window.setTimeout(() => { warpMultiplier = 1; }, 1900);
    });

    document.addEventListener("dblclick", event => {
        if (globalReducedMotion || document.body.classList.contains("secret-open")) return;
        if (event.target?.closest("button, a, input, textarea, .secret-overlay")) return;
        for (let i = 0; i < 14; i++) {
            const p = new Particle();
            p.x = event.clientX + (Math.random() - 0.5) * 20;
            p.y = event.clientY + (Math.random() - 0.5) * 20;
            p.speedX = (Math.random() - 0.5) * 3.8;
            p.speedY = (Math.random() - 0.5) * 3.8;
            p.size = Math.random() * 2.4 + 1.1;
            p.alpha = 0.95;
            particles.push(p);
            if (particles.length > 110) particles.shift();
        }
        window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "click" } }));
    });

    window.addEventListener("pointermove", event => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        pointer.active = false;
    });

    function resizeCanvas() {

        particleWidth = window.innerWidth;
        particleHeight = window.innerHeight;

        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = particleWidth * pixelRatio;
        canvas.height = particleHeight * pixelRatio;

        canvas.style.width = particleWidth + "px";
        canvas.style.height = particleHeight + "px";

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    }

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();


    class Particle {

        constructor() {
            this.reset(true);
        }

        reset(randomPosition = false) {

            this.x = Math.random() * particleWidth;

            this.y = randomPosition
                ? Math.random() * particleHeight
                : particleHeight + 10;

            this.size = Math.random() * 2 + 0.5;

            this.speedY = Math.random() * 0.35 + 0.08;
            this.speedX = (Math.random() - 0.5) * 0.25;

            this.alpha = Math.random() * 0.6 + 0.15;

            this.phase = Math.random() * Math.PI * 2;

            this.color = Math.random() > 0.5
                ? "190, 105, 255"
                : "255, 130, 240";

        }

        update() {

            this.y -= this.speedY * warpMultiplier;
            this.x += this.speedX;

            this.phase += 0.02;
            this.x += Math.sin(this.phase) * 0.15;

            // Nearby stars drift gently away from the cursor.
            if (pointer.active) {
                const dx = this.x - pointer.x;
                const dy = this.y - pointer.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 115 && distance > 0) {
                    const force = (115 - distance) / 115;
                    this.x += (dx / distance) * force * 1.15;
                    this.y += (dy / distance) * force * 1.15;
                }
            }

            if (this.y < -10) {
                this.reset();
            }

            if (this.x < -10) {
                this.x = particleWidth + 10;
            }

            if (this.x > particleWidth + 10) {
                this.x = -10;
            }

        }

        draw() {

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            const twinkle = 0.72 + Math.sin(this.phase * 2) * 0.28;
            ctx.fillStyle = `rgba(${this.color}, ${this.alpha * twinkle})`;

            if (particleWidth >= 700) {
                ctx.shadowBlur = 12;
                ctx.shadowColor = `rgba(${this.color}, 0.8)`;
            }

            ctx.fill();

            ctx.shadowBlur = 0;

        }

    }


    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }


    let particleFrame = null;

    function renderStaticParticles() {
        ctx.clearRect(0, 0, particleWidth, particleHeight);
        particles.forEach(particle => particle.draw());
    }

    function animateParticles() {

        if (document.hidden || globalReducedMotion || document.body.classList.contains("secret-open")) {
            particleFrame = null;
            return;
        }

        ctx.clearRect(0, 0, particleWidth, particleHeight);

        const nearPointer = [];

        particles.forEach(particle => {

            particle.update();
            particle.draw();

            if (pointer.active && particleWidth >= 700) {
                const dx = particle.x - pointer.x;
                const dy = particle.y - pointer.y;
                if (dx * dx + dy * dy < 16900) {
                    nearPointer.push(particle);
                }
            }

        });

        if (nearPointer.length > 1) {
            ctx.lineWidth = 0.7;
            for (let i = 0; i < nearPointer.length; i++) {
                const a = nearPointer[i];
                for (let j = i + 1; j < Math.min(i + 4, nearPointer.length); j++) {
                    const b = nearPointer[j];
                    const distSq = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
                    if (distSq < 12000) {
                        const alpha = (1 - distSq / 12000) * 0.28;
                        ctx.strokeStyle = `rgba(210, 150, 255, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }
        }

        particleFrame = requestAnimationFrame(animateParticles);

    }

    if (globalReducedMotion) {
        renderStaticParticles();
    } else {
        animateParticles();

        const syncParticlesState = () => {
            const shouldPause = document.hidden || document.body.classList.contains("secret-open");
            if (shouldPause) {
                if (particleFrame) {
                    cancelAnimationFrame(particleFrame);
                    particleFrame = null;
                }
            } else if (!particleFrame) {
                animateParticles();
            }
        };

        document.addEventListener("visibilitychange", syncParticlesState);

        const secretModalObserver = new MutationObserver(syncParticlesState);
        secretModalObserver.observe(document.body, {
            attributes: true,
            attributeFilter: ["class"]
        });
    }

}


// =========================================
 // 3D PLANET PARALLAX
// =========================================

const heroArt = document.querySelector(".hero-art");
const hero = document.querySelector(".hero");

if (heroArt && hero && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = null;

    hero.addEventListener("pointermove", event => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        targetY = (x - 0.5) * 13;
        targetX = (0.5 - y) * 11;
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
    });

    function animatePlanet() {
        currentX += (targetX - currentX) * 0.055;
        currentY += (targetY - currentY) * 0.055;

        heroArt.style.transform = `
            perspective(1000px)
            rotateX(${currentX}deg)
            rotateY(${currentY}deg)
            translate3d(${currentY * 0.45}px, ${-currentX * 0.35}px, 0)
        `;

        if (
            Math.abs(targetX - currentX) > 0.015 ||
            Math.abs(targetY - currentY) > 0.015
        ) {
            frame = requestAnimationFrame(animatePlanet);
        } else {
            frame = null;
        }
    }

    hero.addEventListener("pointermove", () => {
        if (!frame) frame = requestAnimationFrame(animatePlanet);
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
        if (!frame) frame = requestAnimationFrame(animatePlanet);
    });
}

// =========================================
// FACT CARDS
// =========================================

document.querySelectorAll(".fact").forEach((card, index) => {

    card.style.transitionDelay = `${index * 0.1}s`;

});


// =========================================
// RELEASE CARD TILT
// =========================================

document.querySelectorAll(".release-card").forEach(card => {

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let animationFrame = null;

    function animateTilt() {

        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;

        card.style.transform = `
            perspective(700px)
            rotateX(${currentX}deg)
            rotateY(${currentY}deg)
            translateY(-7px)
        `;

        if (
            Math.abs(targetX - currentX) > 0.01 ||
            Math.abs(targetY - currentY) > 0.01
        ) {
            animationFrame = requestAnimationFrame(animateTilt);
        } else {
            animationFrame = null;
        }

    }


    card.addEventListener("pointermove", event => {

        if (window.innerWidth < 700) return;

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        targetY = (x - centerX) / 18;
        targetX = (centerY - y) / 18;

        if (!animationFrame) {
            animateTilt();
        }

    });


    card.addEventListener("pointerleave", () => {

        targetX = 0;
        targetY = 0;

        if (!animationFrame) {
            animateTilt();
        }

    });

});


// =========================================
// SMOOTH CURSOR LIGHT
// =========================================

const interactiveElements = document.querySelectorAll(
    ".button, .social-card"
);

if (window.matchMedia("(hover: hover)").matches) {

    interactiveElements.forEach(element => {

        let targetX = 50;
        let targetY = 50;

        let currentX = 50;
        let currentY = 50;

        let animationFrame = null;

        function animateLight() {

            currentX += (targetX - currentX) * 0.15;
            currentY += (targetY - currentY) * 0.15;

            element.style.setProperty(
                "--mouse-x",
                `${currentX}%`
            );

            element.style.setProperty(
                "--mouse-y",
                `${currentY}%`
            );

            if (
                Math.abs(targetX - currentX) > 0.1 ||
                Math.abs(targetY - currentY) > 0.1
            ) {
                animationFrame = requestAnimationFrame(animateLight);
            } else {
                animationFrame = null;
            }

        }


        element.addEventListener("pointerenter", event => {

            const rect = element.getBoundingClientRect();

            targetX = ((event.clientX - rect.left) / rect.width) * 100;
            targetY = ((event.clientY - rect.top) / rect.height) * 100;

            if (!animationFrame) {
                animateLight();
            }

        });


        element.addEventListener("pointermove", event => {

            const rect = element.getBoundingClientRect();

            targetX = ((event.clientX - rect.left) / rect.width) * 100;
            targetY = ((event.clientY - rect.top) / rect.height) * 100;

            if (!animationFrame) {
                animateLight();
            }

        }, { passive: true });


        element.addEventListener("pointerleave", () => {

            targetX = 50;
            targetY = 50;

            if (!animationFrame) {
                animateLight();
            }

        });

    });

}


// =========================================
// SMOOTH ANCHOR NAVIGATION
// =========================================

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

        const target = document.querySelector(link.getAttribute("href"));

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});


// =========================================
// CONSOLE MESSAGE
// =========================================

console.log(
    "%c NYAN.MP3 DIGITAL UNIVERSE ",
    "background: #9b38ff; color: white; padding: 10px; font-size: 16px; font-weight: bold;"
);

console.log("Welcome to the digital world.");
 

// =========================================
// METEOR SHOWERS
// =========================================

(() => {
    const heroSection = document.querySelector(".hero");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!heroSection || reduceMotion) return;

    function createMeteor() {
        if (document.hidden) return;

        const meteor = document.createElement("span");
        meteor.className = "meteor";
        meteor.style.setProperty("--meteor-top", `${8 + Math.random() * 55}%`);
        meteor.style.setProperty("--meteor-left", `${48 + Math.random() * 48}%`);
        heroSection.appendChild(meteor);

        meteor.addEventListener("animationend", () => meteor.remove(), { once: true });
    }

    // A little randomness keeps the sky from looking like a repeating loop.
    const scheduleMeteor = () => {
        createMeteor();
        window.setTimeout(scheduleMeteor, 3800 + Math.random() * 5200);
    };

    window.setTimeout(scheduleMeteor, 1800);
})();


// =========================================
// REDUCED MOTION SUPPORT
// =========================================

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("reduced-motion");
}


// =========================================
// SECRET DISCOVERIES
// =========================================
(() => {
    const terminal = document.getElementById('secret-terminal');
    const archive = document.getElementById('digital-archive');
    const lightbox = document.getElementById('archive-lightbox');
    const terminalForm = document.getElementById('terminal-form');
    const terminalInput = document.getElementById('terminal-input');
    const terminalOutput = document.getElementById('terminal-output');
    const lightboxImage = document.getElementById('lightbox-image');
    const portalVisual = document.getElementById('portal-activate');
    const portalArchive = document.getElementById('portal-open-archive');

    if (!terminal || !archive || !terminalOutput) return;

    const openOverlay = (element) => {
        element.classList.add('is-open');
        element.setAttribute('aria-hidden', 'false');
        document.body.classList.add('secret-open');
        if (element === terminal) window.setTimeout(() => terminalInput?.focus(), 250);
    };

    const closeOverlay = (element) => {
        element.classList.remove('is-open');
        element.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.secret-overlay.is-open')) document.body.classList.remove('secret-open');
    };

    const addTerminalLine = (message, className = '') => {
        const line = document.createElement('p');
        if (className) line.className = className;
        line.textContent = message;
        terminalOutput.appendChild(line);
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    };

    const openArchive = () => openOverlay(archive);
    const openTerminal = () => openOverlay(terminal);

    // Five quick clicks on the header logo reveal the hidden terminal.
    const logo = document.querySelector('.header .logo');
    let logoClicks = 0;
    let logoTimer;
    logo?.addEventListener('click', (event) => {
        logoClicks += 1;
        window.clearTimeout(logoTimer);
        logoTimer = window.setTimeout(() => { logoClicks = 0; }, 1800);
        if (logoClicks >= 5) {
            event.preventDefault();
            logoClicks = 0;
            openTerminal();
            addTerminalLine('Секретный вход обнаружен. Доступ открыт.', 'terminal-muted');
        }
    });

    // The main artwork has a small visual easter egg after repeated clicks.
    const planet = document.querySelector('.art-image');
    let planetClicks = 0;
    let planetTimer;
    planet?.addEventListener('click', () => {
        planetClicks += 1;
        window.clearTimeout(planetTimer);
        planetTimer = window.setTimeout(() => { planetClicks = 0; }, 1600);
        if (planetClicks >= 4) {
            planetClicks = 0;
            document.body.classList.toggle('cosmic-easter-egg');
            const active = document.body.classList.contains('cosmic-easter-egg');
            addTerminalLine(active ? 'COSMIC MODE: ACTIVATED' : 'COSMIC MODE: DISABLED', 'terminal-muted');
            if (!terminal.classList.contains('is-open')) {
                const toast = document.createElement('div');
                toast.className = 'secret-toast';
                toast.textContent = active ? '✦ СЕКРЕТНЫЙ ЭФФЕКТ АКТИВИРОВАН' : 'ЭФФЕКТ ОТКЛЮЧЁН';
                document.body.appendChild(toast);
                window.setTimeout(() => toast.remove(), 2600);
            }
        }
    });

    portalArchive?.addEventListener('click', openArchive);
    portalVisual?.addEventListener('click', () => {
        portalVisual.classList.remove('is-active');
        void portalVisual.offsetWidth;
        portalVisual.classList.add('is-active');
        window.setTimeout(openArchive, 420);
    });

    document.querySelectorAll('[data-close-secret]').forEach(button => {
        button.addEventListener('click', () => closeOverlay(button.closest('.secret-overlay')));
    });

    [terminal, archive].forEach(overlay => {
        overlay.addEventListener('click', event => {
            if (event.target === overlay) closeOverlay(overlay);
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeOverlay(terminal);
            closeOverlay(archive);
            lightbox?.classList.remove('is-open');
            lightbox?.setAttribute('aria-hidden', 'true');
        }
        if ((event.key === '`' || event.key === '~') && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
            event.preventDefault();
            openTerminal();
        }
    });

    document.querySelectorAll('[data-archive-image]').forEach(button => {
        button.addEventListener('click', () => {
            if (!lightbox || !lightboxImage) return;
            lightboxImage.src = button.dataset.archiveImage;
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
        });
    });

    const closeLightbox = () => {
        lightbox?.classList.remove('is-open');
        lightbox?.setAttribute('aria-hidden', 'true');
        if (lightboxImage) lightboxImage.src = '';
    };
    document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });

    const commands = {
        help: () => {
            addTerminalLine('ДОСТУПНЫЕ КОМАНДЫ:', 'terminal-muted');
            addTerminalLine('help — список команд');
            addTerminalLine('archive — открыть цифровой архив');
            addTerminalLine('portal — перейти к порталу');
            addTerminalLine('history — открыть хронологию');
            addTerminalLine("status — профиль NYAN ID и достижения");
            addTerminalLine("scan — поиск скрытых фрагментов сигнала");
            addTerminalLine("glitch — глитч-импульс интерфейса");
            addTerminalLine("tracks — перейти к дискографии");
            addTerminalLine("core — расшифровать ядро (нужны 4 сигнала)");
            addTerminalLine("warp — гиперпрыжок частиц");
            addTerminalLine("theme — сменить тему (violet / mint / amber)");
            addTerminalLine("audio — включить или выключить звук");
            addTerminalLine("decrypt — открыть зашифрованные файлы");
            addTerminalLine('clear — очистить экран терминала');
            addTerminalLine('exit — закрыть терминал');
        },
        archive: () => { addTerminalLine('Загрузка локального архива...'); openArchive(); },
        decrypt: () => {
    addTerminalLine("Расшифрованный сектор обнаружен...");
    document.dispatchEvent(
        new CustomEvent("nyan:open-encrypted")
    );
},
        portal: () => { addTerminalLine('Координаты портала найдены.'); closeOverlay(terminal); document.getElementById('portal')?.scrollIntoView({ behavior: 'smooth' }); },
        history: () => { addTerminalLine('Переход к хронологии проекта.'); closeOverlay(terminal); document.getElementById('chronology')?.scrollIntoView({ behavior: 'smooth' }); },
        status: () => {
            document.dispatchEvent(new CustomEvent("nyan:terminal-status", {
                detail: { addLine: addTerminalLine }
            }));
        },
        whoami: () => {
            document.dispatchEvent(new CustomEvent("nyan:terminal-status", {
                detail: { addLine: addTerminalLine }
            }));
        },
        scan: () => {
            document.dispatchEvent(new CustomEvent("nyan:terminal-scan", {
                detail: { addLine: addTerminalLine }
            }));
        },
        glitch: () => {
            addTerminalLine("Инициализация глитч-импульса...", "terminal-muted");
            document.body.classList.remove("interface-glitch");
            void document.body.offsetWidth;
            document.body.classList.add("interface-glitch");
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "portal" } }));
            window.setTimeout(() => document.body.classList.remove("interface-glitch"), 1600);
        },
        tracks: () => {
            addTerminalLine("Переход к разделу релизов...");
            closeOverlay(terminal);
            document.getElementById("discography")?.scrollIntoView({ behavior: "smooth" });
        },
        core: () => {
            document.dispatchEvent(new CustomEvent("nyan:terminal-core", {
                detail: { addLine: addTerminalLine }
            }));
        },
        warp: () => {
            addTerminalLine("WARP DRIVE // ГИПЕРПРЫЖОК АКТИВИРОВАН.", "terminal-muted");
            closeOverlay(terminal);
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "portal" } }));
            window.dispatchEvent(new CustomEvent("nyan:warp"));
        },
        theme: (arg = "") => {
            document.dispatchEvent(new CustomEvent("nyan:terminal-theme", {
                detail: { arg, addLine: addTerminalLine }
            }));
        },
        audio: () => {
            document.dispatchEvent(new CustomEvent("nyan:toggle-audio", {
                detail: { addLine: addTerminalLine }
            }));
        },
        clear: () => { terminalOutput.replaceChildren(); },
        exit: () => closeOverlay(terminal)
    };

    const cmdHistory = [];
    let historyIdx = -1;

    terminalInput?.addEventListener('keydown', event => {
        if (event.key === 'ArrowUp') {
            if (cmdHistory.length === 0) return;
            event.preventDefault();
            historyIdx = historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
            terminalInput.value = cmdHistory[historyIdx];
        } else if (event.key === 'ArrowDown') {
            if (historyIdx === -1) return;
            event.preventDefault();
            historyIdx += 1;
            if (historyIdx >= cmdHistory.length) {
                historyIdx = -1;
                terminalInput.value = '';
            } else {
                terminalInput.value = cmdHistory[historyIdx];
            }
        } else if (event.key === 'Tab') {
            event.preventDefault();
            const val = terminalInput.value.trim().toLowerCase();
            if (!val) return;
            const match = Object.keys(commands).find(c => c.startsWith(val));
            if (match) terminalInput.value = match;
        }
    });

    terminalForm?.addEventListener('submit', event => {
        event.preventDefault();
        const raw = terminalInput.value.trim();
        if (!raw) return;
        cmdHistory.push(raw);
        historyIdx = -1;
        const [cmd, ...args] = raw.toLowerCase().split(/\s+/);
        addTerminalLine(`visitor@nyan:~$ ${raw}`, 'terminal-muted');
        if (commands[cmd]) commands[cmd](args.join(' '));
        else addTerminalLine(`Команда не найдена: ${cmd}. Введи help.`, 'terminal-muted');
        terminalInput.value = '';
    });
})();


// =========================================
// NYAN SPACE STATION — PHASE 01
// Navigation to existing sections and secret systems
// =========================================
(() => {
    const consoleMessage = document.getElementById("station-console-message");
    const stationButtons = document.querySelectorAll("[data-station-target], [data-station-action]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const messages = {
        discography: "ROUTE FOUND // MUSIC PLANETS — ОТКРЫВАЮ ДИСКОГРАФИЮ.",
        visuals: "ROUTE FOUND // ART GALLERY — ОТКРЫВАЮ ВИЗУАЛЬНУЮ КОЛЛЕКЦИЮ.",
        history: "ROUTE FOUND // HISTORY CORE — ОТКРЫВАЮ ИСТОРИЮ ПРОЕКТА.",
        links: "ROUTE FOUND // TRANSMISSION — ОТКРЫВАЮ ОФИЦИАЛЬНЫЕ ПЛОЩАДКИ."
    };

    stationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.stationTarget;
            const action = button.dataset.stationAction;

            if (targetId) {
                const target = document.getElementById(targetId);
                if (!target) return;
                if (consoleMessage) consoleMessage.textContent = messages[targetId] || "ROUTE FOUND // ПЕРЕХОД ВЫПОЛНЯЕТСЯ.";
                target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
                return;
            }

            if (action === "archive") {
                if (consoleMessage) consoleMessage.textContent = "ARCHIVE MODULE // ВОССТАНОВЛЕНИЕ ФАЙЛОВ...";
                document.getElementById("digital-archive")?.classList.add("is-open");
                document.getElementById("digital-archive")?.setAttribute("aria-hidden", "false");
                document.body.classList.add("secret-open");
            }

            if (action === "terminal") {
                if (consoleMessage) consoleMessage.textContent = "ROOT ACCESS // СЕКРЕТНЫЙ ТЕРМИНАЛ ГОТОВ.";
                document.getElementById("secret-terminal")?.classList.add("is-open");
                document.getElementById("secret-terminal")?.setAttribute("aria-hidden", "false");
                document.body.classList.add("secret-open");
                window.setTimeout(() => document.getElementById("terminal-input")?.focus(), 220);
            }
        });
    });
})();
// =========================================================
// NYAN SPACE STATION — PHASE 02
// ENCRYPTED FILES SYSTEM
// =========================================================

(() => {
    "use strict";

    // Ключи сохранения прогресса
    const STORAGE_KEY = "nyanEncryptedFilesProgress";
    const ACHIEVEMENT_KEY = "nyanCryptographerUnlocked";

    const overlay = document.getElementById("encrypted-files");

    if (!overlay) {
        console.warn("ENCRYPTED FILES: окно не найдено.");
        return;
    }

    // Основные элементы
const answerInput = document.getElementById("encrypted-answer");
const answerForm = document.getElementById("encrypted-answer-form");
const feedback = document.getElementById("encrypted-feedback");
const progressFill = document.getElementById("encrypted-progress-fill");
const progressTrack = document.getElementById("encrypted-progress");

const progressValue =
    document.getElementById("encrypted-progress-label");

const achievement =
    document.getElementById("encrypted-complete");

const resetButton =
    document.getElementById("encrypted-reset");

const puzzleCards = [
    ...overlay.querySelectorAll(".encrypted-file-tab")
];

const challengeQuestion =
    document.getElementById("encrypted-puzzle-description");

const challengeTitle =
    document.getElementById("encrypted-puzzle-title");

const challengeHint =
    document.getElementById("encrypted-hint");

const challengeLabel =
    document.getElementById("encrypted-file-index");

const cipherElement =
    document.getElementById("encrypted-cipher");

    // Загадки
    const puzzles = [
    {
        code: "ALNA",
        answer: "NYAN",
        title: "НЕИЗВЕСТНЫЙ СИГНАЛ",
        question: "Первое сообщение зашифровано с помощью ROT13.",
        hint: "Каждая буква заменена на букву, находящуюся на 13 позиций дальше в английском алфавите."
    },
    {
        code: "3PM",
        answer: "MP3",
        title: "ПОТЕРЯННЫЙ ФОРМАТ",
        question: "Восстанови правильный порядок символов.",
        hint: "Попробуй прочитать сообщение справа налево."
    },
    {
        code: "TQBDF",
        answer: "SPACE",
        title: "ПОСЛЕДНЯЯ КООРДИНАТА",
        question: "Расшифруй последнее сообщение.",
        hint: "Каждая буква сдвинута на одну позицию вперёд. Верни её на одну позицию назад."
    }
];

    let currentPuzzle = 0;
    let completed = [];

    // Загрузка прогресса
    function loadProgress() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (Array.isArray(saved)) {
                completed = saved.filter(
                    value => Number.isInteger(value) &&
                    value >= 0 &&
                    value < puzzles.length
                );
            }
        } catch (error) {
            completed = [];
            console.warn("Не удалось загрузить прогресс:", error);
        }
    }

    // Сохранение прогресса
    function saveProgress() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }

    // Открытие окна
    function openEncryptedFiles() {
        overlay.classList.add("is-open");
        overlay.setAttribute("aria-hidden", "false");
        document.body.classList.add("secret-open");

        renderInterface();

        window.setTimeout(() => {
            answerInput?.focus();
        }, 250);
    }

    // Закрытие окна
    function closeEncryptedFiles() {
        overlay.classList.remove("is-open");
        overlay.setAttribute("aria-hidden", "true");

        if (!document.querySelector(".secret-overlay.is-open") &&
            !document.querySelector("#encrypted-files.is-open")) {
            document.body.classList.remove("secret-open");
        }
    }

    // Выбор следующей незавершённой загадки
    function getNextPuzzle() {
        const next = puzzles.findIndex(
            (_, index) => !completed.includes(index)
        );

        return next === -1 ? puzzles.length - 1 : next;
    }

    // Обновление интерфейса
    function renderInterface() {
        currentPuzzle = getNextPuzzle();

        const puzzle = puzzles[currentPuzzle];

        if (challengeQuestion) {
            challengeQuestion.textContent = puzzle.question;
        }

        if (challengeHint) {
            challengeHint.textContent = puzzle.hint;
        }

        if (challengeLabel) {
            challengeLabel.textContent = `FILE_00${currentPuzzle + 1} / ENCRYPTION 0${currentPuzzle + 1}`;
        }

        if (challengeTitle) {
            challengeTitle.textContent = puzzle.title;
        }

        if (cipherElement) {
            cipherElement.textContent = puzzle.code;
        }

        if (answerInput) {
            answerInput.value = "";
            answerInput.disabled = completed.length === puzzles.length;
        }

        const submitButton = answerForm?.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = completed.length === puzzles.length;
        }

        if (feedback) {
            feedback.textContent = completed.length === puzzles.length
                ? "Все файлы успешно расшифрованы."
                : "Ожидание ответа...";
            feedback.className = "encrypted-feedback";
        }

        updateProgress();
        updatePuzzleCards();
        updateAchievement();
    }

    // Обновление прогресса
    function updateProgress() {
        const percent = (completed.length / puzzles.length) * 100;

        if (progressFill) {
            progressFill.style.width = `${percent}%`;
        }

        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", String(completed.length));
        }

        if (progressValue) {
            progressValue.textContent =
                `${completed.length} / ${puzzles.length} FILES RESTORED`;
        }
    }

    // Обновление карточек
    function updatePuzzleCards() {
        puzzleCards.forEach((card, index) => {
            card.classList.toggle(
                "is-complete",
                completed.includes(index)
            );

            card.classList.toggle(
                "is-current",
                index === currentPuzzle &&
                completed.length !== puzzles.length
            );

            const status = card.querySelector("small");

            if (status) {
                status.textContent = completed.includes(index)
                    ? "RESTORED"
                    : index === currentPuzzle
                        ? "AWAITING DECRYPTION"
                        : "LOCKED";
            }
        });
    }

    // Проверка награды
    function updateAchievement() {
        if (!achievement) return;

        const finished = completed.length === puzzles.length;

        achievement.hidden = !finished;
        achievement.classList.toggle("is-visible", finished);

        if (finished && !localStorage.getItem(ACHIEVEMENT_KEY)) {
            localStorage.setItem(ACHIEVEMENT_KEY, "true");

            window.dispatchEvent(
                new CustomEvent("nyan:achievement", {
                    detail: {
                        id: "cryptographer",
                        title: "NYAN CRYPTOGRAPHER"
                    }
                })
            );
        }
    }

    // Проверка ответа
    answerForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!answerInput || completed.length === puzzles.length) {
            return;
        }

        const answer = answerInput.value
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "");

        const correctAnswer = puzzles[currentPuzzle].answer;

        if (answer === correctAnswer) {
            if (!completed.includes(currentPuzzle)) {
                completed.push(currentPuzzle);
            }

            saveProgress();

            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "success" } }));

            if (feedback) {
                feedback.textContent = "✓ ФАЙЛ УСПЕШНО РАСШИФРОВАН.";
                feedback.className =
                    "encrypted-feedback is-success";
            }

            updateProgress();
            updatePuzzleCards();
            updateAchievement();

            if (completed.length < puzzles.length) {
                window.setTimeout(() => {
                    renderInterface();
                }, 900);
            } else {
                if (answerInput) answerInput.disabled = true;

                const submitButton = answerForm.querySelector(
                    'button[type="submit"]'
                );

                if (submitButton) submitButton.disabled = true;
            }

        } else {
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "error" } }));

            if (feedback) {
                feedback.textContent =
                    "✕ НЕВЕРНЫЙ КОД. ПОПРОБУЙ ЕЩЁ РАЗ.";
                feedback.className =
                    "encrypted-feedback is-error";
            }

            answerInput.select();
        }
    });

    // Сброс прогресса
    resetButton?.addEventListener("click", () => {
        const confirmed = window.confirm(
            "Ты действительно хочешь сбросить весь прогресс?"
        );

        if (!confirmed) return;

        completed = [];

        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(ACHIEVEMENT_KEY);

        renderInterface();
    });

    // Закрытие кнопкой
    overlay.querySelectorAll("[data-close-secret]").forEach(button => {
        button.addEventListener("click", closeEncryptedFiles);
    });

    // Закрытие нажатием на фон
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeEncryptedFiles();
        }
    });

    // Escape
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && overlay.classList.contains("is-open")) {
            closeEncryptedFiles();
        }
    });

    // Кнопка станции
    document.querySelectorAll('[data-station-action="encrypted"]').forEach(button => {
        button.addEventListener("click", () => {
            const message = document.getElementById(
                "station-console-message"
            );

            if (message) {
                message.textContent =
                    "CLASSIFIED DATA // ОТКРЫВАЮ ЗАШИФРОВАННЫЕ ФАЙЛЫ.";
            }

            openEncryptedFiles();
        });
    });

    // Загрузка сохранённого прогресса
    loadProgress();
    renderInterface();

    // Терминальный доступ
    document.addEventListener("nyan:open-encrypted", openEncryptedFiles);

    console.log("ENCRYPTED FILES SYSTEM: ONLINE");
})();

// =========================================================
// NYAN SPACE STATION — PHASE 03
// NYAN ID & ACHIEVEMENTS SYSTEM
// =========================================================
(() => {
    "use strict";

    const PROFILE_KEY = "nyanUniverseProfile";

    const ACHIEVEMENTS = [
        {
            id: "station_online",
            icon: "◎",
            title: "FIRST CONTACT",
            description: "Активировать любой модуль NYAN SPACE STATION."
        },
        {
            id: "portal_traveler",
            icon: "✦",
            title: "PORTAL TRAVELER",
            description: "Открыть цифровой архив через портал или станцию."
        },
        {
            id: "terminal_access",
            icon: "⌘",
            title: "ROOT ACCESS",
            description: "Обнаружить и открыть скрытый терминал."
        },
        {
            id: "cosmic_mode",
            icon: "✧",
            title: "COSMIC RESONANCE",
            description: "Активировать секретный космический эффект на планете."
        },
        {
            id: "art_collector",
            icon: "▧",
            title: "ART OBSERVER",
            description: "Рассмотреть все 9 работ в галерее артов."
        },
        {
            id: "cryptographer",
            icon: "⌁",
            title: "NYAN CRYPTOGRAPHER",
            description: "Расшифровать все три секретных файла."
        },
        {
            id: "music_listener",
            icon: "♫",
            title: "SIGNAL TUNER",
            description: "Перейти на официальную страницу релиза или соцсети проекта."
        },
        {
            id: "terminal_master",
            icon: "▸",
            title: "SYSTEM COMMANDER",
            description: "Проверить статус профиля командой status в терминале."
        },
        {
            id: "signal_hunter",
            icon: "⌖",
            title: "SIGNAL HUNTER",
            description: "Собрать все 4 скрытых фрагмента сигнала на странице."
        }
    ];

    const modal = document.getElementById("nyan-id-modal");
    const openBtn = document.getElementById("open-nyan-id");
    const callsignEl = document.getElementById("nyan-id-callsign");
    const rankEl = document.getElementById("nyan-id-rank");
    const statsEl = document.getElementById("nyan-id-stats");
    const progressFillEl = document.getElementById("nyan-id-progress-fill");

    const modalRankEl = document.getElementById("nyan-id-modal-rank");
    const modalCountEl = document.getElementById("nyan-id-modal-count");
    const modalFillEl = document.getElementById("nyan-id-modal-fill");
    const gridEl = document.getElementById("achievements-grid");
    const formEl = document.getElementById("nyan-id-form");
    const inputEl = document.getElementById("nyan-callsign-input");
    const resetEl = document.getElementById("nyan-id-reset");

    if (!modal || !gridEl) return;

    let profile = {
        callsign: "EXPLORER",
        unlocked: [],
        viewedArts: []
    };

    const toastQueue = [];
    let toastBusy = false;

    function getRank(count) {
        if (count >= 7) return "ROOT";
        if (count >= 5) return "CRYPTOGRAPHER";
        if (count >= 2) return "EXPLORER";
        return "VISITOR";
    }

    function loadProfile() {
        try {
            const raw = JSON.parse(localStorage.getItem(PROFILE_KEY));
            if (raw && typeof raw === "object") {
                if (typeof raw.callsign === "string" && raw.callsign.trim()) {
                    profile.callsign = raw.callsign.trim().slice(0, 16);
                }
                if (Array.isArray(raw.unlocked)) {
                    profile.unlocked = raw.unlocked.filter(id =>
                        ACHIEVEMENTS.some(a => a.id === id)
                    );
                }
                if (Array.isArray(raw.viewedArts)) {
                    profile.viewedArts = raw.viewedArts;
                }
            }
        } catch {
            // Keep defaults if localStorage is unavailable or malformed.
        }

        if (localStorage.getItem("nyanCryptographerUnlocked") === "true" &&
            !profile.unlocked.includes("cryptographer")) {
            profile.unlocked.push("cryptographer");
        }
    }

    function saveProfile() {
        try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        } catch {
            // Ignore storage quota errors.
        }
    }

    function showNextToast() {
        if (toastBusy || toastQueue.length === 0) return;
        toastBusy = true;
        const item = toastQueue.shift();

        const toast = document.createElement("div");
        toast.className = "achievement-toast";
        toast.innerHTML = `
            <span class="achievement-toast-icon">${item.icon}</span>
            <div class="achievement-toast-copy">
                <small>ДОСТИЖЕНИЕ ОТКРЫТО</small>
                <strong>${item.title}</strong>
            </div>
        `;
        document.body.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
            toastBusy = false;
            showNextToast();
        }, 2800);
    }

    function unlock(id) {
        const ach = ACHIEVEMENTS.find(a => a.id === id);
        if (!ach || profile.unlocked.includes(id)) return;

        profile.unlocked.push(id);
        saveProfile();
        renderProfile();

        toastQueue.push(ach);
        showNextToast();
    }

    function renderProfile() {
        const count = profile.unlocked.length;
        const total = ACHIEVEMENTS.length;
        const rank = getRank(count);
        const percent = (count / total) * 100;

        if (callsignEl) callsignEl.textContent = profile.callsign;
        if (rankEl) rankEl.textContent = rank;
        if (statsEl) statsEl.textContent = `${count} / ${total} ДОСТИЖЕНИЙ`;
        if (progressFillEl) progressFillEl.style.width = `${percent}%`;

        if (modalRankEl) modalRankEl.textContent = rank;
        if (modalCountEl) modalCountEl.textContent = `${count} / ${total} UNLOCKED`;
        if (modalFillEl) modalFillEl.style.width = `${percent}%`;
        if (inputEl && document.activeElement !== inputEl) {
            inputEl.value = profile.callsign;
        }

        gridEl.replaceChildren();
        ACHIEVEMENTS.forEach(ach => {
            const isUnlocked = profile.unlocked.includes(ach.id);
            const card = document.createElement("article");
            card.className = `achievement-card${isUnlocked ? " is-unlocked" : ""}`;
            card.innerHTML = `
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-info">
                    <h4>${ach.title}</h4>
                    <p>${ach.description}</p>
                    <span>${isUnlocked ? "UNLOCKED" : "LOCKED"}</span>
                </div>
            `;
            gridEl.appendChild(card);
        });
    }

    function openModal() {
        renderProfile();
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("secret-open");
    }

    function closeModal() {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        if (!document.querySelector(".secret-overlay.is-open")) {
            document.body.classList.remove("secret-open");
        }
    }

    openBtn?.addEventListener("click", openModal);
    modal.querySelectorAll("[data-close-secret]").forEach(btn => {
        btn.addEventListener("click", closeModal);
    });
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && modal.classList.contains("is-open")) {
            closeModal();
        }
    });

    formEl?.addEventListener("submit", event => {
        event.preventDefault();
        const next = inputEl?.value.trim().toUpperCase().slice(0, 16);
        if (!next) return;
        profile.callsign = next;
        saveProfile();
        renderProfile();
    });

    resetEl?.addEventListener("click", () => {
        if (!window.confirm("Сбросить профиль NYAN ID и все достижения?")) return;
        profile = { callsign: "EXPLORER", unlocked: [], viewedArts: [] };
        saveProfile();
        renderProfile();
    });

    // Track site interactions for achievements
    document.querySelectorAll("[data-station-target], [data-station-action]").forEach(btn => {
        btn.addEventListener("click", () => {
            unlock("station_online");
            if (btn.dataset.stationAction === "archive") unlock("portal_traveler");
            if (btn.dataset.stationAction === "terminal") unlock("terminal_access");
        });
    });

    document.getElementById("portal-open-archive")?.addEventListener("click", () => unlock("portal_traveler"));
    document.getElementById("portal-activate")?.addEventListener("click", () => unlock("portal_traveler"));

    document.querySelectorAll(".nyan-art-card[data-archive-image]").forEach(btn => {
        btn.addEventListener("click", () => {
            const img = btn.dataset.archiveImage;
            if (img && !profile.viewedArts.includes(img)) {
                profile.viewedArts.push(img);
                saveProfile();
            }
            if (profile.viewedArts.length >= 9) {
                unlock("art_collector");
            }
        });
    });

    document.querySelectorAll('a[href^="https://"]').forEach(link => {
        link.addEventListener("click", () => unlock("music_listener"));
    });

    const bodyObserver = new MutationObserver(() => {
        if (document.body.classList.contains("cosmic-easter-egg")) {
            unlock("cosmic_mode");
        }
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    const terminalEl = document.getElementById("secret-terminal");
    if (terminalEl) {
        const termObserver = new MutationObserver(() => {
            if (terminalEl.classList.contains("is-open")) {
                unlock("terminal_access");
            }
        });
        termObserver.observe(terminalEl, { attributes: true, attributeFilter: ["class"] });
    }

    window.addEventListener("nyan:achievement", event => {
        if (event.detail?.id) unlock(event.detail.id);
    });

    document.addEventListener("nyan:terminal-status", event => {
        const addLine = event.detail?.addLine;
        unlock("terminal_master");
        if (typeof addLine === "function") {
            const count = profile.unlocked.length;
            addLine(`NYAN ID: ${profile.callsign} // RANK: ${getRank(count)}`, "terminal-muted");
            addLine(`ДОСТИЖЕНИЯ: ${count} / ${ACHIEVEMENTS.length} | АРТЫ: ${profile.viewedArts.length} / 9`);
        }
    });

    loadProfile();
    renderProfile();
})();


// =========================================================
// NYAN SPACE STATION — PHASE 04
// WEB AUDIO API SOUND DESIGN
// =========================================================
(() => {
    "use strict";

    const AUDIO_KEY = "nyanAudioEnabled";
    const toggleBtn = document.getElementById("audio-toggle");
    const labelEl = toggleBtn?.querySelector(".audio-label");

    let audioCtx = null;
    let enabled = localStorage.getItem(AUDIO_KEY) === "true";

    function ensureContext() {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function playTone({ freq, endFreq, duration = 0.08, type = "sine", gain = 0.05, delay = 0 }) {
        if (!enabled) return;
        const ctx = ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) {
            osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }

        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.exponentialRampToValueAtTime(gain, now + 0.01);
        amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(amp);
        amp.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    const sounds = {
        click: () => {
            playTone({ freq: 740, endFreq: 1120, duration: 0.045, type: "triangle", gain: 0.04 });
        },
        terminal: () => {
            playTone({ freq: 520, endFreq: 660, duration: 0.04, type: "square", gain: 0.025 });
        },
        portal: () => {
            playTone({ freq: 140, endFreq: 420, duration: 0.34, type: "sawtooth", gain: 0.035 });
            playTone({ freq: 280, endFreq: 620, duration: 0.3, type: "sine", gain: 0.04, delay: 0.04 });
        },
        success: () => {
            playTone({ freq: 587.33, duration: 0.09, type: "sine", gain: 0.045, delay: 0 });
            playTone({ freq: 880, duration: 0.11, type: "sine", gain: 0.045, delay: 0.07 });
            playTone({ freq: 1174.66, duration: 0.16, type: "triangle", gain: 0.04, delay: 0.14 });
        },
        error: () => {
            playTone({ freq: 220, endFreq: 130, duration: 0.16, type: "sawtooth", gain: 0.035 });
        }
    };

    function updateToggleUI() {
        if (!toggleBtn) return;
        toggleBtn.classList.toggle("is-on", enabled);
        toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
        if (labelEl) {
            labelEl.textContent = enabled ? "AUDIO: ON" : "AUDIO: OFF";
        }
    }

    function setEnabled(next) {
        enabled = Boolean(next);
        try {
            localStorage.setItem(AUDIO_KEY, String(enabled));
        } catch {
            // Ignore storage errors.
        }
        updateToggleUI();
        if (enabled) {
            ensureContext();
            sounds.success();
        }
    }

    toggleBtn?.addEventListener("click", () => {
        setEnabled(!enabled);
    });

    // Bind UI sounds
    document.querySelectorAll("[data-station-target], [data-station-action], #open-nyan-id, .nyan-art-card, .archive-item").forEach(el => {
        el.addEventListener("click", () => sounds.click());
    });

    document.getElementById("portal-activate")?.addEventListener("click", () => sounds.portal());
    document.getElementById("portal-open-archive")?.addEventListener("click", () => sounds.portal());
    document.getElementById("terminal-form")?.addEventListener("submit", () => sounds.terminal());

    window.addEventListener("nyan:sound", event => {
        const fn = sounds[event.detail?.type];
        if (fn) fn();
    });

    window.addEventListener("nyan:achievement", () => sounds.success());

    document.addEventListener("nyan:toggle-audio", event => {
        setEnabled(!enabled);
        const addLine = event.detail?.addLine;
        if (typeof addLine === "function") {
            addLine(`AUDIO SYSTEM: ${enabled ? "ONLINE" : "MUTED"}`, "terminal-muted");
        }
    });

    updateToggleUI();
})();


// =========================================================
// NYAN SPACE STATION — PHASE 05
// ART SCANNER & SIGNAL FRAGMENTS
// =========================================================
(() => {
    "use strict";

    const SIGNALS_KEY = "nyanSignalFragments";
    const SIGNAL_LOCATIONS = {
        "sig-01": "02 / ИСТОРИЯ ПРОЕКТА",
        "sig-02": "03 / ХРОНОЛОГИЯ",
        "sig-03": "07 / ЦИТАТЫ",
        "sig-04": "FOOTER / НИЖНИЙ СЕКТОР"
    };

    let collected = [];
    try {
        const saved = JSON.parse(localStorage.getItem(SIGNALS_KEY));
        if (Array.isArray(saved)) {
            collected = saved.filter(id => id in SIGNAL_LOCATIONS);
        }
    } catch {
        collected = [];
    }

    function saveSignals() {
        try {
            localStorage.setItem(SIGNALS_KEY, JSON.stringify(collected));
        } catch {
            // Ignore storage errors.
        }
    }

    function showToast(text) {
        const toast = document.createElement("div");
        toast.className = "secret-toast";
        toast.textContent = text;
        document.body.appendChild(toast);
        window.setTimeout(() => toast.remove(), 2800);
    }

    const fragmentButtons = document.querySelectorAll(".signal-fragment[data-signal-id]");
    fragmentButtons.forEach(btn => {
        const id = btn.dataset.signalId;
        if (collected.includes(id)) {
            btn.classList.add("is-collected");
        }

        btn.addEventListener("click", () => {
            if (collected.includes(id)) return;
            collected.push(id);
            saveSignals();
            btn.classList.add("is-collected");
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "success" } }));

            const total = Object.keys(SIGNAL_LOCATIONS).length;
            if (collected.length >= total) {
                showToast("✦ ВСЕ СИГНАЛЫ СОБРАНЫ (4/4)! ВВЕДИ В ТЕРМИНАЛЕ: core");
                window.dispatchEvent(new CustomEvent("nyan:achievement", {
                    detail: { id: "signal_hunter" }
                }));
            } else {
                showToast(`✦ СИГНАЛ СОБРАН: ${collected.length} / ${total}`);
            }
        });
    });

    document.addEventListener("nyan:terminal-scan", event => {
        const addLine = event.detail?.addLine;
        if (typeof addLine !== "function") return;

        const missing = Object.entries(SIGNAL_LOCATIONS).filter(([id]) => !collected.includes(id));
        if (missing.length === 0) {
            addLine("SCAN COMPLETE: 4 / 4 ФРАГМЕНТА СИГНАЛА СОБРАНЫ.", "terminal-muted");
            addLine("Доступна секретная команда: core");
        } else {
            addLine(`НАЙДЕНО СИГНАЛОВ: ${collected.length} / 4`, "terminal-muted");
            addLine(`БЛИЖАЙШИЙ НЕОБНАРУЖЕННЫЙ СИГНАЛ: ${missing[0][1]}`);
        }
    });

    document.addEventListener("nyan:terminal-core", event => {
        const addLine = event.detail?.addLine;
        if (typeof addLine !== "function") return;

        if (collected.length < Object.keys(SIGNAL_LOCATIONS).length) {
            addLine(`ДОСТУП ЗАПРЕЩЁН: СОБЕРИ ВСЕ 4 СИГНАЛА (${collected.length} / 4).`, "terminal-muted");
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "error" } }));
            return;
        }

        window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "portal" } }));
        addLine("NYAN CORE TRANSMISSION // DECRYPTED:", "terminal-muted");
        addLine("«Виртуальный сигнал стабилен. Добро пожаловать на уровень ROOT, исследователь.»");
    });

    // ART SCANNER IN LIGHTBOX
    const stage = document.getElementById("lightbox-stage");
    const scanBtn = document.getElementById("lightbox-scan-btn");
    const imgEl = document.getElementById("lightbox-image");
    const nameEl = document.getElementById("scan-file-name");
    const formatEl = document.getElementById("scan-file-format");
    const resEl = document.getElementById("scan-file-res");
    const sectorEl = document.getElementById("scan-file-sector");
    const paletteEl = document.getElementById("scan-palette");

    function extractPalette(img) {
        if (!paletteEl) return;
        paletteEl.replaceChildren();
        const fallback = ["#a94cff", "#f05cff", "#5c8cff", "#83ffc1"];

        try {
            const c = document.createElement("canvas");
            const ctx = c.getContext("2d");
            c.width = 16;
            c.height = 16;
            ctx.drawImage(img, 0, 0, 16, 16);
            const data = ctx.getImageData(0, 0, 16, 16).data;
            const samples = [
                [data[0], data[1], data[2]],
                [data[64], data[65], data[66]],
                [data[140], data[141], data[142]],
                [data[220], data[221], data[222]]
            ].map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`);

            samples.forEach(color => {
                const sw = document.createElement("span");
                sw.className = "scanner-swatch";
                sw.style.background = color;
                sw.title = color;
                paletteEl.appendChild(sw);
            });
        } catch {
            fallback.forEach(color => {
                const sw = document.createElement("span");
                sw.className = "scanner-swatch";
                sw.style.background = color;
                paletteEl.appendChild(sw);
            });
        }
    }

    function updateScannerData() {
        if (!imgEl || !imgEl.getAttribute("src")) return;
        const src = imgEl.getAttribute("src");
        const filename = src.split("/").pop() || "object";
        const ext = (filename.split(".").pop() || "img").toUpperCase();

        if (nameEl) nameEl.textContent = filename;
        if (formatEl) formatEl.textContent = ext;
        if (sectorEl) {
            sectorEl.textContent = filename.includes("nyan-art")
                ? "ART COLLECTION"
                : filename.includes("cover")
                    ? "DISCOGRAPHY"
                    : "VISUAL ARCHIVE";
        }
        if (resEl) {
            resEl.textContent = imgEl.naturalWidth
                ? `${imgEl.naturalWidth} × ${imgEl.naturalHeight}`
                : "LOADING...";
        }
        if (imgEl.complete && imgEl.naturalWidth) {
            extractPalette(imgEl);
        }
    }

    imgEl?.addEventListener("load", () => {
        if (stage?.classList.contains("is-scanning")) {
            updateScannerData();
        }
    });

    scanBtn?.addEventListener("click", () => {
        if (!stage) return;
        const active = stage.classList.toggle("is-scanning");
        scanBtn.classList.toggle("is-active", active);
        scanBtn.setAttribute("aria-pressed", active ? "true" : "false");
        window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "click" } }));
        if (active) updateScannerData();
    });

    document.getElementById("lightbox-close")?.addEventListener("click", () => {
        stage?.classList.remove("is-scanning");
        scanBtn?.classList.remove("is-active");
        scanBtn?.setAttribute("aria-pressed", "false");
    });
})();


// =========================================================
// NYAN SPACE STATION — PHASE 07
// THEMES, RELEASE PLANETS MODAL, AMBIENT SYNTH & COMPASS
// =========================================================
(() => {
    "use strict";

    // 1. THEME SWITCHER
    const THEME_KEY = "nyanTheme";
    const themeBtns = document.querySelectorAll(".nyan-theme-btn[data-theme-choice]");
    const themeStatusEl = document.getElementById("nyan-theme-status");
    const THEME_NAMES = {
        violet: "CYBER VIOLET",
        mint: "MINT MATRIX",
        amber: "SOLAR AMBER"
    };

    function getUnlockedCount() {
        try {
            const p = JSON.parse(localStorage.getItem("nyanUniverseProfile"));
            return Array.isArray(p?.unlocked) ? p.unlocked.length : 0;
        } catch {
            return 0;
        }
    }

    function applyTheme(name, persist = true) {
        const valid = name in THEME_NAMES ? name : "violet";
        if (valid === "violet") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", valid);
        }
        if (persist) {
            try { localStorage.setItem(THEME_KEY, valid); } catch {}
        }
        if (themeStatusEl) themeStatusEl.textContent = THEME_NAMES[valid];
        themeBtns.forEach(btn => {
            btn.classList.toggle("is-active", btn.dataset.themeChoice === valid);
        });
    }

    function refreshThemeLocks() {
        const count = getUnlockedCount();
        themeBtns.forEach(btn => {
            const minRank = Number(btn.dataset.minRank || 0);
            const locked = count < minRank;
            btn.classList.toggle("is-locked", locked);
            btn.disabled = locked;
        });
    }

    themeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            if (btn.disabled) return;
            applyTheme(btn.dataset.themeChoice);
            window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "click" } }));
        });
    });

    document.getElementById("open-nyan-id")?.addEventListener("click", refreshThemeLocks);
    window.addEventListener("nyan:achievement", refreshThemeLocks);

    document.addEventListener("nyan:terminal-theme", event => {
        const { arg, addLine } = event.detail || {};
        const choice = (arg || "").trim().toLowerCase();
        if (!choice) {
            addLine("Доступные темы: violet, mint, amber. Пример: theme mint", "terminal-muted");
            return;
        }
        if (!(choice in THEME_NAMES)) {
            addLine(`Тема не найдена: ${choice}. Выбери violet, mint или amber.`, "terminal-muted");
            return;
        }
        const count = getUnlockedCount();
        if (choice === "mint" && count < 2) {
            addLine("MINT MATRIX открывается с 2+ достижениями (ранг EXPLORER).", "terminal-muted");
            return;
        }
        if (choice === "amber" && count < 7) {
            addLine("SOLAR AMBER открывается на ранге ROOT (7+ достижений).", "terminal-muted");
            return;
        }
        applyTheme(choice);
        addLine(`ТЕМА ПРИМЕНЕНА: ${THEME_NAMES[choice]}`);
    });

    applyTheme(localStorage.getItem(THEME_KEY) || "violet", false);
    refreshThemeLocks();

    // 2. RELEASE PLANETS MODAL + AMBIENT SYNTH
    const releaseModal = document.getElementById("release-modal");
    const rImg = document.getElementById("release-modal-img");
    const rMeta = document.getElementById("release-modal-meta");
    const rTitle = document.getElementById("release-modal-title");
    const rNote = document.getElementById("release-modal-note");
    const rSector = document.getElementById("release-modal-sector");
    const synthBtn = document.getElementById("ambient-synth-btn");

    let synthCtx = null;
    let synthTimer = null;
    let synthActive = false;

    function stopAmbientSynth() {
        synthActive = false;
        if (synthTimer) {
            window.clearInterval(synthTimer);
            synthTimer = null;
        }
        if (synthBtn) {
            synthBtn.textContent = "AMBIENT SYNTH: OFF";
            synthBtn.setAttribute("aria-pressed", "false");
        }
    }

    function playSynthStep(noteFreq) {
        if (!synthActive) return;
        if (!synthCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            synthCtx = new Ctx();
        }
        if (synthCtx.state === "suspended") {
            synthCtx.resume().catch(() => {});
        }
        const now = synthCtx.currentTime;
        const osc = synthCtx.createOscillator();
        const gain = synthCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(noteFreq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(gain);
        gain.connect(synthCtx.destination);
        osc.start(now);
        osc.stop(now + 1.15);
    }

    function startAmbientSynth() {
        const notes = [220, 261.63, 329.63, 392, 440, 329.63];
        let step = 0;
        synthActive = true;
        if (synthBtn) {
            synthBtn.textContent = "AMBIENT SYNTH: ON";
            synthBtn.setAttribute("aria-pressed", "true");
        }
        playSynthStep(notes[step % notes.length]);
        synthTimer = window.setInterval(() => {
            step += 1;
            playSynthStep(notes[step % notes.length]);
        }, 900);
    }

    synthBtn?.addEventListener("click", () => {
        if (synthActive) stopAmbientSynth();
        else startAmbientSynth();
    });

    function openReleaseModal(card) {
        if (!releaseModal) return;
        const { releaseTitle, releaseYear, releaseType, releaseCover, releaseNote } = card.dataset;
        if (rImg) {
            rImg.src = releaseCover || "";
            rImg.alt = releaseTitle || "";
        }
        if (rMeta) rMeta.textContent = `${releaseType || "SINGLE"} · ${releaseYear || ""}`;
        if (rTitle) rTitle.textContent = releaseTitle || "";
        if (rNote) rNote.textContent = releaseNote || "";
        if (rSector) rSector.textContent = `MUSIC PLANET // ${(releaseTitle || "").toUpperCase()}`;

        releaseModal.classList.add("is-open");
        releaseModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("secret-open");
        window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "click" } }));
    }

    function closeReleaseModal() {
        if (!releaseModal) return;
        stopAmbientSynth();
        releaseModal.classList.remove("is-open");
        releaseModal.setAttribute("aria-hidden", "true");
        if (!document.querySelector(".secret-overlay.is-open")) {
            document.body.classList.remove("secret-open");
        }
    }

    document.querySelectorAll(".release-card[data-release-title]").forEach(card => {
        card.addEventListener("click", () => openReleaseModal(card));
        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openReleaseModal(card);
            }
        });
    });

    releaseModal?.querySelectorAll("[data-close-secret]").forEach(btn => {
        btn.addEventListener("click", closeReleaseModal);
    });
    releaseModal?.addEventListener("click", event => {
        if (event.target === releaseModal) closeReleaseModal();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && releaseModal?.classList.contains("is-open")) {
            closeReleaseModal();
        }
    });

    // 3. SECTION COMPASS
    const compassLinks = document.querySelectorAll("#section-compass a");
    const compassMap = new Map();
    compassLinks.forEach(link => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target) compassMap.set(target, link);
    });

    if (compassMap.size > 0 && "IntersectionObserver" in window) {
        const compassObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    compassLinks.forEach(l => l.classList.remove("is-active"));
                    compassMap.get(entry.target)?.classList.add("is-active");
                }
            });
        }, { threshold: 0.35 });

        compassMap.forEach((_, sectionEl) => compassObserver.observe(sectionEl));
    }
})();


// =========================================================
// NYAN SPACE STATION — PHASE 08
// SIGNATURE MOTION, STAGGER REVEALS & MAGNETIC INTERACTION
// =========================================================
(() => {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. TOP SCROLL PROGRESS BEAM
    const progressBeam = document.getElementById("scroll-progress");
    if (progressBeam) {
        let scrollTicking = false;
        const updateBeam = () => {
            scrollTicking = false;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
            progressBeam.style.transform = `scaleX(${ratio})`;
        };

        window.addEventListener("scroll", () => {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(updateBeam);
            }
        }, { passive: true });
        updateBeam();
    }

    // 2. STAGGERED REVEAL DELAYS FOR GRIDS
    if (!reducedMotion) {
        const staggerSelectors = [
            ".history-layout .history-panel",
            ".timeline .timeline-item",
            ".release-grid .release-card",
            ".nyan-art-grid .nyan-art-card",
            ".facts-grid .fact-card",
            ".links-grid .social-card"
        ];
        staggerSelectors.forEach(sel => {
            document.querySelectorAll(sel).forEach((el, idx) => {
                el.style.transitionDelay = `${(idx % 6) * 0.07}s`;
            });
        });
    }

    // 3. MAGNETIC MICRO-INTERACTION ON PRIMARY BUTTONS (DESKTOP)
    if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.querySelectorAll(".hero-actions .button, .portal-actions .button").forEach(btn => {
            btn.addEventListener("pointermove", event => {
                const rect = btn.getBoundingClientRect();
                const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
                const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
                btn.style.transform = `translate3d(${dx}px, ${dy - 3}px, 0) scale(1.03)`;
            });
            btn.addEventListener("pointerleave", () => {
                btn.style.transform = "";
            });
        });
    }

    // 4. SPACE STATION NODE PING RIPPLE
    document.querySelectorAll(".station-node").forEach(node => {
        node.addEventListener("click", () => {
            node.classList.remove("is-pinged");
            void node.offsetWidth;
            node.classList.add("is-pinged");
        });
    });
})();


// =========================================================
// NYAN SPACE STATION — PHASE 09
// TACTILE CLICK STARLIGHT RIPPLE
// =========================================================
(() => {
    "use strict";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        if (["INPUT", "TEXTAREA"].includes(event.target?.tagName)) return;

        const ripple = document.createElement("span");
        ripple.className = "nyan-click-ripple";
        ripple.style.left = `${event.clientX}px`;
        ripple.style.top = `${event.clientY}px`;
        document.body.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    }, { passive: true });
})();


// =========================================================
// NYAN SPACE STATION — PHASE 10
// SYNTH RADIO, PNG BADGE EXPORT & BACK TO TOP
// =========================================================
(() => {
    "use strict";

    // 1. NYAN SYNTH RADIO
    const radioEl = document.getElementById("synth-radio");
    const playBtn = document.getElementById("radio-play-btn");
    const nextBtn = document.getElementById("radio-next-btn");
    const stationNameEl = document.getElementById("radio-station-name");

    const STATIONS = [
        { name: "ORBITAL CHILL", tempo: 720, type: "sine", notes: [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63] },
        { name: "CYBER PULSE", tempo: 420, type: "triangle", notes: [196, 246.94, 293.66, 392, 493.88, 392, 293.66, 246.94] },
        { name: "DEEP SPACE", tempo: 1050, type: "sine", notes: [146.83, 220, 261.63, 329.63, 293.66, 220] }
    ];

    let stationIdx = 0;
    let stepIdx = 0;
    let radioCtx = null;
    let radioTimer = null;
    let isPlaying = false;

    function playRadioNote() {
        if (!isPlaying) return;
        const st = STATIONS[stationIdx];
        const freq = st.notes[stepIdx % st.notes.length];
        stepIdx += 1;

        if (!radioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            radioCtx = new Ctx();
        }
        if (radioCtx.state === "suspended") {
            radioCtx.resume().catch(() => {});
        }

        const now = radioCtx.currentTime;
        const osc = radioCtx.createOscillator();
        const gain = radioCtx.createGain();
        osc.type = st.type;
        osc.frequency.setValueAtTime(freq, now);

        const dur = st.tempo / 1000 * 1.15;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.024, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(gain);
        gain.connect(radioCtx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.03);
    }

    function startRadio() {
        stopRadio();
        isPlaying = true;
        radioEl?.classList.add("is-playing");
        if (playBtn) {
            playBtn.textContent = "❚❚";
            playBtn.setAttribute("aria-pressed", "true");
        }
        playRadioNote();
        radioTimer = window.setInterval(playRadioNote, STATIONS[stationIdx].tempo);
    }

    function stopRadio() {
        isPlaying = false;
        if (radioTimer) {
            window.clearInterval(radioTimer);
            radioTimer = null;
        }
        radioEl?.classList.remove("is-playing");
        if (playBtn) {
            playBtn.textContent = "▶";
            playBtn.setAttribute("aria-pressed", "false");
        }
    }

    playBtn?.addEventListener("click", () => {
        if (isPlaying) stopRadio();
        else startRadio();
    });

    nextBtn?.addEventListener("click", () => {
        stationIdx = (stationIdx + 1) % STATIONS.length;
        stepIdx = 0;
        if (stationNameEl) stationNameEl.textContent = STATIONS[stationIdx].name;
        if (isPlaying) startRadio();
    });

    // 2. EXPORT NYAN ID AS PNG BADGE
    const exportBtn = document.getElementById("nyan-id-export");
    exportBtn?.addEventListener("click", () => {
        let profile = { callsign: "EXPLORER", unlocked: [] };
        try {
            const raw = JSON.parse(localStorage.getItem("nyanUniverseProfile"));
            if (raw && typeof raw === "object") profile = raw;
        } catch {}

        let signals = 0;
        try {
            const sig = JSON.parse(localStorage.getItem("nyanSignalFragments"));
            if (Array.isArray(sig)) signals = sig.length;
        } catch {}

        const count = Array.isArray(profile.unlocked) ? profile.unlocked.length : 0;
        const rank = count >= 7 ? "ROOT" : count >= 5 ? "CRYPTOGRAPHER" : count >= 2 ? "EXPLORER" : "VISITOR";
        const theme = document.documentElement.getAttribute("data-theme") || "violet";
        const accents = {
            violet: ["#a94cff", "#f05cff"],
            mint: ["#28d79f", "#83ffc1"],
            amber: ["#ff9d3b", "#ffd166"]
        }[theme] || ["#a94cff", "#f05cff"];

        const c = document.createElement("canvas");
        c.width = 800;
        c.height = 420;
        const ctx = c.getContext("2d");

        // Background
        ctx.fillStyle = "#080611";
        ctx.fillRect(0, 0, 800, 420);

        const grad = ctx.createRadialGradient(640, 90, 20, 640, 90, 380);
        grad.addColorStop(0, accents[0] + "44");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 800, 420);

        // Border
        ctx.strokeStyle = accents[1];
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, 760, 380);

        // Text
        ctx.fillStyle = accents[1];
        ctx.font = "bold 16px Orbitron, sans-serif";
        ctx.fillText("NYAN.MP3 // DIGITAL UNIVERSE ID", 52, 74);

        ctx.fillStyle = "#f7f1ff";
        ctx.font = "900 44px Orbitron, sans-serif";
        ctx.fillText((profile.callsign || "EXPLORER").toUpperCase(), 52, 152);

        ctx.fillStyle = "#83ffc1";
        ctx.font = "bold 20px Orbitron, sans-serif";
        ctx.fillText(`RANK: ${rank}`, 52, 198);

        ctx.fillStyle = "#a49ab4";
        ctx.font = "bold 16px Orbitron, sans-serif";
        ctx.fillText(`ACHIEVEMENTS: ${count} / 9   |   SIGNALS: ${signals} / 4`, 52, 258);

        // Progress bar
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(52, 286, 696, 14);
        const barGrad = ctx.createLinearGradient(52, 0, 748, 0);
        barGrad.addColorStop(0, accents[0]);
        barGrad.addColorStop(1, "#83ffc1");
        ctx.fillStyle = barGrad;
        ctx.fillRect(52, 286, Math.max(16, (696 * count) / 9), 14);

        ctx.fillStyle = "#756a84";
        ctx.font = "13px Consolas, monospace";
        ctx.fillText("VERIFIED LOCAL EXPLORER BADGE · NYAN SPACE STATION", 52, 360);

        const link = document.createElement("a");
        link.download = `nyan-id-${(profile.callsign || "explorer").toLowerCase()}.png`;
        link.href = c.toDataURL("image/png");
        link.click();
        window.dispatchEvent(new CustomEvent("nyan:sound", { detail: { type: "success" } }));
    });

    // 3. BACK TO TOP BUTTON
    const backBtn = document.getElementById("back-to-top");
    if (backBtn) {
        const toggleBackBtn = () => {
            backBtn.classList.toggle("is-visible", window.scrollY > 500);
        };
        window.addEventListener("scroll", toggleBackBtn, { passive: true });
        toggleBackBtn();

        backBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
})();
