document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.document-analysis-panel[data-analysis-document]').forEach((panel) => {
        const documentId = panel.dataset.analysisDocument;
        const status = panel.dataset.analysisStatus;
        const key = `autodoc-analysis-polls-${documentId}`;

        try {
            if (status !== 'processing') {
                sessionStorage.removeItem(key);
                return;
            }

            const attempts = Number(sessionStorage.getItem(key) || 0);
            if (attempts >= 24) {
                sessionStorage.removeItem(key);
                return;
            }

            sessionStorage.setItem(key, String(attempts + 1));
            window.setTimeout(() => window.location.reload(), 5000);
        } catch (_) {
            // If browser storage is unavailable, skip automatic polling.
        }
    });
});
