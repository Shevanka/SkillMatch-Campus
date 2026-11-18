<?php

namespace App\Enums;

enum ApplicationStatus: string
{
    case Pending = 'Pending';
    case Reviewed = 'Reviewed';
    case Accepted = 'Accepted';
    case Rejected = 'Rejected';
    case Withdrawn = 'Withdrawn';

    /** Status yang masih dapat diputuskan creator atau ditarik applicant. */
    public function isActive(): bool
    {
        return $this === self::Pending || $this === self::Reviewed;
    }
}
