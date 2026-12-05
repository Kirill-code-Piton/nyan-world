
// =========================================
// NYAN.MP3 — INTERACTIVE WORLD
// =========================================


// PRELOADER

window.addEventListener("load", () => {

    const preloader = document.getElementById("preloader");

    if (preloader) {
        setTimeout(() => {
            preloader.classList.add("hide");
        }, 1400);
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
        navigation.classList.toggle("open");
    });

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navigation.classList.remove("open");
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

if (cursorGlow && window.matchMedia("(hover: hover)").matches) {

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let glowX = mouseX;
    let glowY = mouseY;

    window.addEventListener("pointermove", event => {

        mouseX = event.clientX;
        mouseY = event.clientY;

    }, { passive: true });

    function moveGlow() {

        glowX += (mouseX - glowX) * 0.08;
        glowY += (mouseY - glowY) * 0.08;

        cursorGlow.style.left = glowX + "px";
        cursorGlow.style.top = glowY + "px";

        requestAnimationFrame(moveGlow);

    }

    moveGlow();

}


// =========================================
// PARTICLE SYSTEM
// =========================================

const canvas = document.getElementById("particles");

if (canvas) {

    const ctx = canvas.getContext("2d");

    let particleWidth = window.innerWidth;
    let particleHeight = window.innerHeight;

    const particleCount = window.innerWidth < 700 ? 35 : 75;

    let particles = [];
    const pointer = { x: -1000, y: -1000, active: false };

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

            this.y -= this.speedY;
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

            ctx.shadowBlur = 12;
            ctx.shadowColor = `rgba(${this.color}, 0.8)`;

            ctx.fill();

            ctx.shadowBlur = 0;

        }

    }


    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }


    function animateParticles() {

        ctx.clearRect(0, 0, particleWidth, particleHeight);

        particles.forEach(particle => {

            particle.update();
            particle.draw();

        });

        requestAnimationFrame(animateParticles);

    }

    animateParticles();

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
            addTerminalLine('clear — очистить экран терминала');
            addTerminalLine('exit — закрыть терминал');
        },
        archive: () => { addTerminalLine('Загрузка локального архива...'); openArchive(); },
        portal: () => { addTerminalLine('Координаты портала найдены.'); closeOverlay(terminal); document.getElementById('portal')?.scrollIntoView({ behavior: 'smooth' }); },
        history: () => { addTerminalLine('Переход к хронологии проекта.'); closeOverlay(terminal); document.getElementById('chronology')?.scrollIntoView({ behavior: 'smooth' }); },
        clear: () => { terminalOutput.replaceChildren(); },
        exit: () => closeOverlay(terminal)
    };

    terminalForm?.addEventListener('submit', event => {
        event.preventDefault();
        const command = terminalInput.value.trim().toLowerCase();
        if (!command) return;
        addTerminalLine(`visitor@nyan:~$ ${command}`, 'terminal-muted');
        if (commands[command]) commands[command]();
        else addTerminalLine(`Команда не найдена: ${command}. Введи help.`, 'terminal-muted');
        terminalInput.value = '';
    });
})();
