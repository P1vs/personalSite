window.__siteReady = true;

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* =========================================================
   1. Animazioni d'ingresso dei componenti
   ========================================================= */

// I figli di [data-reveal-stagger="ms"] compaiono uno dopo l'altro
function prepareStagger(scope = document) {
    scope.querySelectorAll('[data-reveal-stagger]').forEach(parent => {
        const step = parseInt(parent.dataset.revealStagger, 10) || 100;
        Array.from(parent.children).forEach((child, i) => {
            if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', 'up');
            child.style.setProperty('--d', `${i * step}ms`);
        });
    });
}

function revealNow(el) {
    el.classList.add('is-visible');
    if (!el.hasAttribute('data-reveal')) return;
    // A fine animazione l'elemento torna ai suoi stili normali (hover, transizioni...)
    const delay = parseInt(getComputedStyle(el).getPropertyValue('--d'), 10) || 0;
    setTimeout(() => el.removeAttribute('data-reveal'), 950 + delay);
}

const revealObserver = ('IntersectionObserver' in window && !prefersReducedMotion)
    ? new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            revealNow(entry.target);
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    : null;

function observeReveals(scope = document) {
    prepareStagger(scope);
    scope.querySelectorAll('[data-reveal], [data-observe]').forEach(el => {
        if (revealObserver) revealObserver.observe(el);
        else revealNow(el);
    });
}

/* =========================================================
   2. Preloader: si chiude quando la pagina è pronta, poi partono le animazioni
   ========================================================= */
const loadStart = performance.now();
const MIN_LOADER_TIME = prefersReducedMotion ? 0 : 1100;
const MAX_LOADER_TIME = 3500;
let siteStarted = false;

function startSite() {
    if (siteStarted) return;
    siteStarted = true;
    const wait = Math.max(0, MIN_LOADER_TIME - (performance.now() - loadStart));
    setTimeout(() => {
        root.classList.add('is-loaded');
        setTimeout(() => observeReveals(), prefersReducedMotion ? 0 : 250);
    }, wait);
}

if (document.readyState === 'complete') startSite();
else window.addEventListener('load', startSite);
setTimeout(startSite, MAX_LOADER_TIME);

/* =========================================================
   3. Navbar: stile allo scroll, barra di avanzamento, ScrollSpy
   ========================================================= */
const navbar = document.getElementById('navbar');
const progressBar = document.getElementById('scroll-progress');
let scrollTicking = false;

function onScroll() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScroll);
    }
}, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

const navLinks = document.querySelectorAll('.nav-link');
const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
    });
}, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
document.querySelectorAll('section[id]').forEach(section => spy.observe(section));

/* =========================================================
   4. Hero: la card si inclina seguendo il mouse
   ========================================================= */
const heroCard = document.getElementById('hero-card');
if (heroCard && finePointer && !prefersReducedMotion) {
    heroCard.addEventListener('pointermove', (event) => {
        const rect = heroCard.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        heroCard.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
        heroCard.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    });
    heroCard.addEventListener('pointerleave', () => {
        heroCard.style.setProperty('--rx', '0deg');
        heroCard.style.setProperty('--ry', '0deg');
    });
}

/* =========================================================
   5. Progetti: card in evidenza + dati live da GitHub
   ========================================================= */
const GITHUB_USER = 'P1vs';

// Progetti in evidenza. Quelli privati mostrano il badge "Private repository":
// appena il repository diventa pubblico, il link e i dati GitHub compaiono da soli.
const FEATURED_PROJECTS = [
    {
        repo: 'FileMaid',
        title: 'FileMaid',
        monogram: 'FM',
        badge: 'Team project · UniBG',
        description: 'Desktop app that keeps your PC tidy: it spots duplicate files, outdated installers and too many startup apps, organizes documents and suggests what can be safely deleted based on how files are used.',
        tags: ['Java', 'JavaFX', 'Software Engineering'],
        language: 'Java'
    },
    {
        repo: 'netFlow',
        title: 'netFlow',
        monogram: 'NF',
        badge: 'Data & finance',
        description: 'Web app that builds and analyses a company\'s yearly budget straight from Excel data: interactive dashboards, cost breakdowns and budget vs. actual variance analysis, recalculated live as assumptions change.',
        tags: ['Python', 'JavaScript', 'SVG charts'],
        language: 'Python'
    },
    {
        repo: 'personalSite',
        title: 'Personal Portfolio',
        monogram: 'SP',
        badge: 'Web',
        description: 'This website: a hand-crafted portfolio with no frameworks, built with HTML, CSS and vanilla JavaScript, with scroll animations and live data from the GitHub API.',
        tags: ['HTML', 'CSS', 'JavaScript'],
        language: 'JavaScript'
    }
];

