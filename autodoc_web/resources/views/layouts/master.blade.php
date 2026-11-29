<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="icon" type="image/svg+xml" href="{{ Vite::asset('resources/images/icons/autodoc-logo.svg') }}?v=1">
    <title>@yield('title', 'AutoDoc')</title>
    @vite([
    'resources/css/app.css',
    'resources/css/layouts/master.css',
    'resources/js/app.js',
    ])

    @stack('styles')
    @vite('resources/css/dark-theme.css')
    @vite('resources/css/responsive.css')

</head>
<body>

<div class="autodoc-loading-screen" id="autodocLoadingScreen" role="status" aria-live="polite" aria-label="Loading AutoDoc">
    <div class="autodoc-loading-mark" aria-hidden="true">
        <img
            id="loadingLogo"
            src="{{ Vite::asset('resources/images/icons/autodoc-logo.svg') }}"
            data-light-logo="{{ Vite::asset('resources/images/icons/autodoc-logo.svg') }}"
            data-dark-logo="{{ Vite::asset('resources/images/icons/autodoc-logo-darkmode.svg') }}"
            alt=""
        >
    </div>
    <span class="autodoc-loading-label">Loading AutoDoc</span>
</div>
    
@unless (request()->routeIs('student.profile.complete'))
<!-- header -->
<header class="top-header">
    <a class="app" href="{{ auth()->check() ? (strtolower((string) auth()->user()->account_role) === 'admin' ? route('admin.dashboard') : route('student.dashboard')) : route('welcome') }}" aria-label="AutoDoc dashboard">
        <img
            id="appLogo"
            src="{{ Vite::asset('resources/images/icons/autodoc-logo.svg') }}"
            data-light-logo="{{ Vite::asset('resources/images/icons/autodoc-logo.svg') }}"
            data-dark-logo="{{ Vite::asset('resources/images/icons/autodoc-logo-darkmode.svg') }}"
            alt="AUTODOC Logo"
        >
        <span class="auto">AUTO</span><span class="doc">DOC</span>
    </a>

    <div class="theme">
        <button id="themeToggle" class="theme-icon" type="button" aria-label="Switch to dark mode" aria-pressed="false"
                data-light-icon="{{ Vite::asset('resources/images/icons/dark-theme-toggle.svg') }}"
                data-dark-icon="{{ Vite::asset('resources/images/icons/light-theme-toggle.svg') }}">
            <img id="themeIcon" src="{{ Vite::asset('resources/images/icons/dark-theme-toggle.svg') }}" alt="Toggle Theme">
        </button>
        @if (auth()->check())
            <button id="sidebarToggle" class="sidebar-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="appSidebar" hidden>
                <span></span><span></span><span></span>
            </button>
        @endif
    </div>
</header>
@endunless

<div>

    @yield('sidebar')

    @yield('content')


</div>

@stack('scripts')

</body>
</html>
