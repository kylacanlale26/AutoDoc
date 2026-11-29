@extends('layouts.master')

@push('styles')
    @vite([
        'resources/css/sidebar/student-sidebar.css',
        'resources/css/student/upload.css'
    ])
@endpush

@section('content')
@php
    $acceptedFormats = ['pdf', 'png', 'jpg', 'jpeg'];
    $acceptExtensions = implode(',', array_map(fn ($format) => '.' . $format, $acceptedFormats));
    $acceptedFormatLabels = array_values(array_unique(array_map(
        fn ($format) => in_array(strtolower($format), ['jpg', 'jpeg'], true) ? 'JPEG' : strtoupper($format),
        $acceptedFormats
    )));
    $acceptedFormatsLabel = implode(', ', $acceptedFormatLabels);
@endphp
<div class="student-layout student-upload-layout">

    @include('sidebar.student-sidebar')

    <main class="student-main-content">

        <div class="upload-container">

            <section class="upload-header">

                <h1>Upload Documents</h1>

                <p>Choose a document category and upload the required file.</p>
                <p class="upload-capture-note">Capture or scan each document clearly, with all text and signatures visible, to avoid incorrect data or an invalid submission.</p>
                <p class="upload-limit-note">Upload one file per document type. If it needs correction, you can upload a replacement.</p>
            
            </section>

            @if (session('success'))
                <dialog id="uploadSuccessDialog" class="upload-success-dialog" aria-labelledby="uploadSuccessTitle">
                    <div class="upload-success-content">
                        <span class="upload-success-icon" aria-hidden="true">✓</span>
                        <h2 id="uploadSuccessTitle">Upload successful</h2>
                        <p role="status">{{ session('success') }}</p>
                        <button type="button" id="closeUploadSuccess">OK</button>
                    </div>
                </dialog>
            @endif

            @if ($errors->any())
                <div role="alert">
                    <ul>
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <form
                method="POST"
                action="{{ route('student.upload.store') }}"
                enctype="multipart/form-data"
                data-loading-screen
                data-upload-max-size-bytes="{{ (int) ($uploadSettings->max_file_size_mb * 1024 * 1024) }}"
                data-upload-max-size-mb="{{ $uploadSettings->max_file_size_mb }}"
                data-upload-formats="{{ implode(',', $acceptedFormats) }}"
                data-upload-format-labels="{{ implode(', ', $acceptedFormatLabels) }}"
            >

                @csrf
                <section class="document-type-section">

                    <label for="documentType">Document Type</label>

                    <div class="document-type-wrapper">

                        <select name="document_type" id="documentType" required>
                            <option value="" disabled @selected(old('document_type') === null)>Select document type</option>
                            @foreach ($documentTypes ?? [] as $documentType)
                                @php
                                    $documentTypeUnavailable = in_array($documentType->name, $unavailableDocumentTypes ?? [], true);
                                @endphp
                                <option value="{{ $documentType->name }}" @if ($documentTypeUnavailable) disabled @endif @if (old('document_type') === $documentType->name) selected @endif>
                                    {{ $documentType->name }}{{ $documentTypeUnavailable ? ' — Already submitted' : '' }}
                                </option>
                            @endforeach
                        </select>

                        <img src="{{ Vite::asset('resources/images/icons/drop-down-light.svg') }}" alt="">
                    
                    </div>

                </section>

                <section class="file-upload-section">

                    <div class="upload-dropzone">

                        <img src="{{ Vite::asset('resources/images/icons/upload-red-light.svg') }}" alt="Upload" class="upload-icon">

                        <h2>Drag and drop your files here</h2>

                        <p>or choose a file from your device</p>

                        <div class="browse-file-control">
                            <input
                                id="documentFiles"
                                class="visually-hidden-file-input"
                                type="file"
                                name="documents[]"
                                accept="{{ $acceptExtensions }}"
                                required
                                aria-describedby="uploadError"
                            >
                            <label for="documentFiles" class="browse-input-wrapper">
                                <span>Browse One File</span>
                            </label>
                        </div>

                        <small>
                            {{ $acceptedFormatsLabel }} · Maximum {{ $uploadSettings->max_file_size_mb }} MB per file
                        </small>

                    </div>

                </section>

                <section class="selected-files-section">
                    <div class="selected-files">
                        {{-- Selected files will appear here through JavaScript --}}
                    </div>

                    <p id="uploadError" class="upload-error" role="alert" aria-live="polite"></p>
                </section>

                <div class="upload-submit-section">
                    <button type="submit">Submit Documents</button>
                </div>

            </form>

        </div>

    </main>

</div>
@endsection

@push('scripts')
    @vite('resources/js/students/upload.js')
@endpush