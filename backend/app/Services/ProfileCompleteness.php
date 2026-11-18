<?php

namespace App\Services;

use App\Models\User;

/**
 * Kelengkapan profil berbobot (asumsi #3) dan syarat profil minimum (asumsi #2).
 */
class ProfileCompleteness
{
    /** key => [label, bobot] */
    public const ITEMS = [
        'bio' => ['Bio', 1],
        'academic' => ['Program studi dan angkatan', 1],
        'interest' => ['Kategori minat', 1],
        'preferences' => ['Mode kolaborasi dan tujuan', 1],
        'skills' => ['Minimal satu skill', 2],
        'availability' => ['Minimal satu slot availability', 2],
        'portfolio' => ['Minimal satu portofolio', 2],
    ];

    public function evaluate(User $user): array
    {
        $user->loadMissing(['skills', 'availability', 'portfolios']);

        $done = [
            'bio' => filled($user->bio),
            'academic' => filled($user->study_program) && filled($user->cohort_year),
            'interest' => filled($user->interest_category),
            'preferences' => $user->preferred_mode !== null && $user->goal !== null,
            'skills' => $user->skills->isNotEmpty(),
            'availability' => $user->availability->isNotEmpty(),
            'portfolio' => $user->portfolios->isNotEmpty(),
        ];

        $total = 0;
        $earned = 0;
        $items = [];
        foreach (self::ITEMS as $key => [$label, $weight]) {
            $total += $weight;
            $earned += $done[$key] ? $weight : 0;
            $items[] = ['key' => $key, 'label' => $label, 'done' => $done[$key], 'weight' => $weight];
        }

        $missingMinimum = array_keys(array_filter([
            'full_name' => blank($user->full_name),
            'study_program' => blank($user->study_program),
            'cohort_year' => blank($user->cohort_year),
            'skills' => ! $done['skills'],
            'availability' => ! $done['availability'],
        ]));

        return [
            'ratio' => $earned / $total,
            'percentage' => (int) round($earned / $total * 100),
            'items' => $items,
            'is_minimum_complete' => $missingMinimum === [],
            'missing_minimum' => $missingMinimum,
        ];
    }

    public function ratio(User $user): float
    {
        return $this->evaluate($user)['ratio'];
    }

    public function isMinimumComplete(User $user): bool
    {
        return $this->evaluate($user)['is_minimum_complete'];
    }
}
