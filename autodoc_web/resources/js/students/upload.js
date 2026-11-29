document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form[data-upload-max-size-bytes]');
    const successDialog = document.getElementById('uploadSuccessDialog');
    const closeSuccess = document.getElementById('closeUploadSuccess');

    if (successDialog instanceof HTMLDialogElement && !successDialog.open) {
        successDialog.showModal();
    }

    closeSuccess?.addEventListener('click', () => successDialog?.close());

    const input = document.getElementById('documentFiles');
    const dropzone = document.querySelector('.upload-dropzone');
    const filesList = document.querySelector('.selected-files');
    const errorMessage = document.getElementById('uploadError');

    if (!(form instanceof HTMLFormElement) || !(input instanceof HTMLInputElement)
        || !dropzone || !filesList || !errorMessage) {
        return;
    }

    const maxFileSize = Number(form.dataset.uploadMaxSizeBytes || 0);
    const maxFileSizeMb = Number(form.dataset.uploadMaxSizeMb || 0);
    const allowedFormats = (form.dataset.uploadFormats || '')
        .split(',')
        .map((format) => format.trim().toLowerCase())
        .filter(Boolean);
    const allowedFormatLabels = (form.dataset.uploadFormatLabels || '')
        .split(',')
        .map((format) => format.trim())
        .filter(Boolean);
    let selectedFiles = [];

    const syncInput = () => {
        const transfer = new DataTransfer();
        selectedFiles.forEach((file) => transfer.items.add(file));
        input.files = transfer.files;
    };

    const renderFiles = () => {
        filesList.replaceChildren();

        selectedFiles.forEach((file, index) => {
            const row = document.createElement('div');
            row.className = 'selected-file';

            const details = document.createElement('div');
            details.className = 'selected-file-details';

            const name = document.createElement('span');
            name.className = 'selected-file-name';
            name.textContent = file.name;

            const size = document.createElement('span');
            size.className = 'selected-file-size';
            size.textContent = file.size < 1024 * 1024
                ? `${Math.max(1, Math.round(file.size / 1024))} KB`
                : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
            details.append(name, size);

            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'remove-file';
            remove.setAttribute('aria-label', `Remove ${file.name}`);
            remove.textContent = '×';
            remove.addEventListener('click', () => {
                selectedFiles = selectedFiles.filter((_, selectedIndex) => selectedIndex !== index);
                syncInput();
                renderFiles();
            });

            row.append(details, remove);
            filesList.append(row);
        });
    };

    const acceptFiles = (files) => {
        const incomingFiles = Array.from(files);

        if (incomingFiles.length > 1) {
            selectedFiles = [];
            syncInput();
            renderFiles();
            errorMessage.textContent = 'Choose only one file for this document type.';
            return;
        }

        const file = incomingFiles[0];
        const extension = file?.name.split('.').pop()?.toLowerCase() ?? '';
        const hasAllowedFormat = allowedFormats.includes(extension);
        const isValid = Boolean(file && hasAllowedFormat && file.size <= maxFileSize);
        selectedFiles = isValid ? [file] : [];
        syncInput();
        errorMessage.textContent = file && !isValid
            ? `Choose a ${allowedFormatLabels.join(', ')} file no larger than ${maxFileSizeMb} MB.`
            : '';
        renderFiles();
    };

    input.addEventListener('change', () => acceptFiles(input.files || []));

    ['dragenter', 'dragover'].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzone.classList.add('drag-over');
        });
    });

    ['dragleave', 'dragend'].forEach((eventName) => {
        dropzone.addEventListener(eventName, () => dropzone.classList.remove('drag-over'));
    });

    dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropzone.classList.remove('drag-over');
        acceptFiles(event.dataTransfer?.files || []);
    });
});
