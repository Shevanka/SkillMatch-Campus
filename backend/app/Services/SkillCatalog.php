<?php

namespace App\Services;

use App\Models\Skill;
use Illuminate\Database\UniqueConstraintViolationException;

/**
 * Katalog skill yang dapat diperluas pengguna (skill custom).
 * Pencocokan nama tidak peka huruf besar/kecil sehingga "figma" memakai skill "Figma" yang sudah ada.
 */
class SkillCatalog
{
    public static function normalize(string $name): string
    {
        return trim(preg_replace('/\s+/u', ' ', $name));
    }

    public function findOrCreate(string $name): Skill
    {
        $name = self::normalize($name);

        $existing = $this->findByName($name);
        if ($existing) {
            return $existing;
        }

        try {
            return Skill::create(['skill_name' => $name, 'category' => 'Lainnya']);
        } catch (UniqueConstraintViolationException) {
            // Dibuat bersamaan oleh request lain: pakai baris yang sudah ada.
            return $this->findByName($name);
        }
    }

    private function findByName(string $name): ?Skill
    {
        return Skill::whereRaw('LOWER(skill_name) = LOWER(?)', [$name])->first();
    }
}
