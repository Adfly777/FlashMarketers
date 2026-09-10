// Flash Marketers — Landing Page Interactions + Interactive Mesh
document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // INTERACTIVE MESH BACKGROUND WITH PURPLE MOUSE GLOW
    // =========================================================
    const canvas = document.getElementById('mesh-canvas');
    const ctx = canvas.getContext('2d');

    let width, height;
    let cols, rows;
    const SPACING = 40;  // distance between mesh dots
    const BASE_RADIUS = 1.2;
    const GLOW_RADIUS = 220; // how far the purple glow reaches
    let mouse = { x: -9999, y: -9999 };
    let dots = [];

    function initMesh() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        cols = Math.ceil(width / SPACING) + 1;
        rows = Math.ceil(height / SPACING) + 1;
        dots = [];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                dots.push({
                    baseX: c * SPACING,
                    baseY: r * SPACING,
                    x: c * SPACING,
                    y: r * SPACING,
                });
            }
        }
    }

    function drawMesh() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < dots.length; i++) {
            const dot = dots[i];
            const dx = mouse.x - dot.baseX;
            const dy = mouse.y - dot.baseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const influence = Math.max(0, 1 - dist / GLOW_RADIUS);

            // Subtle push-away displacement
            if (dist < GLOW_RADIUS && dist > 0) {
                const pushStrength = influence * 6;
                dot.x += (dot.baseX - dx * 0.03 * pushStrength - dot.x) * 0.15;
                dot.y += (dot.baseY - dy * 0.03 * pushStrength - dot.y) * 0.15;
            } else {
                dot.x += (dot.baseX - dot.x) * 0.08;
                dot.y += (dot.baseY - dot.y) * 0.08;
            }

            // Dot color: muted lavender default → vivid purple near cursor
            const alpha = 0.08 + influence * 0.55;
            const r = Math.round(106 + influence * 60);  // towards brighter purple
            const g = Math.round(28 + influence * 10);
            const b = Math.round(246);
            const radius = BASE_RADIUS + influence * 3;

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fill();

            // Draw connecting lines to neighbors (right + down)
            const col = i % cols;
            const row = Math.floor(i / cols);

            // Right neighbor
            if (col < cols - 1) {
                const right = dots[i + 1];
                drawLine(dot, right, influence, dist);
            }
            // Down neighbor
            if (row < rows - 1) {
                const below = dots[i + cols];
                const bDx = mouse.x - below.baseX;
                const bDy = mouse.y - below.baseY;
                const bDist = Math.sqrt(bDx * bDx + bDy * bDy);
                const bInfluence = Math.max(0, 1 - bDist / GLOW_RADIUS);
                const avgInfluence = (influence + bInfluence) / 2;
                drawLine(dot, below, avgInfluence, Math.min(dist, bDist));
            }
        }

        // Draw the ambient glow around cursor
        if (mouse.x > 0 && mouse.y > 0) {
            const gradient = ctx.createRadialGradient(
                mouse.x, mouse.y, 0,
                mouse.x, mouse.y, GLOW_RADIUS
            );
            gradient.addColorStop(0, 'rgba(106, 28, 246, 0.12)');
            gradient.addColorStop(0.5, 'rgba(172, 142, 255, 0.05)');
            gradient.addColorStop(1, 'rgba(106, 28, 246, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(
                mouse.x - GLOW_RADIUS,
                mouse.y - GLOW_RADIUS,
                GLOW_RADIUS * 2,
                GLOW_RADIUS * 2
            );
        }

        requestAnimationFrame(drawMesh);
    }

    function drawLine(a, b, influence, dist) {
        const lineAlpha = 0.04 + influence * 0.25;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(106, 28, 246, ${lineAlpha})`;
        ctx.lineWidth = 0.5 + influence * 1;
        ctx.stroke();
    }

    // Track mouse
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    window.addEventListener('resize', () => {
        initMesh();
    });

    initMesh();
    drawMesh();


    // =========================================================
    // EXISTING LANDING PAGE INTERACTIONS
    // =========================================================

    // --- Nav scroll effect ---
    const nav = document.getElementById('main-nav');
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
    });

    // --- Mobile menu toggle ---
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        menuBtn.classList.toggle('active');
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            menuBtn.classList.remove('active');
        });
    });

    // --- Scroll reveal ---
    const revealElements = document.querySelectorAll(
        '.pillar-content, .pillar-visual, .blend-point, .cta-inner, .blend-diagram, .blend-subtitle'
    );

    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));

    // --- Smooth scroll for anchor links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href').slice(1);
            if (!targetId) return;
            const target = document.getElementById(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // --- Parallax on hero image (subtle) ---
    const heroImage = document.querySelector('.hero-image');
    if (heroImage && window.innerWidth > 768) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            heroImage.style.transform = `translateY(${scrolled * 0.08}px)`;
        });
    }

});
