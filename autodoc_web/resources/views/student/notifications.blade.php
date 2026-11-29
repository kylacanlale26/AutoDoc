@extends('layouts.master')

@push('styles')
    @vite([
        'resources/css/sidebar/student-sidebar.css',
        'resources/css/student/notifications.css'
    ])
@endpush

@section('content')

<div class="student-layout">

    @include('sidebar.student-sidebar')
    
    <main class="student-main-content">

        <div class="notifications-container">

            <section class="notifications-header">
                <h1>Notifications</h1>
                <div class="notifications-header-actions">
                    <form method="POST" action="{{ route('student.notifications.read-all') }}">
                        @csrf
                        <button type="submit" class="mark-all-read">Mark all as read</button>
                    </form>
                    @if ($notifications->isNotEmpty())
                        <form method="POST" action="{{ route('student.notifications.clear') }}" onsubmit="return confirm('Clear all notifications?')">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="clear-notifications">Clear notifications</button>
                        </form>
                    @endif
                </div>
            </section>

            <section class="notifications-list">

                @forelse (($notifications ?? []) as $notification)

                    <article class="notification-item {{ $notification->read_at === null ? 'is-unread' : '' }}">

                        <a class="notification-open" href="{{ route('student.notifications.open', $notification->id) }}">
                          <div class="notification-content">
                            <h2 class="notification-status-heading">
                                {{ isset($notification->data['status']) ? str_replace('_', ' ', ucfirst($notification->data['status'])) : 'Document update' }}
                            </h2>
                            <p>
                                {{ $notification->data['document_type'] ?? 'Document' }}
                                @if (!empty($notification->data['document_name']))
                                    · {{ $notification->data['document_name'] }}
                                @endif
                            </p>
                            <span class="notification-time">{{ $notification->created_at->diffForHumans() }}</span>
                          </div>

                          @if ($notification->read_at === null)
                              <img src="{{ Vite::asset('resources/images/icons/unread.svg') }}" alt="Unread" class="unread-indicator">
                          @endif
                        </a>

                    </article>

                @empty
                    <div class="empty-notifications">No Notifications</div>
                    
                @endforelse

            </section>

        </div>

    </main>

</div>

@endsection