// Card DI ESEMPIO per testare il carosello: non sono progetti reali.
// Metti SHOW_EXAMPLE_PROJECTS = false (o cancella la lista) prima di pubblicare il sito.
const SHOW_EXAMPLE_PROJECTS = true;
const EXAMPLE_PROJECTS = [
    {
        title: 'Weather Dashboard',
        monogram: 'WD',
        description: 'Example card: a dashboard that shows live weather and air-quality data with charts and city search.',
        tags: ['JavaScript', 'REST API', 'Charts'],
        language: 'JavaScript'
    },
    {
        title: 'Task Manager API',
        monogram: 'TM',
        description: 'Example card: a REST backend for managing tasks and teams, with authentication and a relational database.',
        tags: ['Java', 'MySQL', 'REST'],
        language: 'Java'
    },
    {
        title: 'Pathfinding Visualizer',
        monogram: 'PV',
        description: 'Example card: an interactive grid that animates classic graph algorithms like BFS, Dijkstra and A*.',
        tags: ['C++', 'Algorithms', 'Graphs'],
        language: 'C++'
    },
    {
        title: 'Inventory Desktop App',
        monogram: 'IA',
        description: 'Example card: a desktop application to track products, suppliers and stock levels for a small shop.',
        tags: ['C#', '.NET', 'SQLite'],
        language: 'C#'
    }
].map(project => ({ ...project, badge: 'Example', isExample: true }));

const LANGUAGE_COLORS = {
    'Java': '#b07219',
    'Python': '#3572a5',
    'JavaScript': '#f1e05a',
    'TypeScript': '#3178c6',
    'HTML': '#e34c26',
    'CSS': '#663399',
    'C++': '#f34b7d',
    'C#': '#178600',
    'C': '#555555'
};

const CACHE_KEY = 'gh-repos-cache-v1';
const CACHE_TTL = 60 * 60 * 1000; // 1 ora: evita di consumare il limite dell'API di GitHub

async function fetchPublicRepos() {
    try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.time < CACHE_TTL) return cached.repos;
    } catch { /* cache non disponibile */ }

    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, {
        headers: { 'Accept': 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);

    const repos = (await response.json())
        .filter(repo => !repo.fork)
        .map(({ name, description, language, html_url, stargazers_count, updated_at }) =>
            ({ name, description, language, html_url, stargazers_count, updated_at }));

    try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), repos }));
    } catch { /* storage pieno o disabilitato */ }
    return repos;
}

