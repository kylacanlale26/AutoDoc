import './layouts/master';
import './bootstrap';

// Import icons through Vite so their versioned URLs are added to the manifest.
window.autodocIconAssets = import.meta.glob('../images/icons/*.svg', {
    eager: true,
    query: '?url',
    import: 'default',
});

const loadingScreen = document.getElementById('autodocLoadingScreen');
const hideLoadingScreen = () => loadingScreen?.classList.add('is-hidden');
const showLoadingScreen = () => loadingScreen?.classList.remove('is-hidden');

if (loadingScreen) {
    if (document.readyState === 'complete') hideLoadingScreen();
    else window.addEventListener('load', hideLoadingScreen, { once: true });

    window.addEventListener('pageshow', hideLoadingScreen);
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href]');
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (link.target && link.target !== '_self' || link.hasAttribute('download')) return;
        const destination = new URL(link.href, window.location.href);
        if (destination.origin !== window.location.origin || destination.href === window.location.href) return;
        showLoadingScreen();
    });
    document.addEventListener('submit', (event) => {
        const form = event.target;
        if (
            form instanceof HTMLFormElement &&
            form.target !== '_blank' &&
            !event.defaultPrevented &&
            form.hasAttribute('data-loading-screen')
        ) {
            showLoadingScreen();
        }
    });
}

const themeButton = document.getElementById('themeToggle');
const sidebarButton = document.getElementById('sidebarToggle');
const appSidebar = document.getElementById('appSidebar');
const themeIcon = document.getElementById('themeIcon');
const appLogo = document.getElementById('appLogo');
const loadingLogo = document.getElementById('loadingLogo');
const documentMenuIcons = document.querySelectorAll('.document-more-button img, .submission-more-button img');
const searchFilterIcons = document.querySelectorAll('[data-light-theme-icon][data-dark-theme-icon]');
const themeRoot = document.documentElement;

function applyTheme(theme) {
    const isDark = theme === 'dark';
    themeRoot.dataset.theme = isDark ? 'dark' : 'light';
    if (themeButton) {
        themeButton.setAttribute('aria-pressed', String(isDark));
        themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (themeIcon && themeButton) {
        themeIcon.src = isDark
            ? themeButton.dataset.darkIcon
            : themeButton.dataset.lightIcon;
        themeIcon.alt = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    }
    [appLogo, loadingLogo].forEach((logo) => {
        if (logo) logo.src = isDark ? logo.dataset.darkLogo : logo.dataset.lightLogo;
    });
    documentMenuIcons.forEach((icon) => {
        icon.src = isDark ? icon.dataset.darkIcon : icon.dataset.lightIcon;
    });
    searchFilterIcons.forEach((icon) => {
        icon.src = isDark ? icon.dataset.darkThemeIcon : icon.dataset.lightThemeIcon;
    });
}

applyTheme(themeRoot.dataset.theme || 'light');
themeButton?.addEventListener('click', () => {
    const nextTheme = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
        localStorage.setItem('autodoc-theme', nextTheme);
    } catch (_) {
        // The theme still applies for this page when browser storage is unavailable.
    }
});

if (sidebarButton && appSidebar) {
    sidebarButton.hidden = false;
    const sidebarBackdrop = document.createElement('button');
    sidebarBackdrop.type = 'button';
    sidebarBackdrop.className = 'sidebar-backdrop';
    sidebarBackdrop.setAttribute('aria-label', 'Close navigation menu');
    sidebarBackdrop.hidden = true;
    document.body.appendChild(sidebarBackdrop);

    const closeSidebar = () => {
        appSidebar.classList.remove('is-open');
        sidebarBackdrop.hidden = true;
        sidebarButton.setAttribute('aria-expanded', 'false');
        sidebarButton.setAttribute('aria-label', 'Open navigation menu');
    };

    sidebarButton.addEventListener('click', () => {
        const isOpen = appSidebar.classList.toggle('is-open');
        sidebarBackdrop.hidden = !isOpen;
        sidebarButton.setAttribute('aria-expanded', String(isOpen));
        sidebarButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    sidebarBackdrop.addEventListener('click', closeSidebar);

    appSidebar.querySelectorAll('.sidebar-link').forEach((link) => {
        link.addEventListener('click', closeSidebar);
    });

    document.addEventListener('click', (event) => {
        if (!appSidebar.classList.contains('is-open')) return;
        if (appSidebar.contains(event.target) || sidebarButton.contains(event.target)) return;
        closeSidebar();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeSidebar();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) closeSidebar();
    });
}
