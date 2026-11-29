<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\AuthenticateMobileApiToken;
use App\Http\Middleware\EnsureAccountRole;
use App\Http\Middleware\EnsureStudentProfileComplete;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Render terminates HTTPS at its proxy and forwards the original scheme.
        $middleware->trustProxies(at: '*');

        $middleware->redirectGuestsTo(fn () => route('welcome'));

        $middleware->alias([
            'role' => EnsureAccountRole::class,
            'mobile.token' => AuthenticateMobileApiToken::class,
            'student.profile' => EnsureStudentProfileComplete::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
