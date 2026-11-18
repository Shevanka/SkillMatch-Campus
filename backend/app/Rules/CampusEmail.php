<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Email harus berdomain kampus, mis. *.ac.id (CAMPUS_EMAIL_SUFFIX). */
class CampusEmail implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $suffixes = config('skillmatch.campus_email_suffixes');
        $domain = strtolower((string) substr(strrchr((string) $value, '@') ?: '', 1));

        foreach ($suffixes as $suffix) {
            $suffix = strtolower(ltrim($suffix, '.@'));
            if ($domain === $suffix || str_ends_with($domain, '.'.$suffix)) {
                return;
            }
        }

        $fail(__('validation.campus_email', ['suffixes' => implode(', ', array_map(fn ($s) => '.'.ltrim($s, '.'), $suffixes))]));
    }
}
