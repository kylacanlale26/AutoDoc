try {
    document.documentElement.dataset.theme =
        localStorage.getItem('autodoc-theme') === 'dark' ? 'dark' : 'light';
} catch (_) {
    document.documentElement.dataset.theme = 'light';
}
