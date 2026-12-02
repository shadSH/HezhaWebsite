<?php

use App\Support\TranslationFlattener;

it('flattens nested arrays into dot notation', function (): void {
    $nested = [
        'navigation' => [
            'dashboard' => 'Dashboard',
            'admin' => [
                'users' => 'Users',
            ],
        ],
        'title' => 'Home',
    ];

    expect(TranslationFlattener::flatten($nested))->toBe([
        'navigation.dashboard' => 'Dashboard',
        'navigation.admin.users' => 'Users',
        'title' => 'Home',
    ]);
});

it('unflattens dot notation back into nested arrays', function (): void {
    $flat = [
        'navigation.dashboard' => 'Dashboard',
        'navigation.admin.users' => 'Users',
        'title' => 'Home',
    ];

    expect(TranslationFlattener::unflatten($flat))->toBe([
        'navigation' => [
            'dashboard' => 'Dashboard',
            'admin' => [
                'users' => 'Users',
            ],
        ],
        'title' => 'Home',
    ]);
});

it('round-trips between flatten and unflatten', function (): void {
    $nested = [
        'auth' => [
            'login' => 'Log in',
            'errors' => ['failed' => 'Failed'],
        ],
    ];

    $result = TranslationFlattener::unflatten(TranslationFlattener::flatten($nested));

    expect($result)->toBe($nested);
});