function buildProjectList(publicRepos) {
    const byName = new Map((publicRepos || []).map(repo => [repo.name.toLowerCase(), repo]));

    const featured = FEATURED_PROJECTS.map(project => {
        const live = byName.get(project.repo.toLowerCase());
        byName.delete(project.repo.toLowerCase());
        return {
            ...project,
            language: project.language || live?.language,
            url: live ? live.html_url : null,
            stars: live?.stargazers_count,
            updated: live?.updated_at,
            // Senza risposta dall'API, personalSite resta comunque linkabile (è pubblico)
            isPrivate: !live && !(publicRepos === null && project.repo === 'personalSite')
        };
    });
    featured.forEach(p => {
        if (p.isPrivate === false && !p.url) p.url = `https://github.com/${GITHUB_USER}/${p.repo}`;
    });

    // Eventuali altri repository pubblici vengono aggiunti in coda
    const others = Array.from(byName.values()).map(repo => ({
        repo: repo.name,
        title: repo.name.replace(/[-_]/g, ' '),
        monogram: repo.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase(),
        badge: 'GitHub',
        description: repo.description || 'No description available for this project yet.',
        tags: repo.language ? [repo.language] : [],
        language: repo.language,
        url: repo.html_url,
        stars: repo.stargazers_count,
        updated: repo.updated_at,
        isPrivate: false
    }));

    return [...featured, ...others, ...(SHOW_EXAMPLE_PROJECTS ? EXAMPLE_PROJECTS : [])];
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function createProjectCard(project) {
    const card = el('li', project.isExample ? 'project-card is-example' : 'project-card');

    const cover = el('div', 'project-cover');
    cover.append(el('span', 'project-badge', project.badge));
    cover.append(el('span', 'project-monogram', project.monogram));
    if (project.language) {
        const lang = el('span', 'project-lang');
        const dot = el('i');
        dot.style.setProperty('--lang-color', LANGUAGE_COLORS[project.language] || '#f95959');
        lang.append(dot, document.createTextNode(project.language));
        cover.append(lang);
    }

    const body = el('div', 'project-body');
    body.append(el('h3', '', project.title));
    body.append(el('p', '', project.description));

    if (project.tags?.length) {
        const tags = el('ul', 'project-tags');
        project.tags.forEach(tag => tags.append(el('li', '', tag)));
        body.append(tags);
    }

    if (project.updated) {
        const meta = el('div', 'project-meta');
        meta.append(el('span', '', `★ ${project.stars ?? 0}`));
        const date = new Date(project.updated).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        meta.append(el('span', '', `Updated ${date}`));
        body.append(meta);
    }

    const actions = el('div', 'project-actions');
    if (project.isExample) {
        actions.append(el('span', 'project-link is-private', 'Coming soon'));
    } else if (project.isPrivate) {
        const label = el('span', 'project-link is-private', '🔒 Private repository');
        actions.append(label);
    } else {
        const link = el('a', 'project-link', 'View on GitHub');
        link.href = project.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.append(el('span', '', '→'));
        link.lastChild.setAttribute('aria-hidden', 'true');
        actions.append(link);
    }
    body.append(actions);

    card.append(cover, body);
    return card;
}

/* ---------- Carosello ---------- */
const carousel = document.getElementById('carousel');
const viewport = document.getElementById('carousel-viewport');
const track = document.getElementById('track');
const dotsBox = document.getElementById('carousel-dots');
const controls = document.getElementById('carousel-controls');
let carouselIndex = 0;

const getSlides = () => Array.from(track.querySelectorAll('.project-card:not(.is-skeleton)'));
const perView = () => parseInt(getComputedStyle(carousel).getPropertyValue('--per-view'), 10) || 1;
const maxIndex = () => Math.max(0, getSlides().length - perView());

function slideStep() {
    const slides = getSlides();
    if (!slides.length) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return slides[0].getBoundingClientRect().width + gap;
}

function renderDots() {
    const count = maxIndex() + 1;
    if (dotsBox.children.length !== count) {
        dotsBox.replaceChildren();
        for (let i = 0; i < count; i++) {
            const dot = el('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', `Go to project ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsBox.append(dot);
        }
    }
    Array.from(dotsBox.children).forEach((dot, i) => {
        dot.setAttribute('aria-current', String(i === carouselIndex));
    });
}

function updateCarousel(offset = 0) {
    carouselIndex = Math.min(Math.max(carouselIndex, 0), maxIndex());
    track.style.transform = `translateX(${-carouselIndex * slideStep() + offset}px)`;
    controls.hidden = maxIndex() === 0;
    renderDots();
}

function goTo(index) {
    const max = maxIndex();
    if (index > max) index = 0;
    if (index < 0) index = max;
    carouselIndex = index;
    updateCarousel();
}

document.getElementById('carousel-prev').addEventListener('click', () => goTo(carouselIndex - 1));
document.getElementById('carousel-next').addEventListener('click', () => goTo(carouselIndex + 1));
carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') goTo(carouselIndex - 1);
    if (event.key === 'ArrowRight') goTo(carouselIndex + 1);
});
window.addEventListener('resize', () => updateCarousel());

// Trascinamento con dito o mouse
let dragStartX = null;
let dragDelta = 0;
viewport.addEventListener('pointerdown', (event) => {
    if (maxIndex() === 0 || event.button !== 0) return;
    dragStartX = event.clientX;
    dragDelta = 0;
});
window.addEventListener('pointermove', (event) => {
    if (dragStartX === null) return;
    dragDelta = event.clientX - dragStartX;
    if (Math.abs(dragDelta) > 8) {
        viewport.classList.add('is-dragging');
        updateCarousel(dragDelta);
    }
});
window.addEventListener('pointerup', () => {
    if (dragStartX === null) return;
    viewport.classList.remove('is-dragging');
    if (dragDelta < -60) goTo(carouselIndex + 1);
    else if (dragDelta > 60) goTo(carouselIndex - 1);
    else updateCarousel();
    dragStartX = null;
});
// Evita che un trascinamento apra per sbaglio il link della card
viewport.addEventListener('click', (event) => {
    if (Math.abs(dragDelta) > 8) {
        event.preventDefault();
        event.stopPropagation();
    }
    dragDelta = 0;
}, true);

async function loadProjects() {
    let publicRepos = null;
    try {
        publicRepos = await fetchPublicRepos();
    } catch (error) {
        console.warn('GitHub data not available, showing featured projects only:', error);
    }

    const projects = buildProjectList(publicRepos);
    track.replaceChildren(...projects.map(createProjectCard));
    track.setAttribute('data-reveal-stagger', '120');
    carouselIndex = 0;
    updateCarousel();
    if (siteStarted && root.classList.contains('is-loaded')) observeReveals(track.parentElement);
}
loadProjects();

/* =========================================================
   6. Menu mobile
   ========================================================= */
const burger = document.getElementById('burger');
const nav = document.getElementById('nav-links');

function setMenuOpen(open) {
    nav.classList.toggle('nav-active', open);
    burger.classList.toggle('toggle', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

burger.addEventListener('click', () => setMenuOpen(!nav.classList.contains('nav-active')));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('nav-active')) {
        setMenuOpen(false);
        burger.focus();
    }
});

/* =========================================================
   7. Anno nel footer
   ========================================================= */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
