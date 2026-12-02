@php use Modules\System\Settings\App\Support\SharedSettings; @endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"
      dir="{{ in_array(app()->getLocale(), ['ar', 'ku']) ? 'rtl' : 'ltr' }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Favicon --}}
    @php
        $sharedSettings = SharedSettings::get();
        $favicon = $sharedSettings['logo']['url'] ?? null;
    @endphp
    @if($favicon)
        <link rel="icon" type="image/x-icon" href="{{ $favicon }}">
        <link rel="shortcut icon" type="image/x-icon" href="{{ $favicon }}">
    @else
        <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    @endif

    {{-- Inline script to detect system dark mode preference and apply it immediately --}}
    <script>
      (function() {
        const appearance = '{{ $appearance ?? "system" }}';

        if (appearance === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

          if (prefersDark) {
            document.documentElement.classList.add('dark');
          }
        }
      })();
    </script>

    {{-- Inline style to set the HTML background color based on our theme in website.css --}}
    <style>
        /* Same values as --background in resources/css/website.css, so the first paint matches. */
        html {
            background-color: var(--background, oklch(0.982 0.004 75));
        }

        html.dark {
            background-color: var(--background, oklch(0.145 0.008 265));
        }
    </style>

    {{-- Theme colors chosen in Settings > Theme (values are validated, see App\Support\ThemeCss). --}}
    <style id="app-theme">{!! $sharedSettings['theme_css'] ?? '' !!}</style>

    <title inertia>{{ config('app.name', 'Laravel') }}</title>

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-serif:400,400i&display=swap" rel="stylesheet" />

    @routes('website')
    @viteReactRefresh
    @vite(['resources/js/website.tsx'])
    @inertiaHead
</head>
<body class="font-sans antialiased bg-background text-foreground" dir="{{ in_array(app()->getLocale(), ['ar', 'ku']) ? 'rtl' : 'ltr' }}">
@inertia
</body>
</html>
